export type Priority = "low" | "medium" | "high" | "urgent";

export type Status = "open" | "in-progress" | "resolved" | "closed";

export type TicketType = "bug" | "feature" | "task";

export type TicketSeverity = "minor" | "major" | "critical";

export type TicketComment = {
  id: string;
  author: string;
  message: string;
  createdAt: number;
};

export type TicketActivitType =
| "ticket-created"
| "title-changed"
| "description-changed"
| "assignee-changed"
| "status-changed"
| "reporter-changed"
| "priority-changed"
| "severity-changed"
| "type-changed"
| "commented"
| "deleted"
| "duedate-changed"
| "restored"
| "subtask-added"
| "subtask-toggled"
| "subtask-deleted"

export type SubTask = {
  id: string;
  text: string;
  completed: boolean;
}

export type TicketActivity = {
  id: string;
  type: TicketActivitType;
  message: string;
  createdAt: number;
}

export type TicketAttachment = {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedAt: number;
}

export type Ticket = {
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

  tags: string[];
  dueDate: number | null;

  comments?: TicketComment[];
  activity?: TicketActivity[];

  subTasks?: SubTask[];

  ticketAttachment?: TicketAttachment[]
};

export type Filter = {
  search: string;
  priority: Priority | "all";
  status: Status | "all";
  ticketSeverity: TicketSeverity | "all";
  ticketType: TicketType | "all"

  assignee: string;
  reporter: string;
  overdueOnly: boolean;
  dueSoonOnly: boolean;
  tag: string
 
};

export type Sort =
  | "createdAt-asc"
  | "createdAt-desc"
  | "updatedAt-asc"
  | "updatedAt-desc"
  | "resolvedAt-asc"
  | "resolvedAt-desc";

export type TicketForm = {
  title: string;
  description: string;
  assignee: string;
  reporter: string;
  priority: Priority;
  status: Status;
  ticketType: TicketType;
  ticketSeverity: TicketSeverity;
  dueDate: number | null;
  tags: string[];
};

export type deletedTicketHistory = {
  deletedAt: number;
  ticket: Ticket
};

export type TicketValidateForm = {
  title: string;
  assignee: string;
  reporter: string;
};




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

export type Toasts = {
  id: string;
  message: string;
  type: "success" | "error" | "info"
}


