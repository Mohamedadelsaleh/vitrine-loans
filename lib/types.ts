export type ObjectStatus =
  | "in_store"
  | "on_display"
  | "committed"
  | "in_transit"
  | "on_loan"
  | "conservation";

export type LoanStatus =
  | "requested"
  | "approved"
  | "declined"
  | "cancelled"
  | "in_transit"
  | "on_view"
  | "returned";

export const OBJECT_STATUS_LABEL: Record<ObjectStatus, string> = {
  in_store: "In store",
  on_display: "On display",
  committed: "Committed",
  in_transit: "In transit",
  on_loan: "On loan",
  conservation: "Conservation",
};

export const LOAN_STATUS_LABEL: Record<LoanStatus, string> = {
  requested: "Requested",
  approved: "Approved",
  declined: "Declined",
  cancelled: "Cancelled",
  in_transit: "In transit",
  on_view: "On view",
  returned: "Returned",
};

export type ChipTone = "ink" | "cobalt" | "flag" | "ok" | "plain";

export function objectTone(s: ObjectStatus): ChipTone {
  if (s === "on_loan" || s === "in_transit") return "cobalt";
  if (s === "committed") return "ink";
  if (s === "conservation") return "flag";
  return "plain";
}

export function loanTone(s: LoanStatus): ChipTone {
  if (s === "requested") return "ink";
  if (s === "approved" || s === "in_transit" || s === "on_view") return "cobalt";
  if (s === "returned") return "ok";
  if (s === "declined" || s === "cancelled") return "flag";
  return "plain";
}

export interface MuseumObject {
  id: string;
  ref: string;
  title: string;
  maker: string;
  year: string;
  department: string;
  medium: string;
  dimensions: string;
  value: number;
  status: ObjectStatus;
  location: string;
  seed: number;
  notes: string;
}

export interface Partner {
  id: string;
  name: string;
  city: string;
  country: string;
  kind: string;
  contact: string;
  since: number;
}

export interface Exhibition {
  id: string;
  title: string;
  venue: string;
  partnerId: string;
  opensAt: string;
  closesAt: string;
  targetObjects: number;
}

export interface HistoryEntry {
  at: string;
  status: string;
  by: string;
  note: string;
}

export interface Loan {
  id: string;
  ref: string;
  objectId: string;
  objectRef: string;
  objectTitle: string;
  partnerId: string;
  partnerName: string;
  exhibitionId: string | null;
  exhibitionTitle: string | null;
  opensAt: string;
  closesAt: string;
  status: LoanStatus;
  crate: string;
  courier: string;
  insuranceValue: number;
  requestedBy: string;
  notes: string;
  history: HistoryEntry[];
  createdAt: string;
}

export interface ConditionReport {
  id: string;
  loanId: string;
  phase: "dispatch" | "return";
  grade: string;
  examiner: string;
  notes: string;
  at: string;
}
