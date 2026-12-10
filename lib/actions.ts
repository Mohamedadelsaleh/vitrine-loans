"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "./db";

const OPEN = ["approved", "in_transit", "on_view"];

interface HistoryDoc {
  at: Date;
  status: string;
  by: string;
  note: string;
}

interface LoanDoc {
  _id?: ObjectId;
  ref?: string;
  objectId: ObjectId;
  partnerId?: ObjectId;
  exhibitionId?: ObjectId | null;
  opensAt?: Date;
  closesAt?: Date;
  status: string;
  crate?: string;
  courier?: string;
  insuranceValue?: number;
  requestedBy?: string;
  notes?: string;
  createdAt?: Date;
  history: HistoryDoc[];
}

interface ObjectDoc {
  _id?: ObjectId;
  status: string;
  value?: number;
}


function back(path: string, code: string, extra = ""): never {
  redirect(`${path}?error=${code}${extra}`);
}

function revalidateAll(loanId?: string) {
  revalidatePath("/");
  revalidatePath("/collection");
  revalidatePath("/loans");
  revalidatePath("/exhibitions");
  revalidatePath("/partners");
  if (loanId) revalidatePath(`/loans/${loanId}`);
}

export async function createRequest(formData: FormData) {
  const db = await getDb();
  const objectId = String(formData.get("objectId") || "");
  const partnerId = String(formData.get("partnerId") || "");
  const exhibitionId = String(formData.get("exhibitionId") || "");
  const opensAt = String(formData.get("opensAt") || "");
  const closesAt = String(formData.get("closesAt") || "");
  const requestedBy = String(formData.get("requestedBy") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  const keep = objectId ? `&objectId=${objectId}` : "";

  if (!ObjectId.isValid(objectId) || !ObjectId.isValid(partnerId)) back("/request", "missing", keep);
  const from = new Date(opensAt);
  const to = new Date(closesAt);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) back("/request", "dates", keep);
  if (to <= from) back("/request", "order", keep);
  if (from < new Date(Date.now() - 86400000)) back("/request", "past", keep);
  if (to.getTime() - from.getTime() > 400 * 86400000) back("/request", "long", keep);
  if (!requestedBy) back("/request", "who", keep);

  const object = await db.collection<ObjectDoc>("objects").findOne({ _id: new ObjectId(objectId) });
  if (!object) back("/request", "missing", keep);
  if (object.status === "conservation") back("/request", "conservation", keep);

  const clash = await db.collection<LoanDoc>("loans").findOne({
    objectId: new ObjectId(objectId),
    status: { $in: OPEN },
    opensAt: { $lt: to },
    closesAt: { $gt: from },
  });
  if (clash) back("/request", "overlap", keep);

  const year = new Date().getFullYear();
  const n = (await db.collection<LoanDoc>("loans").countDocuments()) + 1;
  const ref = `LN-${year}-${String(n).padStart(3, "0")}`;
  const now = new Date();

  const res = await db.collection<LoanDoc>("loans").insertOne({
    ref,
    objectId: new ObjectId(objectId),
    partnerId: new ObjectId(partnerId),
    exhibitionId: ObjectId.isValid(exhibitionId) ? new ObjectId(exhibitionId) : null,
    opensAt: from,
    closesAt: to,
    status: "requested",
    crate: "To be assigned",
    courier: "To be assigned",
    insuranceValue: object.value ?? 0,
    requestedBy,
    notes,
    createdAt: now,
    history: [{ at: now, status: "requested", by: requestedBy, note: "Request logged at the desk" }],
  });

  revalidateAll(String(res.insertedId));
  redirect(`/loans/${res.insertedId}?created=1`);
}

async function transition(
  loanId: string,
  from: string[],
  to: string,
  note: string,
  objectTo?: string | null
) {
  const db = await getDb();
  if (!ObjectId.isValid(loanId)) back("/loans", "missing");
  const loan = await db.collection<LoanDoc>("loans").findOne({ _id: new ObjectId(loanId) });
  if (!loan) back("/loans", "missing");
  if (!from.includes(loan.status)) back(`/loans/${loanId}`, "state");

  await db.collection<LoanDoc>("loans").updateOne(
    { _id: loan._id, status: loan.status },
    {
      $set: { status: to },
      $push: { history: { at: new Date(), status: to, by: "Collection desk", note } },
    }
  );
  if (objectTo) {
    await db.collection<ObjectDoc>("objects").updateOne({ _id: loan.objectId }, { $set: { status: objectTo } });
  }
  revalidateAll(loanId);
  redirect(`/loans/${loanId}?moved=${to}`);
}

export async function approveLoan(formData: FormData) {
  const loanId = String(formData.get("loanId") || "");
  const db = await getDb();
  if (!ObjectId.isValid(loanId)) back("/loans", "missing");
  const loan = await db.collection<LoanDoc>("loans").findOne({ _id: new ObjectId(loanId) });
  if (!loan) back("/loans", "missing");
  if (loan.status !== "requested") back(`/loans/${loanId}`, "state");

  // The hold is claimed by the database, not by a prior read: only an object
  // that is physically in the building can be committed.
  const hold = await db
    .collection("objects")
    .findOneAndUpdate(
      { _id: loan.objectId, status: { $in: ["in_store", "on_display"] } },
      { $set: { status: "committed" } }
    );
  if (!hold) back(`/loans/${loanId}`, "unavailable");

  await db.collection<LoanDoc>("loans").updateOne(
    { _id: loan._id },
    {
      $set: { status: "approved" },
      $push: {
        history: {
          at: new Date(),
          status: "approved",
          by: "Collection desk",
          note: "Object held; loan approved",
        },
      },
    }
  );
  revalidateAll(loanId);
  redirect(`/loans/${loanId}?moved=approved`);
}

export async function declineLoan(formData: FormData) {
  const loanId = String(formData.get("loanId") || "");
  await transition(loanId, ["requested"], "declined", "Declined at the desk");
}

export async function cancelLoan(formData: FormData) {
  const loanId = String(formData.get("loanId") || "");
  const db = await getDb();
  if (!ObjectId.isValid(loanId)) back("/loans", "missing");
  const loan = await db.collection<LoanDoc>("loans").findOne({ _id: new ObjectId(loanId) });
  if (!loan) back("/loans", "missing");
  if (!["requested", "approved"].includes(loan.status)) back(`/loans/${loanId}`, "state");
  await db.collection<LoanDoc>("loans").updateOne(
    { _id: loan._id },
    {
      $set: { status: "cancelled" },
      $push: { history: { at: new Date(), status: "cancelled", by: "Collection desk", note: "Loan cancelled" } },
    }
  );
  if (loan.status === "approved") {
    await db.collection<ObjectDoc>("objects").updateOne({ _id: loan.objectId }, { $set: { status: "in_store" } });
  }
  revalidateAll(loanId);
  redirect(`/loans/${loanId}?moved=cancelled`);
}

export async function dispatchLoan(formData: FormData) {
  const loanId = String(formData.get("loanId") || "");
  const grade = String(formData.get("grade") || "A — stable");
  const examiner = String(formData.get("examiner") || "Collection desk").trim();
  const notes = String(formData.get("conditionNotes") || "").trim();
  const db = await getDb();
  if (!ObjectId.isValid(loanId)) back("/loans", "missing");
  const loan = await db.collection<LoanDoc>("loans").findOne({ _id: new ObjectId(loanId) });
  if (!loan) back("/loans", "missing");
  if (loan.status !== "approved") back(`/loans/${loanId}`, "state");

  await db.collection("condition_reports").insertOne({
    loanId: loan._id,
    objectId: loan.objectId,
    phase: "dispatch",
    grade,
    examiner,
    notes,
    at: new Date(),
  });
  await db.collection<LoanDoc>("loans").updateOne(
    { _id: loan._id },
    {
      $set: { status: "in_transit" },
      $push: {
        history: {
          at: new Date(),
          status: "in_transit",
          by: examiner,
          note: `Condition recorded at dispatch (${grade})`,
        },
      },
    }
  );
  await db.collection<ObjectDoc>("objects").updateOne({ _id: loan.objectId }, { $set: { status: "in_transit" } });
  revalidateAll(loanId);
  redirect(`/loans/${loanId}?moved=in_transit`);
}

export async function receiveLoan(formData: FormData) {
  const loanId = String(formData.get("loanId") || "");
  await transition(loanId, ["in_transit"], "on_view", "Installation confirmed at the borrower", "on_loan");
}

export async function returnLoan(formData: FormData) {
  const loanId = String(formData.get("loanId") || "");
  const grade = String(formData.get("grade") || "A — stable");
  const examiner = String(formData.get("examiner") || "Collection desk").trim();
  const notes = String(formData.get("conditionNotes") || "").trim();
  const db = await getDb();
  if (!ObjectId.isValid(loanId)) back("/loans", "missing");
  const loan = await db.collection<LoanDoc>("loans").findOne({ _id: new ObjectId(loanId) });
  if (!loan) back("/loans", "missing");
  if (!["on_view", "in_transit"].includes(loan.status)) back(`/loans/${loanId}`, "state");

  await db.collection("condition_reports").insertOne({
    loanId: loan._id,
    objectId: loan.objectId,
    phase: "return",
    grade,
    examiner,
    notes,
    at: new Date(),
  });
  await db.collection<LoanDoc>("loans").updateOne(
    { _id: loan._id },
    {
      $set: { status: "returned" },
      $push: {
        history: {
          at: new Date(),
          status: "returned",
          by: examiner,
          note: `Condition recorded on return (${grade})`,
        },
      },
    }
  );
  await db.collection<ObjectDoc>("objects").updateOne({ _id: loan.objectId }, { $set: { status: "in_store" } });
  revalidateAll(loanId);
  redirect(`/loans/${loanId}?moved=returned`);
}
