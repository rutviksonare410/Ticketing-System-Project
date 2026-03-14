import type {
  Priority,
  Status,
  TicketType,
  TicketSeverity,
  Toasts,
  Ticket,
  TicketValidateForm,
  Filter,
  Sort,
  TicketAction,
  TicketForm,
  deletedTicketHistory,
} from "./TicketingUtils";
import {
  initial_Sort,
  initial_Filter,
  initial_Ticket,
  initial_Validation_Form,
  generateTicketCode,
  initial_Ticket_Form,
} from "./TicketingConst";
import { useState, useMemo, useEffect, useRef } from "react";
import "./TicketingSystem.css";
import Chatbot from "./Chatbot";

export default function TicketingSystemProject() {
  // ─── STATE ─────────────────────────────────────────────
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    if (typeof window === "undefined") return initial_Ticket;
    const saved = localStorage.getItem("tickets");
    return saved ? JSON.parse(saved) : initial_Ticket;
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [toasts, setToasts] = useState<Toasts[]>([]);
  const [filters, setFilters] = useState<Filter>(initial_Filter);
  const [sortedBy, setSortedBy] = useState<Sort>(initial_Sort);
  const [ticketForms, setTicketForms] = useState<TicketForm>(initial_Ticket_Form);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openFormModalVisible, setOpenFormModalVisible] = useState(false);
  const [openDiscardModal, setOpenDiscardModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openHistoryDeleteModal, setOpenHistoryDeleteModal] = useState(false);
  const [openUndoDeleteModal, setOpenUndoDeleteModal] = useState(false);
  const [openClearDeleteHistoryRequestModal, setOpenClearDeleteHistoryRequestModal] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
  const [selectedUndoDeleteId, setSelectedUndoDeleteId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [openSelectedTicketModal, setOpenSelectedTicketModal] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [subTaskInput, setSubTaskInput] = useState("");
  const [validationForm, setValidationForm] = useState<TicketValidateForm>(initial_Validation_Form);
  const [deleteHistory, setDeleteHistory] = useState<deletedTicketHistory[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem("deleteHistory");
    return saved ? JSON.parse(saved) : [];
  });

  // ─── EFFECTS ───────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable;

      if (e.key === "Escape") {
        if (openUndoDeleteModal) { setOpenUndoDeleteModal(false); setSelectedUndoDeleteId(null); return; }
        if (openDeleteModal) { setOpenDeleteModal(false); setSelectedDeleteId(null); return; }
        if (openDiscardModal) { setOpenDiscardModal(false); return; }
        if (openClearDeleteHistoryRequestModal) { setOpenClearDeleteHistoryRequestModal(false); return; }
        if (openHistoryDeleteModal) { setOpenHistoryDeleteModal(false); return; }
        if (openSelectedTicketModal) { setSelectedTicketId(null); setOpenSelectedTicketModal(false); return; }
        if (openFormModalVisible) { setOpenDiscardModal(true); return; }
      }

      if (isTyping) return;

      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setEditingId(null);
        setTicketForms(initial_Ticket_Form);
        setValidationForm(initial_Validation_Form);
        setOpenFormModalVisible(true);
      }

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    openUndoDeleteModal, openDeleteModal, openDiscardModal,
    openClearDeleteHistoryRequestModal, openHistoryDeleteModal,
    openSelectedTicketModal, openFormModalVisible,
  ]);

  useEffect(() => { localStorage.setItem("tickets", JSON.stringify(tickets)); }, [tickets]);
  useEffect(() => { localStorage.setItem("deleteHistory", JSON.stringify(deleteHistory)); }, [deleteHistory]);
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  // ─── HELPERS ───────────────────────────────────────────
  const showToasts = (message: string, type: Toasts["type"]) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  const closeFormModal = () => {
    setEditingId(null);
    setTicketForms(initial_Ticket_Form);
    setValidationForm(initial_Validation_Form);
    setOpenFormModalVisible(false);
  };

  const validateForm = (form: TicketForm): boolean => {
    const error: TicketValidateForm = { ...initial_Validation_Form };
    let isValid = true;
    if (!form.title.trim()) { error.title = "Title is required"; isValid = false; }
    if (!form.assignee.trim()) { error.assignee = "Assignee is required"; isValid = false; }
    if (!form.reporter.trim()) { error.reporter = "Reporter is required"; isValid = false; }
    setValidationForm(error);
    return isValid;
  };

  // ─── CRUD ──────────────────────────────────────────────
  const handleCreateTicket = () => {
    if (tickets.some((t) => t.title.trim().toLowerCase() === ticketForms.title.trim().toLowerCase())) {
      showToasts("Title already exists, try again", "error");
      return;
    }
    if (!validateForm(ticketForms)) return;

    const newTicket: Ticket = {
      id: crypto.randomUUID(),
      title: ticketForms.title,
      ticketCode: generateTicketCode(),
      description: ticketForms.description,
      assignee: ticketForms.assignee,
      reporter: ticketForms.reporter,
      priority: ticketForms.priority as Priority,
      status: ticketForms.status as Status,
      ticketType: ticketForms.ticketType as TicketType,
      ticketSeverity: ticketForms.ticketSeverity as TicketSeverity,
      createdAt: Date.now(),
      updatedAt: null,
      resolvedAt: ticketForms.status === "resolved" ? Date.now() : null,
      tags: ticketForms.tags,
      dueDate: ticketForms.dueDate,
      subTasks: [],
      comments: [],
      activity: [{ id: crypto.randomUUID(), type: "ticket-created", message: `Created by ${ticketForms.reporter}`, createdAt: Date.now() }],
    };
    setTickets((prev) => [...prev, newTicket]);
    showToasts("Ticket Added", "success");
    closeFormModal();
  };

  const handleEditTicket = () => {
    if (!editingId) return;
    if (tickets.some((t) => t.id !== editingId && t.title.trim().toLowerCase() === ticketForms.title.trim().toLowerCase())) {
      showToasts("Title already exists, try again", "error");
      return;
    }
    if (!validateForm(ticketForms)) return;

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== editingId) return t;
        const acts = [...(t.activity ?? [])];
        const changed: Array<[keyof Ticket, string, string | number | string[] | null | undefined]> = [
          ["title", "title-changed", ticketForms.title],
          ["assignee", "assignee-changed", ticketForms.assignee],
          ["description", "description-changed", ticketForms.description],
          ["reporter", "reporter-changed", ticketForms.reporter],
          ["priority", "priority-changed", ticketForms.priority],
          ["status", "status-changed", ticketForms.status],
          ["ticketSeverity", "severity-changed", ticketForms.ticketSeverity],
          ["ticketType", "type-changed", ticketForms.ticketType],
          ["dueDate", "duedate-changed", ticketForms.dueDate],
        ];
        changed.forEach(([field, type, newVal]) => {
          if (t[field] !== newVal) {
            acts.push({ id: crypto.randomUUID(), type, message: `${String(field)} updated:\nOld: ${String(t[field])}\nNew: ${String(newVal)}`, createdAt: Date.now() });
          }
        });
        return {
          ...t,
          title: ticketForms.title,
          description: ticketForms.description,
          assignee: ticketForms.assignee,
          reporter: ticketForms.reporter,
          priority: ticketForms.priority as Priority,
          status: ticketForms.status as Status,
          ticketType: ticketForms.ticketType as TicketType,
          ticketSeverity: ticketForms.ticketSeverity as TicketSeverity,
          dueDate: ticketForms.dueDate,
          updatedAt: Date.now(),
          resolvedAt: ticketForms.status === "resolved" ? (t.resolvedAt ?? Date.now()) : null,
          tags: ticketForms.tags.map((tag) => tag.trim()).filter(Boolean),
          activity: acts,
        };
      })
    );
    showToasts("Changes Saved", "success");
    closeFormModal();
  };

  const handleDeleteTicket = () => {
    if (!selectedDeleteId) return;
    const ticket = tickets.find((t) => t.id === selectedDeleteId);
    if (!ticket) { showToasts("Ticket not found", "error"); return; }

    const updated: Ticket = {
      ...ticket,
      activity: [...(ticket.activity ?? []), { id: crypto.randomUUID(), type: "deleted", message: "Ticket moved to delete history", createdAt: Date.now() }],
      updatedAt: Date.now(),
    };
    setDeleteHistory((prev) => [...prev, { deletedAt: Date.now(), ticket: updated }]);
    setTickets((prev) => prev.filter((t) => t.id !== selectedDeleteId));
    setSelectedDeleteId(null);
    setOpenDeleteModal(false);
    showToasts(`"${ticket.title}" Deleted`, "success");
  };

  const handleUndoDelete = () => {
    if (!selectedUndoDeleteId) return;
    const entry = deleteHistory.find((d) => d.ticket.id === selectedUndoDeleteId);
    if (!entry) { showToasts("Deleted ticket not found", "error"); return; }

    setTickets((prev) => [
      ...prev,
      {
        ...entry.ticket,
        activity: [...(entry.ticket.activity ?? []), { id: crypto.randomUUID(), type: "restored", message: "Ticket restored from delete history", createdAt: Date.now() }],
        updatedAt: Date.now(),
      },
    ]);
    setDeleteHistory((prev) => prev.filter((d) => d.ticket.id !== selectedUndoDeleteId));
    showToasts("Ticket Restored", "success");
    setOpenUndoDeleteModal(false);
    setSelectedUndoDeleteId(null);
  };

  // ─── ACTION DISPATCHER ────────────────────────────────
  const ticketAction = (action: TicketAction) => {
    switch (action.type) {
      case "OPEN_ADD_MODAL":
        setEditingId(null); setTicketForms(initial_Ticket_Form); setValidationForm(initial_Validation_Form); setOpenFormModalVisible(true); break;
      case "CLOSE_ADD_MODAL": closeFormModal(); break;
      case "CONFIRM_ADD_TICKET": handleCreateTicket(); break;

      case "OPEN_EDIT_MODAL": {
        const ticket = tickets.find((t) => t.id === action.payload.id);
        if (!ticket) { showToasts("Ticket not found", "error"); return; }
        setEditingId(ticket.id);
        setTicketForms({
          title: ticket.title, description: ticket.description, assignee: ticket.assignee,
          reporter: ticket.reporter, priority: ticket.priority, status: ticket.status,
          ticketType: ticket.ticketType, ticketSeverity: ticket.ticketSeverity,
          dueDate: ticket.dueDate, tags: ticket.tags,
        });
        setValidationForm(initial_Validation_Form);
        setOpenFormModalVisible(true);
        break;
      }
      case "CLOSE_EDIT_MODAL": closeFormModal(); break;
      case "CONFIRM_EDIT_TICKET": handleEditTicket(); break;

      case "REQUEST_DISCARD_MODAL": setOpenDiscardModal(true); break;
      case "CANCEL_DISCARD_MODAL": setOpenDiscardModal(false); break;
      case "CONFIRM_DISCARD_MODAL": setOpenDiscardModal(false); closeFormModal(); break;

      case "REQUEST_DELETE_MODAL": {
        const found = tickets.find((t) => t.id === action.payload.id);
        if (!found) { showToasts("Ticket not found", "error"); return; }
        setOpenDeleteModal(true); setSelectedDeleteId(found.id); break;
      }
      case "CANCEL_DELETE_MODAL": setSelectedDeleteId(null); setOpenDeleteModal(false); break;
      case "CONFIRM_DELETE": handleDeleteTicket(); break;

      case "OPEN_HISTORY_DELETE_MODAL": setOpenHistoryDeleteModal(true); break;
      case "CLOSE_HISTORY_DELETE_MODAL": setOpenHistoryDeleteModal(false); break;

      case "REQUEST_UNDO_DELETE_MODAL": {
        const entry = deleteHistory.find((d) => d.ticket.id === action.payload.id);
        if (!entry) { showToasts("Deleted ticket not found", "error"); return; }
        setSelectedUndoDeleteId(entry.ticket.id); setOpenUndoDeleteModal(true); break;
      }
      case "CANCEL_UNDO_DELETE_MODAL": setOpenUndoDeleteModal(false); setSelectedUndoDeleteId(null); break;
      case "CONFIRM_UNDO_DELETE": handleUndoDelete(); break;

      case "REQUEST_CLEAR_DELETE_HISTORY": setOpenClearDeleteHistoryRequestModal(true); break;
      case "CANCEL_CLEAR_DELETE_HISTORY": setOpenClearDeleteHistoryRequestModal(false); break;
      case "CONFIRM_DELETE_HISTORY":
        setDeleteHistory([]); setOpenClearDeleteHistoryRequestModal(false);
        showToasts("Delete history cleared", "error"); break;

      case "OPEN_TICKET_DETAILS": {
        const ticket = tickets.find((t) => t.id === action.payload.id);
        if (!ticket) { showToasts("Ticket not found", "error"); return; }
        setSelectedTicketId(ticket.id); setOpenSelectedTicketModal(true); break;
      }
      case "CLOSE_TICKET_DETAILS": setSelectedTicketId(null); setOpenSelectedTicketModal(false); break;
    }
  };

  // ─── SUBTASK / COMMENT / ACTIVITY ─────────────────────
  const addCommentToSelectedTicket = () => {
    const comment = commentInput.trim();
    if (!selectedTicketId) { showToasts("Ticket ID not found", "error"); return; }
    if (!comment) { showToasts("Please write a comment first", "error"); return; }
    setTickets((prev) =>
      prev.map((t) =>
        t.id !== selectedTicketId ? t : {
          ...t,
          comments: [...(t.comments ?? []), { id: crypto.randomUUID(), author: "CURRENT USER", message: comment, createdAt: Date.now() }],
          activity: [...(t.activity ?? []), { id: crypto.randomUUID(), type: "commented", message: "Comment added by CURRENT USER", createdAt: Date.now() }],
          updatedAt: Date.now(),
        }
      )
    );
    setCommentInput("");
  };

  const addSubTask = () => {
    const text = subTaskInput.trim();
    if (!selectedTicketId) { showToasts("Ticket ID not found", "error"); return; }
    if (!text) { showToasts("Please enter a subtask first", "error"); return; }
    setTickets((prev) =>
      prev.map((t) =>
        t.id !== selectedTicketId ? t : {
          ...t,
          subTasks: [...(t.subTasks ?? []), { id: crypto.randomUUID(), text, completed: false }],
          activity: [...(t.activity ?? []), { id: crypto.randomUUID(), type: "subtask-added", message: `Subtask added: ${text}`, createdAt: Date.now() }],
          updatedAt: Date.now(),
        }
      )
    );
    setSubTaskInput("");
    showToasts("Subtask added", "success");
  };

  const toggleSubTask = (subTaskId: string) => {
    if (!selectedTicketId) return;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTicketId) return t;
        const target = (t.subTasks ?? []).find((s) => s.id === subTaskId);
        if (!target) return t;
        const next = !target.completed;
        return {
          ...t,
          subTasks: (t.subTasks ?? []).map((s) => s.id === subTaskId ? { ...s, completed: next } : s),
          activity: [...(t.activity ?? []), { id: crypto.randomUUID(), type: "subtask-toggled", message: `${next ? "Completed" : "Reopened"} subtask: ${target.text}`, createdAt: Date.now() }],
          updatedAt: Date.now(),
        };
      })
    );
  };

  const deleteSubTask = (subTaskId: string) => {
    if (!selectedTicketId) return;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTicketId) return t;
        const found = (t.subTasks ?? []).find((s) => s.id === subTaskId);
        return {
          ...t,
          subTasks: (t.subTasks ?? []).filter((s) => s.id !== subTaskId),
          activity: [...(t.activity ?? []), { id: crypto.randomUUID(), type: "subtask-deleted", message: `Subtask deleted: ${found?.text ?? ""}`, createdAt: Date.now() }],
          updatedAt: Date.now(),
        };
      })
    );
    showToasts("Subtask deleted", "success");
  };

  // ─── DERIVED STATE ─────────────────────────────────────
  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;

  const visibleTickets = useMemo(() => {
    return tickets.filter((t) => {
      const search = filters.search.trim().toLowerCase();
      const isClosedLike = t.status === "resolved" || t.status === "closed";
      const dueTime = t.dueDate ? new Date(t.dueDate).getTime() : null;
      const threeDays = now + 3 * 24 * 60 * 60 * 1000;

      if (
        search &&
        ![t.title, t.description, t.assignee ?? "", t.reporter, t.tags.join(" "), t.ticketCode]
          .some((s) => s.trim().toLowerCase().includes(search))
      ) return false;

      if (filters.priority !== "all" && t.priority !== filters.priority) return false;
      if (filters.status !== "all" && t.status !== filters.status) return false;
      if (filters.ticketSeverity !== "all" && t.ticketSeverity !== filters.ticketSeverity) return false;
      if (filters.ticketType !== "all" && t.ticketType !== filters.ticketType) return false;
      if (filters.assignee.trim() && !(t.assignee ?? "").toLowerCase().includes(filters.assignee.trim().toLowerCase())) return false;
      if (filters.reporter.trim() && !t.reporter.toLowerCase().includes(filters.reporter.trim().toLowerCase())) return false;
      if (filters.tag.trim() && !t.tags.some((tag) => tag.toLowerCase().includes(filters.tag.trim().toLowerCase()))) return false;
      if (filters.overdueOnly && (!dueTime || dueTime >= now || isClosedLike)) return false;
      if (filters.dueSoonOnly && (!dueTime || dueTime < now || dueTime > threeDays || isClosedLike)) return false;

      return true;
    });
  }, [tickets, filters, now]);

  const sortedTickets = useMemo(() => {
    return [...visibleTickets].sort((a, b) => {
      if (sortedBy === "createdAt-asc")   return a.createdAt - b.createdAt;
      if (sortedBy === "createdAt-desc")  return b.createdAt - a.createdAt;
      if (sortedBy === "updatedAt-asc")   return (a.updatedAt ?? 0) - (b.updatedAt ?? 0);
      if (sortedBy === "updatedAt-desc")  return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
      if (sortedBy === "resolvedAt-asc")  return (a.resolvedAt ?? 0) - (b.resolvedAt ?? 0);
      if (sortedBy === "resolvedAt-desc") return (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0);
      return 0;
    });
  }, [visibleTickets, sortedBy]);

  const resetFilters = () => { setFilters(initial_Filter); setSortedBy(initial_Sort); };

  const ticketStatusCounts = useMemo(() => ({
    open: sortedTickets.filter((t) => t.status === "open").length,
    inProgress: sortedTickets.filter((t) => t.status === "in-progress").length,
    resolved: sortedTickets.filter((t) => t.status === "resolved").length,
    closed: sortedTickets.filter((t) => t.status === "closed").length,
  }), [sortedTickets]);

  const ticketPriorityCounts = useMemo(() => ({
    low: sortedTickets.filter((t) => t.priority === "low").length,
    medium: sortedTickets.filter((t) => t.priority === "medium").length,
    high: sortedTickets.filter((t) => t.priority === "high").length,
    urgent: sortedTickets.filter((t) => t.priority === "urgent").length,
  }), [sortedTickets]);

  const ticketSeverityCounts = useMemo(() => ({
    minor: sortedTickets.filter((t) => t.ticketSeverity === "minor").length,
    major: sortedTickets.filter((t) => t.ticketSeverity === "major").length,
    critical: sortedTickets.filter((t) => t.ticketSeverity === "critical").length,
  }), [sortedTickets]);

  const overdueTickets = useMemo(() =>
    sortedTickets.filter((t) => t.dueDate && new Date(t.dueDate).getTime() < now && t.status !== "resolved" && t.status !== "closed").length,
    [sortedTickets, now]
  );

  const dueSoonTicket = useMemo(() => {
    const threeDays = now + 3 * 24 * 60 * 60 * 1000;
    return sortedTickets.filter((t) => {
      if (!t.dueDate) return false;
      const d = new Date(t.dueDate).getTime();
      return d >= now && d <= threeDays && t.status !== "resolved" && t.status !== "closed";
    }).length;
  }, [sortedTickets, now]);

  const resolvedRate = useMemo(() => {
    if (sortedTickets.length === 0) return 0;
    const done = sortedTickets.filter((t) => t.status === "closed" || t.status === "resolved").length;
    return Math.round((done / sortedTickets.length) * 100);
  }, [sortedTickets]);

  const urgentTasks = useMemo(() =>
    sortedTickets.filter((t) => t.priority === "urgent" && t.ticketSeverity === "critical" && t.status === "open"),
    [sortedTickets]
  );

  const activeTickets = useMemo(() =>
    sortedTickets.filter((t) => t.status === "in-progress" || t.status === "open").length,
    [sortedTickets]
  );

  const completedTasks = useMemo(() =>
    sortedTickets.filter((t) => t.status === "closed" || t.status === "resolved").length,
    [sortedTickets]
  );

  const noDueDateCount = useMemo(() =>
    sortedTickets.filter((t) => !t.dueDate).length,
    [sortedTickets]
  );

  // ─── FORM HANDLERS ────────────────────────────────────
  const formOnChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setTicketForms((prev) => ({
      ...prev,
      [name]: name === "tags" ? value.split(",").map((t) => t.trim()) : value,
    }));
  };

  const submitTicketForm = (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    ticketAction({ type: editingId ? "CONFIRM_EDIT_TICKET" : "CONFIRM_ADD_TICKET" });
  };

  const ticketFormOnKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      ticketAction({ type: editingId ? "CONFIRM_EDIT_TICKET" : "CONFIRM_ADD_TICKET" });
    }
  };

  const circumference = 163.4;
  const arc = (resolvedRate / 100) * circumference;
  const offset = circumference * 0.25;

  // ─── RENDER ────────────────────────────────────────────
  return (
    <>
      <div className="app-wrapper">
        {/* TOASTS */}
        <div className="toast-container">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
          ))}
        </div>

        {/* NAVBAR */}
        <header className="navbar navbar-dark bg-dark sticky-top border-bottom">
          <div className="container-fluid px-4">
            <div className="d-flex align-items-center gap-3">
              <span style={{ fontSize: "1.6rem", color: "var(--accent)" }}>⬡</span>
              <div>
                <h1 className="h4 mb-0 fw-bold">Ticketing System</h1>
               
              </div>
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => ticketAction({ type: "OPEN_HISTORY_DELETE_MODAL" })}
              >
                🗂 Deleted History{" "}
                <span className="badge bg-secondary ms-1">{deleteHistory.length}</span>
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => ticketAction({ type: "OPEN_ADD_MODAL" })}
              >
                + Create Ticket
              </button>
            </div>
          </div>
        </header>

        {/* STATUS BAR */}
        <section className="status-bar-section py-2">
          <div className="container-fluid px-4">
            <div className="d-flex flex-wrap gap-2">
              {[
                { label: "Open", val: ticketStatusCounts.open, color: "#6c8cff" },
                { label: "In Progress", val: ticketStatusCounts.inProgress, color: "#ffc107" },
                { label: "Resolved", val: ticketStatusCounts.resolved, color: "#43e09f" },
                { label: "Closed", val: ticketStatusCounts.closed, color: "#6c757d" },
                { label: "Overdue", val: overdueTickets, color: "#ff6b6b" },
                { label: "Rate", val: `${resolvedRate}%`, color: "#17a2b8" },
              ].map(({ label, val, color }) => (
                <div
                  key={label}
                  className="stat-pill"
                  style={{ background: `${color}22`, border: `1px solid ${color}44` }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, display: "inline-block" }} />
                  <span style={{ color, fontWeight: 700 }}>{val}</span>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.68rem" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MAIN */}
        <main className="container-fluid py-4">
          <div className="row g-4">
            {/* SIDEBAR */}
            <div className="col-lg-3">
              <div className="card">
                <div className="card-header">⚙ Filter &amp; Sort</div>
                <div className="card-body">
                  {/* Search */}
                  <div className="mb-3">
                    <label className="form-label">Search</label>
                    <div className="input-group">
                      <span className="input-group-text">🔍</span>
                      <input
                        className="form-control"
                        ref={searchInputRef}
                        value={filters.search}
                        placeholder="Title, assignee, tags, code…"
                        onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Assignee */}
                  <div className="mb-3">
                    <label className="form-label">Assignee</label>
                    <input className="form-control" value={filters.assignee} placeholder="Filter by assignee"
                      onChange={(e) => setFilters((p) => ({ ...p, assignee: e.target.value }))} />
                  </div>

                  {/* Reporter */}
                  <div className="mb-3">
                    <label className="form-label">Reporter</label>
                    <input className="form-control" value={filters.reporter} placeholder="Filter by reporter"
                      onChange={(e) => setFilters((p) => ({ ...p, reporter: e.target.value }))} />
                  </div>

                  {/* Priority */}
                  <div className="mb-3">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={filters.priority}
                      onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value as Filter["priority"] }))}>
                      <option value="all">All Priorities</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={filters.status}
                      onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value as Filter["status"] }))}>
                      <option value="all">All Statuses</option>
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>

                  {/* Severity */}
                  <div className="mb-3">
                    <label className="form-label">Severity</label>
                    <select className="form-select" value={filters.ticketSeverity}
                      onChange={(e) => setFilters((p) => ({ ...p, ticketSeverity: e.target.value as Filter["ticketSeverity"] }))}>
                      <option value="all">All Severities</option>
                      <option value="minor">Minor</option>
                      <option value="major">Major</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  {/* Ticket Type */}
                  <div className="mb-3">
                    <label className="form-label">Ticket Type</label>
                    <select className="form-select" value={filters.ticketType}
                      onChange={(e) => setFilters((p) => ({ ...p, ticketType: e.target.value as Filter["ticketType"] }))}>
                      <option value="all">All Types</option>
                      <option value="bug">Bug</option>
                      <option value="feature">Feature</option>
                      <option value="task">Task</option>
                      <option value="improvement">Improvement</option>
                    </select>
                  </div>

                  {/* Tag */}
                  <div className="mb-3">
                    <label className="form-label">Tag</label>
                    <input className="form-control" value={filters.tag} placeholder="Filter by tag"
                      onChange={(e) => setFilters((p) => ({ ...p, tag: e.target.value }))} />
                  </div>

                  {/* Overdue */}
                  <div className="mb-2">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="overdueOnly" checked={filters.overdueOnly}
                        onChange={(e) => setFilters((p) => ({ ...p, overdueOnly: e.target.checked }))} />
                      <label className="form-check-label" htmlFor="overdueOnly">Overdue only</label>
                    </div>
                  </div>

                  {/* Due soon */}
                  <div className="mb-3">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="dueSoonOnly" checked={filters.dueSoonOnly}
                        onChange={(e) => setFilters((p) => ({ ...p, dueSoonOnly: e.target.checked }))} />
                      <label className="form-check-label" htmlFor="dueSoonOnly">Due soon only</label>
                    </div>
                  </div>

                  {/* Sort */}
                  <div className="mb-3">
                    <label className="form-label">Sort By</label>
                    <select className="form-select" value={sortedBy}
                      onChange={(e) => setSortedBy(e.target.value as Sort)}>
                      <option value="createdAt-desc">Created ↓ Newest First</option>
                      <option value="createdAt-asc">Created ↑ Oldest First</option>
                      <option value="updatedAt-desc">Updated ↓ Newest First</option>
                      <option value="updatedAt-asc">Updated ↑ Oldest First</option>
                      <option value="resolvedAt-desc">Resolved ↓ Newest First</option>
                      <option value="resolvedAt-asc">Resolved ↑ Oldest First</option>
                    </select>
                  </div>

                  <button className="btn btn-outline-secondary w-100 btn-sm" onClick={resetFilters}>
                    ↺ Reset Filters
                  </button>
                  <div className="mt-3 small" style={{ color: "var(--text-muted)" }}>
                    {sortedTickets.length > 0 ? (
                      <span>Showing <strong>{sortedTickets.length}</strong> of <strong>{tickets.length}</strong> tickets</span>
                    ) : (
                      <span>No matching tickets</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* CONTENT */}
            <div className="col-lg-9">
              {/* DASHBOARD */}
              <section className="mb-4">
                <h2 className="h6 mb-3" style={{ textTransform: "uppercase", letterSpacing: 1, color: "var(--text-muted)", fontWeight: 700 }}>
                  ◈ Dashboard Overview
                </h2>
                <div className="row g-3">
                  {/* Resolution Rate */}
                  <div className="col-md-6 col-lg-4">
                    <div className="card text-center">
                      <div className="card-body">
                        <h6 className="card-title" style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: 1, color: "var(--text-muted)", fontWeight: 700 }}>
                          Resolution Rate
                        </h6>
                        <div className="rate-ring-wrapper">
                          <svg className="rate-ring" viewBox="0 0 64 64">
                            <circle cx="32" cy="32" r="26" className="ring-bg" />
                            <circle cx="32" cy="32" r="26" className="ring-fill"
                              strokeDasharray={`${arc} ${circumference}`}
                              strokeDashoffset={offset} />
                          </svg>
                          <span className="rate-number">{resolvedRate}%</span>
                        </div>
                        <small style={{ color: "var(--text-muted)", fontSize: "0.7rem" }}>
                          {completedTasks} of {sortedTickets.length} completed
                        </small>
                      </div>
                    </div>
                  </div>

                  {/* Work Summary */}
                  <div className="col-md-6 col-lg-4">
                    <div className="card">
                      <div className="card-body">
                        <h6 className="card-title" style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: 1, color: "var(--text-muted)", fontWeight: 700, marginBottom: 14 }}>
                          Work Summary
                        </h6>
                        {[
                          { label: "Active", val: activeTickets, color: "#6c8cff" },
                          { label: "Completed", val: completedTasks, color: "#43e09f" },
                          { label: "Due Soon", val: dueSoonTicket, color: "#ffc107" },
                          { label: "No Due Date", val: noDueDateCount, color: "#6c757d" },
                        ].map(({ label, val, color }) => (
                          <div key={label} className="ws-row">
                            <div className="ws-label">
                              <span className="ws-dot" style={{ background: color }} />
                              {label}
                            </div>
                            <span className="ws-val">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Priority */}
                  <div className="col-md-6 col-lg-4">
                    <div className="card">
                      <div className="card-body">
                        <h6 className="card-title" style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: 1, color: "var(--text-muted)", fontWeight: 700, marginBottom: 14 }}>
                          Priority Breakdown
                        </h6>
                        {[
                          { label: "Urgent", val: ticketPriorityCounts.urgent, color: "#ff4d4d" },
                          { label: "High", val: ticketPriorityCounts.high, color: "#ffc107" },
                          { label: "Medium", val: ticketPriorityCounts.medium, color: "#17a2b8" },
                          { label: "Low", val: ticketPriorityCounts.low, color: "#6c757d" },
                        ].map(({ label, val, color }) => (
                          <div key={label} className="mb-2">
                            <div className="d-flex justify-content-between" style={{ fontSize: "0.75rem", marginBottom: 3 }}>
                              <span>{label}</span>
                              <span style={{ fontFamily: "monospace", fontWeight: 700 }}>{val}</span>
                            </div>
                            <div className="progress" style={{ height: 5 }}>
                              <div className="progress-bar" style={{ width: `${tickets.length > 0 ? (val / tickets.length) * 100 : 0}%`, background: color }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Severity */}
                  <div className="col-md-6 col-lg-4">
                    <div className="card">
                      <div className="card-body">
                        <h6 className="card-title" style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: 1, color: "var(--text-muted)", fontWeight: 700, marginBottom: 14 }}>
                          Severity
                        </h6>
                        <div className="d-flex flex-wrap gap-2">
                          <span className="badge-sev sev-critical">{ticketSeverityCounts.critical} Critical</span>
                          <span className="badge-sev sev-major">{ticketSeverityCounts.major} Major</span>
                          <span className="badge-sev sev-minor">{ticketSeverityCounts.minor} Minor</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Urgent Action */}
                  <div className="col-12">
                    <div className="urgent-card">
                      <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: 1, color: "#ff4d4d", fontWeight: 700, marginBottom: 10 }}>
                        ⚠ Urgent Action Needed
                      </div>
                      {urgentTasks.length > 0 ? urgentTasks.map((u) => (
                        <div key={u.id} className="urgent-item">
                          <div>
                            <span style={{ color: "#ff4d4d", marginRight: 6 }}>▸</span>
                            <strong style={{ fontSize: "0.85rem" }}>{u.title}</strong>
                          </div>
                          <small style={{ color: "var(--text-muted)", fontFamily: "monospace", fontSize: "0.68rem" }}>
                            {new Date(u.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                      )) : (
                        <div style={{ color: "#43e09f", fontSize: "0.82rem" }}>✓ No critical open tickets requiring urgent action</div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* TICKET LIST */}
              <section>
                <h2 className="h6 mb-3" style={{ textTransform: "uppercase", letterSpacing: 1, color: "var(--text-muted)", fontWeight: 700 }}>
                  Tickets{" "}
                  <span className="badge ms-2" style={{ background: "var(--accent)", fontSize: "0.72rem" }}>
                    {sortedTickets.length}
                  </span>
                </h2>

                {sortedTickets.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">◻</div>
                    <p>No tickets match your filters.</p>
                    <button className="btn btn-outline-secondary btn-sm mt-2" onClick={resetFilters}>
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
                    {sortedTickets.map((ticket) => {
                      const isOverdue = ticket.dueDate && new Date(ticket.dueDate).getTime() < now && ticket.status !== "resolved" && ticket.status !== "closed";
                      return (
                        <div key={ticket.id} className="col">
                          <div className={`ticket-card prio-${ticket.priority}`}>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <span className="ticket-code-badge">{ticket.ticketCode}</span>
                              <div className="d-flex gap-1 flex-wrap justify-content-end">
                                <span className={`badge-status status-${ticket.status}`}>{ticket.status}</span>
                                <span className={`badge-sev sev-${ticket.ticketSeverity}`}>{ticket.ticketSeverity}</span>
                              </div>
                            </div>
                            <div className="tc-title">{ticket.title}</div>
                            {ticket.description && <div className="tc-desc">{ticket.description}</div>}
                            <div className="tc-meta mt-auto">
                              <div>👤 {ticket.assignee || "—"}</div>
                              <div>📋 {ticket.reporter}</div>
                              {ticket.dueDate && (
                                <div className={isOverdue ? "tc-overdue" : ""}>
                                  📅 {new Date(ticket.dueDate).toLocaleDateString()}{isOverdue ? " ⚠" : ""}
                                </div>
                              )}
                            </div>
                            {ticket.tags.filter(Boolean).length > 0 && (
                              <div className="d-flex flex-wrap gap-1 mb-2">
                                {ticket.tags.filter(Boolean).map((tag, i) => (
                                  <span key={i} className="tag-chip">{tag}</span>
                                ))}
                              </div>
                            )}
                            <div className="d-flex gap-1 mt-2">
                              <button className="btn btn-sm btn-outline-primary"
                                onClick={() => ticketAction({ type: "OPEN_TICKET_DETAILS", payload: { id: ticket.id } })}>
                                View
                              </button>
                              <button className="btn btn-sm btn-outline-secondary"
                                onClick={() => ticketAction({ type: "OPEN_EDIT_MODAL", payload: { id: ticket.id } })}>
                                Edit
                              </button>
                              <button className="btn btn-sm btn-outline-danger"
                                onClick={() => ticketAction({ type: "REQUEST_DELETE_MODAL", payload: { id: ticket.id } })}>
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>

        {/* ═══════════════════ MODALS ═══════════════════ */}

        {/* CREATE / EDIT FORM */}
        {openFormModalVisible && (
          <>
            <div className="modal-backdrop fade show" />
            <div className="modal fade show" style={{ display: "block" }} tabIndex={-1}>
              <div className="modal-dialog modal-lg">
                <div className="modal-content">
                  <form onSubmit={submitTicketForm}>
                    <div className="modal-header">
                      <h5 className="modal-title">{editingId ? "Edit Ticket" : "Create Ticket"}</h5>
                      <button type="button" className="btn-close"
                        onClick={() => ticketAction({ type: "REQUEST_DISCARD_MODAL" })} />
                    </div>
                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">Title *</label>
                        <input className={`form-control ${validationForm.title ? "is-invalid" : ""}`}
                          name="title" value={ticketForms.title} placeholder="Ticket title"
                          onChange={formOnChange} onKeyDown={ticketFormOnKeyDown} />
                        {validationForm.title && <div className="invalid-feedback">{validationForm.title}</div>}
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea className="form-control" name="description" rows={3}
                          value={ticketForms.description} placeholder="Describe the issue…"
                          onChange={formOnChange} onKeyDown={ticketFormOnKeyDown} />
                      </div>

                      <div className="row">
                        <div className="col-6 mb-3">
                          <label className="form-label">Assignee *</label>
                          <input className={`form-control ${validationForm.assignee ? "is-invalid" : ""}`}
                            name="assignee" value={ticketForms.assignee} placeholder="Assigned to"
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown} />
                          {validationForm.assignee && <div className="invalid-feedback">{validationForm.assignee}</div>}
                        </div>
                        <div className="col-6 mb-3">
                          <label className="form-label">Reporter *</label>
                          <input className={`form-control ${validationForm.reporter ? "is-invalid" : ""}`}
                            name="reporter" value={ticketForms.reporter} placeholder="Reported by"
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown} />
                          {validationForm.reporter && <div className="invalid-feedback">{validationForm.reporter}</div>}
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-6 mb-3">
                          <label className="form-label">Priority</label>
                          <select className="form-select" name="priority" value={ticketForms.priority}
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                          </select>
                        </div>
                        <div className="col-6 mb-3">
                          <label className="form-label">Status</label>
                          <select className="form-select" name="status" value={ticketForms.status}
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown}>
                            <option value="open">Open</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-6 mb-3">
                          <label className="form-label">Type</label>
                          <select className="form-select" name="ticketType" value={ticketForms.ticketType}
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown}>
                            <option value="bug">Bug</option>
                            <option value="feature">Feature</option>
                            <option value="task">Task</option>
                            <option value="improvement">Improvement</option>
                          </select>
                        </div>
                        <div className="col-6 mb-3">
                          <label className="form-label">Severity</label>
                          <select className="form-select" name="ticketSeverity" value={ticketForms.ticketSeverity}
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown}>
                            <option value="minor">Minor</option>
                            <option value="major">Major</option>
                            <option value="critical">Critical</option>
                          </select>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-6 mb-3">
                          <label className="form-label">Due Date</label>
                          <input className="form-control" type="date" name="dueDate"
                            value={ticketForms.dueDate ?? ""} onChange={formOnChange} onKeyDown={ticketFormOnKeyDown} />
                        </div>
                        <div className="col-6 mb-3">
                          <label className="form-label">Tags (comma-separated)</label>
                          <input className="form-control" name="tags"
                            value={ticketForms.tags.join(", ")} placeholder="e.g. frontend, auth"
                            onChange={formOnChange} onKeyDown={ticketFormOnKeyDown} />
                        </div>
                      </div>

                      <p className="small" style={{ color: "var(--text-muted)" }}>
                        Press <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to {editingId ? "save changes" : "create ticket"}
                      </p>
                    </div>
                    <div className="modal-footer">
                      <button className="btn btn-secondary" type="button"
                        onClick={() => ticketAction({ type: "REQUEST_DISCARD_MODAL" })}>
                        {editingId ? "Discard" : "Cancel"}
                      </button>
                      <button className="btn btn-primary" type="submit">
                        {editingId ? "Save Changes" : "Create Ticket"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </>
        )}

        {/* DISCARD MODAL */}
        {openDiscardModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1060 }} />
            <div className="modal fade show" style={{ display: "block", zIndex: 1061 }} tabIndex={-1}>
              <div className="modal-dialog modal-sm">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">{editingId ? "Discard Changes?" : "Cancel Creation?"}</h5>
                    <button type="button" className="btn-close"
                      onClick={() => ticketAction({ type: "CANCEL_DISCARD_MODAL" })} />
                  </div>
                  <div className="modal-body">
                    <p style={{ fontSize: "0.85rem" }}>
                      {editingId ? "Unsaved changes will be permanently lost." : "The new ticket will not be saved."}
                    </p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => ticketAction({ type: "CANCEL_DISCARD_MODAL" })}>
                      {editingId ? "Continue Editing" : "Continue Creating"}
                    </button>
                    <button className="btn btn-danger btn-sm"
                      onClick={() => ticketAction({ type: "CONFIRM_DISCARD_MODAL" })}>
                      {editingId ? "Discard Changes" : "Confirm Exit"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* DELETE CONFIRM */}
        {openDeleteModal && (
          <>
            <div className="modal-backdrop fade show" />
            <div className="modal fade show" style={{ display: "block" }} tabIndex={-1}>
              <div className="modal-dialog modal-sm">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Delete Ticket?</h5>
                    <button type="button" className="btn-close"
                      onClick={() => ticketAction({ type: "CANCEL_DELETE_MODAL" })} />
                  </div>
                  <div className="modal-body">
                    <p style={{ fontSize: "0.85rem" }}>This ticket will be moved to deleted history. You can restore it later.</p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => ticketAction({ type: "CANCEL_DELETE_MODAL" })}>Cancel</button>
                    <button className="btn btn-danger btn-sm"
                      onClick={() => ticketAction({ type: "CONFIRM_DELETE" })}>Delete</button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* DELETE HISTORY MODAL */}
        {openHistoryDeleteModal && (
          <>
            <div className="modal-backdrop fade show" />
            <div className="modal fade show" style={{ display: "block" }} tabIndex={-1}>
              <div className="modal-dialog modal-lg">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Deleted Ticket History</h5>
                    <button type="button" className="btn-close"
                      onClick={() => ticketAction({ type: "CLOSE_HISTORY_DELETE_MODAL" })} />
                  </div>
                  <div className="modal-body">
                    {deleteHistory.length === 0 ? (
                      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No deleted tickets.</p>
                    ) : (
                      deleteHistory.map((d) => (
                        <div key={d.ticket.id} className="history-item">
                          <div>
                            <div style={{ fontFamily: "monospace", fontSize: "0.72rem", color: "var(--accent)" }}>{d.ticket.ticketCode}</div>
                            <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{d.ticket.title}</div>
                            <small style={{ color: "var(--text-muted)" }}>Deleted: {new Date(d.deletedAt).toLocaleString()}</small>
                          </div>
                          <button className="btn btn-sm btn-outline-primary"
                            onClick={() => ticketAction({ type: "REQUEST_UNDO_DELETE_MODAL", payload: { id: d.ticket.id } })}>
                            ↩ Restore
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="modal-footer">
                    {deleteHistory.length > 0 && (
                      <button className="btn btn-danger btn-sm"
                        onClick={() => ticketAction({ type: "REQUEST_CLEAR_DELETE_HISTORY" })}>
                        Clear All History
                      </button>
                    )}
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => ticketAction({ type: "CLOSE_HISTORY_DELETE_MODAL" })}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* RESTORE CONFIRM */}
        {openUndoDeleteModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1070 }} />
            <div className="modal fade show" style={{ display: "block", zIndex: 1071 }} tabIndex={-1}>
              <div className="modal-dialog modal-sm">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Restore Ticket?</h5>
                    <button type="button" className="btn-close"
                      onClick={() => ticketAction({ type: "CANCEL_UNDO_DELETE_MODAL" })} />
                  </div>
                  <div className="modal-body">
                    <p style={{ fontSize: "0.85rem" }}>This ticket will be restored to your active ticket list.</p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => ticketAction({ type: "CANCEL_UNDO_DELETE_MODAL" })}>Cancel</button>
                    <button className="btn btn-primary btn-sm"
                      onClick={() => ticketAction({ type: "CONFIRM_UNDO_DELETE" })}>Restore</button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* CLEAR HISTORY CONFIRM */}
        {openClearDeleteHistoryRequestModal && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1080 }} />
            <div className="modal fade show" style={{ display: "block", zIndex: 1081 }} tabIndex={-1}>
              <div className="modal-dialog modal-sm">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">Clear All History?</h5>
                    <button type="button" className="btn-close"
                      onClick={() => ticketAction({ type: "CANCEL_CLEAR_DELETE_HISTORY" })} />
                  </div>
                  <div className="modal-body">
                    <p style={{ fontSize: "0.85rem" }}>This is permanent. All deleted ticket records will be removed.</p>
                  </div>
                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => ticketAction({ type: "CANCEL_CLEAR_DELETE_HISTORY" })}>Cancel</button>
                    <button className="btn btn-danger btn-sm"
                      onClick={() => ticketAction({ type: "CONFIRM_DELETE_HISTORY" })}>Clear All</button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* TICKET DETAIL MODAL */}
        {openSelectedTicketModal && selectedTicket && (
          <>
            <div className="modal-backdrop fade show" />
            <div className="modal fade show" style={{ display: "block" }} tabIndex={-1}>
              <div className="modal-dialog modal-lg modal-dialog-scrollable">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">
                      <span className="ticket-code-badge me-2">{selectedTicket.ticketCode}</span>
                      {selectedTicket.title}
                    </h5>
                    <button type="button" className="btn-close"
                      onClick={() => ticketAction({ type: "CLOSE_TICKET_DETAILS" })} />
                  </div>

                  <div className="modal-body">
                    {/* Badges */}
                    <div className="detail-badges">
                      <span className={`badge-status status-${selectedTicket.status}`}>{selectedTicket.status}</span>
                      <span className={`badge-sev sev-${selectedTicket.ticketSeverity}`}>{selectedTicket.ticketSeverity}</span>
                      <span className={`badge-prio prio-${selectedTicket.priority}`}>{selectedTicket.priority}</span>
                    </div>

                    {/* Description */}
                    {selectedTicket.description && (
                      <>
                        <div className="detail-section-title">Description</div>
                        <div className="detail-desc">{selectedTicket.description}</div>
                      </>
                    )}

                    {/* Info Grid */}
                    <div className="detail-grid" style={{ marginTop: 14 }}>
                      <div className="detail-row"><span className="detail-key">Assignee</span><span className="detail-val">{selectedTicket.assignee || "—"}</span></div>
                      <div className="detail-row"><span className="detail-key">Reporter</span><span className="detail-val">{selectedTicket.reporter}</span></div>
                      <div className="detail-row"><span className="detail-key">Type</span><span className="detail-val">{selectedTicket.ticketType}</span></div>
                      <div className="detail-row"><span className="detail-key">Created</span><span className="detail-val" style={{ fontSize: "0.78rem" }}>{new Date(selectedTicket.createdAt).toLocaleString()}</span></div>
                      {selectedTicket.updatedAt && (
                        <div className="detail-row"><span className="detail-key">Updated</span><span className="detail-val" style={{ fontSize: "0.78rem" }}>{new Date(selectedTicket.updatedAt).toLocaleString()}</span></div>
                      )}
                      {selectedTicket.resolvedAt && (
                        <div className="detail-row"><span className="detail-key">Resolved</span><span className="detail-val" style={{ fontSize: "0.78rem" }}>{new Date(selectedTicket.resolvedAt).toLocaleString()}</span></div>
                      )}
                      {selectedTicket.dueDate && (
                        <div className="detail-row"><span className="detail-key">Due Date</span><span className="detail-val">{new Date(selectedTicket.dueDate).toLocaleDateString()}</span></div>
                      )}
                    </div>

                    {/* Tags */}
                    {selectedTicket.tags.filter(Boolean).length > 0 && (
                      <div className="detail-tags">
                        {selectedTicket.tags.filter(Boolean).map((tag, i) => (
                          <span key={i} className="tag-chip">{tag}</span>
                        ))}
                      </div>
                    )}

                    {/* SUBTASKS */}
                    <div className="detail-section-title">Subtasks / Checklists</div>
                    <div className="d-flex gap-2 mb-2">
                      <input className="form-control form-control-sm" value={subTaskInput}
                        placeholder="Add a new subtask…" onChange={(e) => setSubTaskInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSubTask(); } }} />
                      <button className="btn btn-sm btn-primary" type="button" onClick={addSubTask}>Add</button>
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 8 }}>
                      Completed:{" "}
                      <strong>{(selectedTicket.subTasks ?? []).filter((s) => s.completed).length}</strong> /{" "}
                      <strong>{(selectedTicket.subTasks ?? []).length}</strong>
                    </div>
                    {(selectedTicket.subTasks ?? []).length === 0 ? (
                      <div style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: 8 }}>No subtasks yet</div>
                    ) : (
                      (selectedTicket.subTasks ?? []).map((s) => (
                        <div key={s.id} className="subtask-item">
                          <div className="subtask-left">
                            <input type="checkbox" className="form-check-input" checked={s.completed}
                              onChange={() => toggleSubTask(s.id)} />
                            <span className={`subtask-text ${s.completed ? "done" : ""}`}>{s.text}</span>
                          </div>
                          <button className="btn btn-sm btn-outline-danger" style={{ fontSize: "0.68rem", padding: "2px 8px" }}
                            onClick={() => deleteSubTask(s.id)}>✕</button>
                        </div>
                      ))
                    )}

                    {/* ACTIVITY */}
                    <div className="detail-section-title">Activity History</div>
                    {(selectedTicket.activity ?? []).length === 0 ? (
                      <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>No activity yet</div>
                    ) : (
                      [...(selectedTicket.activity ?? [])].reverse().map((a) => (
                        <div key={a.id} className="activity-item">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span className="activity-type">{a.type}</span>
                            <span className="activity-time">{new Date(a.createdAt).toLocaleString()}</span>
                          </div>
                          <div className="activity-msg">{a.message}</div>
                        </div>
                      ))
                    )}

                    {/* COMMENTS */}
                    <div className="detail-section-title">Comments</div>
                    <textarea className="form-control form-control-sm mb-2" rows={2} value={commentInput}
                      placeholder="Write a comment… (Ctrl+Enter to submit)"
                      onChange={(e) => setCommentInput(e.target.value)}
                      onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); addCommentToSelectedTicket(); } }} />
                    <button className="btn btn-sm btn-primary mb-3" type="button" onClick={addCommentToSelectedTicket}>
                      Add Comment
                    </button>

                    {(selectedTicket.comments ?? []).length === 0 ? (
                      <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>No comments yet</div>
                    ) : (
                      [...(selectedTicket.comments ?? [])].reverse().map((c) => (
                        <div key={c.id} className="comment-item">
                          <div>
                            <span className="comment-author">{c.author}</span>
                            <span className="comment-time">{new Date(c.createdAt).toLocaleString()}</span>
                          </div>
                          <div className="comment-body">{c.message}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="modal-footer">
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => ticketAction({ type: "CLOSE_TICKET_DETAILS" })}>Close</button>
                    <button className="btn btn-primary btn-sm"
                      onClick={() => {
                        ticketAction({ type: "CLOSE_TICKET_DETAILS" });
                        ticketAction({ type: "OPEN_EDIT_MODAL", payload: { id: selectedTicket.id } });
                      }}>
                      Edit Ticket
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* CHATBOT */}
      <Chatbot tickets={tickets} deleteHistory={deleteHistory} />
    </>
  );
}