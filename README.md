# Vitrine — the collection and loan desk

A working tool for the registrar of a museum collection. Objects are requested for exhibitions, approved,
packed, dispatched, installed, returned and examined, and every one of those steps is a record in a database
rather than a line in an email.

Seven screens: the desk, the catalogue, an object record, the loan register, a loan record, the exhibition
calendar and the request form. Every number on them is computed from the database at request time.

## The problem this is built around

A lending museum has one rule that everything else serves: **an object can only be promised to one borrower
at a time.** That sounds like a form validation problem and is not one. Two registrars can open the same
object record on two screens, both see "in store", and both approve a loan. The second approval is the one
that hurts: a courier arrives, the crate is empty, and a lender is told the museum cannot honour a contract.

So approval is not an application check. It is a single conditional write:

```ts
const hold = await db.collection("objects").findOneAndUpdate(
  { _id: loan.objectId, status: { $in: ["in_store", "on_display"] } },
  { $set: { status: "committed" } }
);
if (!hold) return back("unavailable");
```

The filter is the authorisation. MongoDB applies it atomically, so exactly one of two simultaneous approvals
matches a document and gets a value back; the other gets `null` and the UI tells the registrar the object is
no longer available. No lock table, no optimistic-version dance, no read-then-write race.

Overlapping windows are refused earlier, when a request is first logged, with a range query across open
loans (`opensAt < to AND closesAt > from`). That is a convenience for the requester, not the guarantee:
the guarantee is the hold.

## The state machine

```
requested ──approve──▶ approved ──dispatch──▶ in_transit ──install──▶ on_view ──return──▶ returned
    │                     │                       │                        │
    └──decline──▶ declined└──cancel──▶ cancelled  └────────return──────────┘
```

Each transition writes two documents in one request: the loan's `status` plus an entry appended to its
`history`, and the object's `status`. The object's status is what the rest of the app reads — `committed`
means the object is spoken for, `in_transit` and `on_loan` mean it is physically out of the building, and
`conservation` means it cannot travel at all. Every action is refused unless the loan is in a state that
allows it, so a stale tab cannot move a loan backwards.

Dispatch and return both require a condition report: grade, examiner, notes, timestamp. The report is
stored against the loan, which is why the object record can show its whole examination history without a
second filing system.

## Data model

| Collection | What it holds |
| --- | --- |
| `objects` | 24 accessioned objects: maker, date, medium, dimensions, valuation, location, physical status |
| `partners` | 8 borrowing institutions with a named contact and a partnership year |
| `exhibitions` | 5 exhibitions with a venue, dates and an object target |
| `loans` | the register: object, institution, exhibition, window, crate, courier, insurance, status, history |
| `condition_reports` | one row per examination, at dispatch or on return |

Reads are aggregations, not loops: the desk's counts come from `$group` over both collections, and the
registers join object, institution and exhibition with `$lookup` so a row never shows a bare ObjectId.
Indexes: unique on `objects.ref`, compound on `loans { objectId, status }` for the hold and the overlap
query, and `condition_reports.loanId`.

## Stack, and why

- **Next.js App Router, TypeScript.** Pages are server components that query MongoDB directly; there is no
  API layer between the database and the markup. Mutations are server actions, so a form works with
  JavaScript disabled and the whole flow is one request instead of a fetch plus a client cache update.
  One route handler (`/api/status`) exists for uptime checks and returns live counts.
- **MongoDB (Atlas, free tier).** Documents suit a collection record whose fields differ by department, and
  `findOneAndUpdate` gives the conditional hold above without a transaction.
- **Framer Motion.** Motion is used to explain the interface, not decorate it: rules draw in to separate
  sections, figures count up on the desk, bars fill to their real ratio, and a status change lands as a
  stamp. Reduced-motion preferences are honoured throughout.
- **Hand-written CSS, no UI kit.** The design is an international-style ledger: white paper, hairline rules,
  one cobalt accent, tabular figures, no cards and no shadows. A component library would have fought it.

## Design decisions

- **The object plates are generated, not photographed.** Each object gets a deterministic SVG composition
  from its catalogue seed. A fictional collection with stock photography would look like a template; a plate
  family reads as a catalogue convention and never shows a broken image.
- **The desk answers one question first:** what is out of the building and what needs a decision today.
  Figures, then movements, then the queue.
- **Mobile is not a shrunk desktop.** Ledger rows reflow into stacked blocks with the status chip pinned
  right, the navigation becomes a scrollable strip, and the desk's four figures become single-column blocks.

## Running it

```bash
npm install
cp .env.example .env.local   # MONGODB_URI, MONGODB_DB
npm run seed                 # rebuilds the collection, 24 objects and 14 loans
npm run dev
```

The seed is destructive by design: it drops the five collections it owns and writes a consistent world,
including loan histories and condition reports whose dates are relative to the day it runs, so "overdue"
and "closing soon" are always true of something.

## What I would do next

- Photograph-level object records: multiple images per object with rights and credit lines.
- Courier and crate inventory as first-class records, so a crate cannot be in two lorries.
- An audit view that diffs the condition grade at dispatch against the grade on return across the year.
- Real authentication with registrar and curator roles; today the desk is a single trusted operator.
