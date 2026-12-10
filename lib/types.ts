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

export type ChipTone =
  | "ink"
  | "plain"
  | "requested"
  | "approved"
  | "transit"
  | "onview"
  | "overdue"
  | "returned";

// Object states are not loan states, so they stay neutral. The two that are
// literally loan states (on loan, in transit) keep the transit hue, because
// there it means the same thing it means in the register.
export function objectTone(s: ObjectStatus): ChipTone {
  if (s === "on_loan" || s === "in_transit") return "transit";
  if (s === "committed") return "ink";
  return "plain";
}

// One hue, one meaning: the chip tone is the state name and the colour is the
// same token the register bars and the state legend use.
export function loanTone(s: LoanStatus): ChipTone {
  if (s === "requested") return "requested";
  if (s === "approved") return "approved";
  if (s === "in_transit") return "transit";
  if (s === "on_view") return "onview";
  if (s === "returned" || s === "declined" || s === "cancelled") return "returned";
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
