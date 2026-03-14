export type Priority = "low" | "medium" | "high" | "urgent";
export type Status = "open" | "in-progress" | "resolved" | "closed";
export type TicketType = "bug" | "feature" | "task" | "improvement";
export type TicketSeverity = "minor" | "major" | "critical";

export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  author: string;
  message: string;
  createdAt: number;
}

export interface ActivityItem {
  id: string;
  type: string;
  message: string;
  createdAt: number;
}

export interface Ticket {
  id: string;
  ticketCode: string;
  title: string;
  description: string;
  assignee: string;
  reporter: string;
  priority: Priority;
  status: Status;
  ticketType: TicketType;
  ticketSeverity: TicketSeverity;
  createdAt: number;
  updatedAt: number | null;
  resolvedAt: number | null;
  dueDate: string | null;
  tags: string[];
  subTasks: SubTask[];
  comments: Comment[];
  activity: ActivityItem[];
}

export interface TicketForm {
  title: string;
  description: string;
  assignee: string;
  reporter: string;
  priority: Priority;
  status: Status;
  ticketType: TicketType;
  ticketSeverity: TicketSeverity;
  dueDate: string | null;
  tags: string[];
}

export interface TicketValidateForm {
  title: string;
  assignee: string;
  reporter: string;
}

export interface Filter {
  search: string;
  priority: Priority | "all";
  status: Status | "all";
  ticketSeverity: TicketSeverity | "all";
  ticketType: TicketType | "all";
  assignee: string;
  reporter: string;
  tag: string;
  overdueOnly: boolean;
  dueSoonOnly: boolean;
}

export type Sort =
  | "createdAt-asc"
  | "createdAt-desc"
  | "updatedAt-asc"
  | "updatedAt-desc"
  | "resolvedAt-asc"
  | "resolvedAt-desc";

export interface Toasts {
  id: string;
  message: string;
  type: "success" | "error";
}

export interface deletedTicketHistory {
  deletedAt: number;
  ticket: Ticket;
}

export type TicketAction =
  | { type: "OPEN_ADD_MODAL" }
  | { type: "CLOSE_ADD_MODAL" }
  | { type: "CONFIRM_ADD_TICKET" }
  | { type: "OPEN_EDIT_MODAL"; payload: { id: string } }
  | { type: "CLOSE_EDIT_MODAL" }
  | { type: "CONFIRM_EDIT_TICKET" }
  | { type: "REQUEST_DISCARD_MODAL" }
  | { type: "CANCEL_DISCARD_MODAL" }
  | { type: "CONFIRM_DISCARD_MODAL" }
  | { type: "REQUEST_DELETE_MODAL"; payload: { id: string } }
  | { type: "CANCEL_DELETE_MODAL" }
  | { type: "CONFIRM_DELETE" }
  | { type: "OPEN_HISTORY_DELETE_MODAL" }
  | { type: "CLOSE_HISTORY_DELETE_MODAL" }
  | { type: "REQUEST_UNDO_DELETE_MODAL"; payload: { id: string } }
  | { type: "CANCEL_UNDO_DELETE_MODAL" }
  | { type: "CONFIRM_UNDO_DELETE" }
  | { type: "REQUEST_CLEAR_DELETE_HISTORY" }
  | { type: "CANCEL_CLEAR_DELETE_HISTORY" }
  | { type: "CONFIRM_DELETE_HISTORY" }
  | { type: "OPEN_TICKET_DETAILS"; payload: { id: string } }
  | { type: "CLOSE_TICKET_DETAILS" };

export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  createdAt: number;
}