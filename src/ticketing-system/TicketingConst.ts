import type {
  Ticket,
  TicketForm,
  TicketValidateForm,
  Filter,
  Sort,
} from "./TicketingUtils";

export const initial_Ticket_Form: TicketForm = {
  title: "",
  description: "",
  assignee: "",
  reporter: "",
  priority: "medium",
  status: "open",
  ticketType: "task",
  ticketSeverity: "minor",
  dueDate: null,
  tags: [],
};

export const initial_Validation_Form: TicketValidateForm = {
  title: "",
  assignee: "",
  reporter: "",
};

export const initial_Filter: Filter = {
  search: "",
  priority: "all",
  status: "all",
  ticketSeverity: "all",
  ticketType: "all",
  assignee: "",
  reporter: "",
  tag: "",
  overdueOnly: false,
  dueSoonOnly: false,
};

export const initial_Sort: Sort = "createdAt-desc";

export function generateTicketCode(): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const prefix =
    letters[Math.floor(Math.random() * 26)] +
    letters[Math.floor(Math.random() * 26)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export const initial_Ticket: Ticket[] = [
  {
    id: crypto.randomUUID(),
    ticketCode: generateTicketCode(),
    title: "Login page crashes on Safari",
    description: "Users on Safari 16 cannot log in — blank screen after submit.",
    assignee: "Alice",
    reporter: "Bob",
    priority: "urgent",
    status: "open",
    ticketType: "bug",
    ticketSeverity: "critical",
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: null,
    resolvedAt: null,
    dueDate: null,
    tags: ["frontend", "auth", "safari"],
    subTasks: [],
    comments: [],
    activity: [
      {
        id: crypto.randomUUID(),
        type: "ticket-created",
        message: "Created by Bob",
        createdAt: Date.now() - 86400000 * 3,
      },
    ],
  },
  {
    id: crypto.randomUUID(),
    ticketCode: generateTicketCode(),
    title: "Add dark mode toggle",
    description: "Allow users to switch between light and dark themes.",
    assignee: "Carol",
    reporter: "Alice",
    priority: "medium",
    status: "in-progress",
    ticketType: "feature",
    ticketSeverity: "minor",
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000,
    resolvedAt: null,
    dueDate: null,
    tags: ["ui", "settings"],
    subTasks: [],
    comments: [],
    activity: [
      {
        id: crypto.randomUUID(),
        type: "ticket-created",
        message: "Created by Alice",
        createdAt: Date.now() - 86400000 * 5,
      },
    ],
  },
  {
    id: crypto.randomUUID(),
    ticketCode: generateTicketCode(),
    title: "Optimize database queries",
    description: "Dashboard load time exceeds 4 seconds on large datasets.",
    assignee: "Dave",
    reporter: "Carol",
    priority: "high",
    status: "open",
    ticketType: "improvement",
    ticketSeverity: "major",
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: null,
    resolvedAt: null,
    dueDate: null,
    tags: ["backend", "performance"],
    subTasks: [],
    comments: [],
    activity: [
      {
        id: crypto.randomUUID(),
        type: "ticket-created",
        message: "Created by Carol",
        createdAt: Date.now() - 86400000 * 2,
      },
    ],
  },
  {
    id: crypto.randomUUID(),
    ticketCode: generateTicketCode(),
    title: "Write onboarding docs",
    description: "Create step-by-step guide for new users.",
    assignee: "Eve",
    reporter: "Dave",
    priority: "low",
    status: "resolved",
    ticketType: "task",
    ticketSeverity: "minor",
    createdAt: Date.now() - 86400000 * 10,
    updatedAt: Date.now() - 86400000 * 2,
    resolvedAt: Date.now() - 86400000 * 2,
    dueDate: null,
    tags: ["docs"],
    subTasks: [],
    comments: [],
    activity: [
      {
        id: crypto.randomUUID(),
        type: "ticket-created",
        message: "Created by Dave",
        createdAt: Date.now() - 86400000 * 10,
      },
    ],
  },
  {
    id: crypto.randomUUID(),
    ticketCode: generateTicketCode(),
    title: "Payment gateway integration",
    description: "Integrate Stripe for subscription billing.",
    assignee: "Frank",
    reporter: "Eve",
    priority: "urgent",
    status: "in-progress",
    ticketType: "feature",
    ticketSeverity: "critical",
    createdAt: Date.now() - 86400000,
    updatedAt: null,
    resolvedAt: null,
    dueDate: null,
    tags: ["payments", "stripe"],
    subTasks: [],
    comments: [],
    activity: [
      {
        id: crypto.randomUUID(),
        type: "ticket-created",
        message: "Created by Eve",
        createdAt: Date.now() - 86400000,
      },
    ],
  },
];