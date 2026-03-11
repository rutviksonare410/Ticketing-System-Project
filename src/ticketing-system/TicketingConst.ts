import type { Ticket, Filter, Sort, TicketForm, TicketValidateForm} from "./TicketingUtils"

export const idForms = crypto.randomUUID();

let ticketCounter = Number(localStorage.getItem("ticketCounter")) || 1;
export const generateTicketCode = () => {
  const code = `BUG-${String(ticketCounter).padStart(3, "0")}`;

  ticketCounter++;
  localStorage.setItem("ticketCounter", ticketCounter.toString());

  return code;
};

export const initial_Ticket: Ticket[] = [
  {
    id: idForms,
    ticketCode: generateTicketCode(),
    title: "Login button not responding",
    description:
      "Users report that clicking the login button does nothing on the mobile view.",

    assignee: "dev_john",
    reporter: "qa_maria",

    priority: "high",
    status: "open",
    ticketType: "bug",
    ticketSeverity: "major",

    createdAt: Date.now(),
    updatedAt: null,
    resolvedAt: null,

    tags: ["auth", "frontend"],
    dueDate: Date.now() + 1000 * 60 * 60 * 24 * 3,
  },
];

export const initial_Filter: Filter = {
  search: "",
  priority: "all",
  status: "all",
  ticketSeverity: "all",
  ticketType: "all",

  reporter: "",
  assignee: "",
  tag: "",
  dueSoonOnly: false,
  overdueOnly: false
};

export const initial_Sort: Sort = "createdAt-asc";

export const initial_Ticket_Form: TicketForm = {
  title: "",
  description: "",
  assignee: "",
  reporter: "",
  priority: "low",
  status: "open",
  ticketType: "bug",
  ticketSeverity: "minor",
  dueDate: null,
  tags: []
};

export const initial_Validation_Form: TicketValidateForm = {
  title: "",
  assignee: "",
  reporter: ""
}

export const dateNow = Date.now();
