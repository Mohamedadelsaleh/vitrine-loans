import { ObjectId } from "mongodb";
import { getDb } from "./db";
import type {
  ConditionReport,
  Exhibition,
  Loan,
  LoanStatus,
  MuseumObject,
  ObjectStatus,
  Partner,
} from "./types";

const iso = (d: unknown): string =>
  d instanceof Date ? d.toISOString() : typeof d === "string" ? d : new Date(0).toISOString();

type Doc = Record<string, any>;

function toObject(d: Doc): MuseumObject {
  return {
    id: String(d._id),
    ref: d.ref,
    title: d.title,
    maker: d.maker,
    year: d.year,
    department: d.department,
    medium: d.medium,
    dimensions: d.dimensions,
    value: d.value ?? 0,
    status: d.status,
    location: d.location,
    seed: d.seed ?? 1,
    notes: d.notes ?? "",
  };
}

function toLoan(d: Doc): Loan {
  return {
    id: String(d._id),
    ref: d.ref,
    objectId: String(d.objectId),
    objectRef: d.objectRef ?? "",
    objectTitle: d.objectTitle ?? "",
    partnerId: String(d.partnerId),
    partnerName: d.partnerName ?? "",
    exhibitionId: d.exhibitionId ? String(d.exhibitionId) : null,
    exhibitionTitle: d.exhibitionTitle ?? null,
    opensAt: iso(d.opensAt),
    closesAt: iso(d.closesAt),
    status: d.status,
    crate: d.crate ?? "—",
    courier: d.courier ?? "—",
    insuranceValue: d.insuranceValue ?? 0,
    requestedBy: d.requestedBy ?? "",
    notes: d.notes ?? "",
    history: (d.history ?? []).map((h: Doc) => ({
      at: iso(h.at),
      status: h.status,
      by: h.by,
      note: h.note,
    })),
    createdAt: iso(d.createdAt),
  };
}

const LOAN_LOOKUP = [
  { $lookup: { from: "objects", localField: "objectId", foreignField: "_id", as: "_obj" } },
  { $lookup: { from: "partners", localField: "partnerId", foreignField: "_id", as: "_par" } },
  { $lookup: { from: "exhibitions", localField: "exhibitionId", foreignField: "_id", as: "_exh" } },
  {
    $addFields: {
      objectRef: { $ifNull: [{ $first: "$_obj.ref" }, ""] },
      objectTitle: { $ifNull: [{ $first: "$_obj.title" }, "Unknown object"] },
      partnerName: { $ifNull: [{ $first: "$_par.name" }, "Unknown institution"] },
      exhibitionTitle: { $ifNull: [{ $first: "$_exh.title" }, null] },
    },
  },
  { $project: { _obj: 0, _par: 0, _exh: 0 } },
];

export interface DeskData {
  counts: { objects: number; away: number; requested: number; overdue: number; conservation: number; onDisplay: number };
  objectStatus: { status: ObjectStatus; n: number }[];
  loanStatus: { status: LoanStatus; n: number }[];
  dispatches: Loan[];
  returns: Loan[];
  attention: { overdue: Loan[]; pending: Loan[] };
  departments: { department: string; total: number; out: number }[];
}

export async function getDesk(): Promise<DeskData> {
  const db = await getDb();
  const now = new Date();
  const [objects, loans, objectStatus, loanStatus, dept] = await Promise.all([
    db.collection("objects").countDocuments(),
    db.collection("loans").find({ status: { $in: ["approved", "in_transit", "on_view"] } }).sort({ opensAt: 1 }).toArray(),
    db.collection("objects").aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray(),
    db.collection("loans").aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray(),
    db
      .collection("objects")
      .aggregate([
        {
          $group: {
            _id: "$department",
            total: { $sum: 1 },
            out: {
              $sum: {
                $cond: [{ $in: ["$status", ["on_loan", "in_transit", "committed"]] }, 1, 0],
              },
            },
          },
        },
        { $sort: { total: -1 } },
      ])
      .toArray(),
  ]);

  const [withNames, pending] = await Promise.all([
    db
      .collection("loans")
      .aggregate([{ $match: { _id: { $in: loans.map((l) => l._id) } } }, ...LOAN_LOOKUP]).toArray(),
    db
      .collection("loans")
      .aggregate([{ $match: { status: "requested" } }, ...LOAN_LOOKUP, { $sort: { createdAt: -1 } }, { $limit: 4 }])
      .toArray(),
  ]);

  const all = withNames.map(toLoan);
  const overdue = all.filter((l) => new Date(l.closesAt) < now);
  const dispatches = all
    .filter((l) => l.status === "approved" && new Date(l.opensAt) >= new Date(now.getTime() - 7 * 86400000))
    .sort((a, b) => +new Date(a.opensAt) - +new Date(b.opensAt))
    .slice(0, 5);
  const returns = all
    .filter((l) => l.status === "on_view" || l.status === "in_transit")
    .sort((a, b) => +new Date(a.closesAt) - +new Date(b.closesAt))
    .slice(0, 5);

  const statusMap = new Map(objectStatus.map((s) => [s._id as string, s.n as number]));
  const AWAY: ObjectStatus[] = ["on_loan", "in_transit"];
  const loanMap = new Map(loanStatus.map((s) => [s._id as string, s.n as number]));

  return {
    counts: {
      objects,
      away: AWAY.reduce((n, st) => n + (statusMap.get(st) ?? 0), 0),
      requested: loanMap.get("requested") ?? 0,
      overdue: overdue.length,
      conservation: statusMap.get("conservation") ?? 0,
      onDisplay: statusMap.get("on_display") ?? 0,
    },
    objectStatus: (["on_display", "in_store", "committed", "in_transit", "on_loan", "conservation"] as ObjectStatus[])
      .map((status) => ({ status, n: statusMap.get(status) ?? 0 })),
    loanStatus: (["requested", "approved", "in_transit", "on_view", "returned", "declined"] as LoanStatus[])
      .map((status) => ({ status, n: loanMap.get(status) ?? 0 }))
      .filter((s) => s.n > 0),
    dispatches,
    returns,
    attention: { overdue, pending: pending.map(toLoan) },
    departments: dept.map((d) => ({
      department: d._id as string,
      total: d.total as number,
      out: d.out as number,
    })),
  };
}

export async function listObjects(params: {
  q?: string;
  status?: string;
  department?: string;
}): Promise<MuseumObject[]> {
  const db = await getDb();
  const filter: Doc = {};
  if (params.status && params.status !== "all") filter.status = params.status;
  if (params.department && params.department !== "all") filter.department = params.department;
  if (params.q) {
    const rx = new RegExp(params.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { maker: rx }, { ref: rx }, { department: rx }];
  }
  const rows = await db.collection("objects").find(filter).sort({ ref: 1 }).limit(200).toArray();
  return rows.map(toObject);
}

export async function objectFacets(): Promise<{ departments: string[]; counts: Record<string, number> }> {
  const db = await getDb();
  const rows = await db
    .collection("objects")
    .aggregate([{ $group: { _id: { d: "$department", s: "$status" }, n: { $sum: 1 } } }])
    .toArray();
  const departments = new Set<string>();
  const counts: Record<string, number> = {};
  for (const r of rows) {
    departments.add(r._id.d as string);
    counts[r._id.s as string] = (counts[r._id.s as string] ?? 0) + (r.n as number);
  }
  return { departments: [...departments].sort(), counts };
}

export async function getObject(id: string): Promise<{
  object: MuseumObject;
  loans: Loan[];
  reports: ConditionReport[];
} | null> {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const doc = await db.collection("objects").findOne({ _id: new ObjectId(id) });
  if (!doc) return null;
  const loans = (
    await db
      .collection("loans")
      .aggregate([
        { $match: { objectId: doc._id } },
        ...LOAN_LOOKUP,
        { $sort: { opensAt: -1 } },
      ])
      .toArray()
  ).map(toLoan);
  const reports = await db
    .collection("condition_reports")
    .find({ objectId: doc._id })
    .sort({ at: -1 })
    .toArray();
  return {
    object: toObject(doc),
    loans,
    reports: reports.map((r) => ({
      id: String(r._id),
      loanId: String(r.loanId),
      phase: r.phase,
      grade: r.grade,
      examiner: r.examiner,
      notes: r.notes,
      at: iso(r.at),
    })),
  };
}

export async function listLoans(status?: string): Promise<Loan[]> {
  const db = await getDb();
  const match: Doc = {};
  if (status && status !== "all") {
    if (status === "open") match.status = { $in: ["requested", "approved", "in_transit", "on_view"] };
    else if (status === "closed") match.status = { $in: ["returned", "declined", "cancelled"] };
    else match.status = status;
  }
  const rows = await db
    .collection("loans")
    .aggregate([{ $match: match }, ...LOAN_LOOKUP, { $sort: { opensAt: -1 } }, { $limit: 120 }])
    .toArray();
  return rows.map(toLoan);
}

export async function getLoan(id: string): Promise<{
  loan: Loan;
  object: MuseumObject | null;
  partner: Partner | null;
  exhibition: Exhibition | null;
  reports: ConditionReport[];
} | null> {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const rows = await db
    .collection("loans")
    .aggregate([{ $match: { _id: new ObjectId(id) } }, ...LOAN_LOOKUP])
    .toArray();
  if (!rows.length) return null;
  const loan = toLoan(rows[0]);
  const [obj, par, exh, reports] = await Promise.all([
    db.collection("objects").findOne({ _id: new ObjectId(loan.objectId) }),
    db.collection("partners").findOne({ _id: new ObjectId(loan.partnerId) }),
    loan.exhibitionId ? db.collection("exhibitions").findOne({ _id: new ObjectId(loan.exhibitionId) }) : null,
    db.collection("condition_reports").find({ loanId: new ObjectId(loan.id) }).sort({ at: -1 }).toArray(),
  ]);
  return {
    loan,
    object: obj ? toObject(obj) : null,
    partner: par
      ? {
          id: String(par._id),
          name: par.name,
          city: par.city,
          country: par.country,
          kind: par.kind,
          contact: par.contact,
          since: par.since,
        }
      : null,
    exhibition: exh
      ? {
          id: String(exh._id),
          title: exh.title,
          venue: exh.venue,
          partnerId: String(exh.partnerId),
          opensAt: iso(exh.opensAt),
          closesAt: iso(exh.closesAt),
          targetObjects: exh.targetObjects ?? 0,
        }
      : null,
    reports: reports.map((r) => ({
      id: String(r._id),
      loanId: String(r.loanId),
      phase: r.phase,
      grade: r.grade,
      examiner: r.examiner,
      notes: r.notes,
      at: iso(r.at),
    })),
  };
}

export async function listExhibitions(): Promise<
  { exhibition: Exhibition; partnerName: string; objects: number; out: number }[]
> {
  const db = await getDb();
  const rows = await db
    .collection("exhibitions")
    .aggregate([
      { $lookup: { from: "partners", localField: "partnerId", foreignField: "_id", as: "_p" } },
      { $lookup: { from: "loans", localField: "_id", foreignField: "exhibitionId", as: "_l" } },
      { $sort: { opensAt: 1 } },
    ])
    .toArray();
  return rows.map((r) => ({
    exhibition: {
      id: String(r._id),
      title: r.title,
      venue: r.venue,
      partnerId: String(r.partnerId),
      opensAt: iso(r.opensAt),
      closesAt: iso(r.closesAt),
      targetObjects: r.targetObjects ?? 0,
    },
    partnerName: (r._p?.[0]?.name as string) ?? "—",
    objects: (r._l as Doc[]).filter((l) => l.status !== "declined" && l.status !== "cancelled").length,
    out: (r._l as Doc[]).filter((l) => l.status === "on_view" || l.status === "in_transit").length,
  }));
}

export async function listPartners(): Promise<
  { partner: Partner; loans: number; open: number; returned: number }[]
> {
  const db = await getDb();
  const rows = await db
    .collection("partners")
    .aggregate([
      { $lookup: { from: "loans", localField: "_id", foreignField: "partnerId", as: "_l" } },
      { $sort: { name: 1 } },
    ])
    .toArray();
  return rows.map((r) => {
    const loans = r._l as Doc[];
    return {
      partner: {
        id: String(r._id),
        name: r.name,
        city: r.city,
        country: r.country,
        kind: r.kind,
        contact: r.contact,
        since: r.since,
      },
      loans: loans.filter((l) => l.status !== "declined" && l.status !== "cancelled").length,
      open: loans.filter((l) => ["requested", "approved", "in_transit", "on_view"].includes(l.status)).length,
      returned: loans.filter((l) => l.status === "returned").length,
    };
  });
}

export async function requestFormData(): Promise<{
  objects: { id: string; ref: string; title: string; department: string; status: ObjectStatus }[];
  partners: { id: string; name: string; city: string }[];
  exhibitions: { id: string; title: string; venue: string }[];
}> {
  const db = await getDb();
  const [objects, partners, exhibitions] = await Promise.all([
    db
      .collection("objects")
      .find({ status: { $in: ["in_store", "on_display"] } })
      .sort({ department: 1, ref: 1 })
      .toArray(),
    db.collection("partners").find({}).sort({ name: 1 }).toArray(),
    db.collection("exhibitions").find({}).sort({ opensAt: 1 }).toArray(),
  ]);
  return {
    objects: objects.map((o) => ({
      id: String(o._id),
      ref: o.ref,
      title: o.title,
      department: o.department,
      status: o.status as ObjectStatus,
    })),
    partners: partners.map((p) => ({ id: String(p._id), name: p.name, city: p.city })),
    exhibitions: exhibitions.map((e) => ({ id: String(e._id), title: e.title, venue: e.venue })),
  };
}

export async function deskStatus(): Promise<Record<string, number>> {
  const db = await getDb();
  const [objects, loans] = await Promise.all([
    db.collection("objects").countDocuments(),
    db.collection("loans").countDocuments(),
  ]);
  return { objects, loans };
}
