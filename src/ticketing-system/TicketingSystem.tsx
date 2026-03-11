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

export default function TicketingSystemProject() {
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    if (typeof window === "undefined") return initial_Ticket;
    const savedTickets = localStorage.getItem("tickets");
    return savedTickets ? JSON.parse(savedTickets) : initial_Ticket;
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [toasts, setToasts] = useState<Toasts[]>([]);
  const [filters, setFilters] = useState<Filter>(initial_Filter);
  const [sortedBy, setSortedBy] = useState<Sort>(initial_Sort);
  const [ticketForms, setTicketForms] =
    useState<TicketForm>(initial_Ticket_Form);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openFormModalVisible, setOpenFormModalVisible] =
    useState<boolean>(false);
  const [openDiscardModal, setOpenDisCardModal] = useState<boolean>(false);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
  const [openHistoryDeleteModal, setOpenHistoryDeleteModal] =
    useState<boolean>(false);
  const [openUndoDeleteModal, setOpenUndoDeleteModal] =
    useState<boolean>(false);
  const [selectedDeleteId, setSelectedDeletedId] = useState<string | null>(
    null,
  );
  const [selectedUndoDeleteId, setSelectedUndoDeleteId] = useState<
    string | null
  >(null);
  const [now, setNow] = useState(() => Date.now());
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [openSelectedTicketModal, setOpenSelectedTicketModal] =
    useState<boolean>(false);
  const [commentInput, setCommentInput] = useState<string>("");
  const [subTaskInput, setSubTaskInput] = useState<string>("");
  const [deleteHistory, setDeleteHistory] = useState<deletedTicketHistory[]>(
    () => {
      if (typeof window === "undefined") return [];
      const savedHistory = localStorage.getItem("deleteHistory");
      return savedHistory ? JSON.parse(savedHistory) : [];
    },
  );
  const [validationForm, setValidationForm] = useState<TicketValidateForm>(
    initial_Validation_Form,
  );
  const [
    openClearDeleteHistoryRequestModal,
    setOpenClearDeleteHistoryRequestModal,
  ] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const isTyping =
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        target?.isContentEditable;

      if (e.key === "Escape") {
        if (openUndoDeleteModal) {
          setOpenUndoDeleteModal(false);
          setSelectedUndoDeleteId(null);
          return;
        }
        if (openDeleteModal) {
          setOpenDeleteModal(false);
          setSelectedDeletedId(null);
          return;
        }
        if (openDiscardModal) {
          setOpenDisCardModal(false);
          return;
        }
        if (openClearDeleteHistoryRequestModal) {
          setOpenClearDeleteHistoryRequestModal(false);
          return;
        }
        if (openHistoryDeleteModal) {
          setOpenHistoryDeleteModal(false);
          return;
        }
        if (openSelectedTicketModal) {
          setSelectedTicketId(null);
          setOpenSelectedTicketModal(false);
          return;
        }
        if (openFormModalVisible) {
          setOpenDisCardModal(true);
          return;
        }
      }

      if (isTyping) return;

      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setEditingId(null);
        setTicketForms(initial_Ticket_Form);
        setValidationForm(initial_Validation_Form);
        setOpenFormModalVisible(true);
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    openUndoDeleteModal,
    openDeleteModal,
    openDiscardModal,
    openClearDeleteHistoryRequestModal,
    openHistoryDeleteModal,
    openSelectedTicketModal,
    openFormModalVisible,
  ]);

  useEffect(() => {
    localStorage.setItem("tickets", JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem("deleteHistory", JSON.stringify(deleteHistory));
  }, [deleteHistory]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const showToasts = (message: string, type: Toasts["type"]) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const closeFormModal = () => {
    setEditingId(null);
    setTicketForms(initial_Ticket_Form);
    setValidationForm(initial_Validation_Form);
    setOpenFormModalVisible(false);
  };

  const validateForm = (form: TicketForm) => {
    const error: TicketValidateForm = { ...initial_Validation_Form };
    let isValid = true;

    if (!form.title.trim()) {
      error.title = "Title is required";
      isValid = false;
    }
    if (!form.assignee.trim()) {
      error.assignee = "Assignee is required";
      isValid = false;
    }
    if (!form.reporter.trim()) {
      error.reporter = "Reporter is required";
      isValid = false;
    }

    setValidationForm(error);
    return isValid;
  };

  const handleCreateTicket = () => {
    const existingTitle = tickets.some(
      (t) =>
        t.title.trim().toLowerCase() === ticketForms.title.trim().toLowerCase(),
    );

    if (existingTitle) {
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
      activity: [
        {
          id: crypto.randomUUID(),
          type: "ticket-created",
          message: `Created by ${ticketForms.reporter}`,
          createdAt: Date.now(),
        },
      ],
    };

    setTickets((prev) => [...prev, newTicket]);
    showToasts("Ticket Added", "success");
    closeFormModal();
  };

  const handleEditTicket = () => {
    const existingTicket = tickets.some(
      (t) =>
        t.id !== editingId &&
        t.title.trim().toLowerCase() === ticketForms.title.trim().toLowerCase(),
    );

    if (!editingId) return;

    if (existingTicket) {
      showToasts("Title already exits, try again", "error");
      return;
    }

    if (!validateForm(ticketForms)) return;

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== editingId) return t;

        const newActivities = [...(t.activity ?? [])];

        if (t.title !== ticketForms.title) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "title-changed",
            message: `Title updated:\nOld: ${t.title}\nNew: ${ticketForms.title}`,
            createdAt: Date.now(),
          });
        }

        if (t.assignee !== ticketForms.assignee) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "assignee-changed",
            message: `Assignee updated:\nOld: ${t.assignee}\nNew: ${ticketForms.assignee}`,
            createdAt: Date.now(),
          });
        }

        if (t.description !== ticketForms.description) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "description-changed",
            message: `Description updated:\nOld: ${t.description}\nNew: ${ticketForms.description}`,
            createdAt: Date.now(),
          });
        }

        if (t.reporter !== ticketForms.reporter) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "reporter-changed",
            message: `Reporter updated:\nOld: ${t.reporter}\nNew: ${ticketForms.reporter}`,
            createdAt: Date.now(),
          });
        }

        if (t.priority !== ticketForms.priority) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "priority-changed",
            message: `Priority updated:\nOld: ${t.priority}\nNew: ${ticketForms.priority}`,
            createdAt: Date.now(),
          });
        }

        if (t.status !== ticketForms.status) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "status-changed",
            message: `Status updated:\nOld: ${t.status}\nNew: ${ticketForms.status}`,
            createdAt: Date.now(),
          });
        }

        if (t.ticketSeverity !== ticketForms.ticketSeverity) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "severity-changed",
            message: `Severity updated:\nOld: ${t.ticketSeverity}\nNew: ${ticketForms.ticketSeverity}`,
            createdAt: Date.now(),
          });
        }

        if (t.ticketType !== ticketForms.ticketType) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "type-changed",
            message: `Type updated:\nOld: ${t.ticketType}\nNew: ${ticketForms.ticketType}`,
            createdAt: Date.now(),
          });
        }

        if (t.dueDate !== ticketForms.dueDate) {
          newActivities.push({
            id: crypto.randomUUID(),
            type: "duedate-changed",
            message: `Due Date updated:\nOld: ${t.dueDate}\nNew: ${ticketForms.dueDate}`,
            createdAt: Date.now(),
          });
        }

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
          resolvedAt:
            ticketForms.status === "resolved"
              ? (t.resolvedAt ?? Date.now())
              : null,
          tags: ticketForms.tags.map((t) => t.trim()).filter(Boolean),
          activity: newActivities,
        };
      }),
    );

    showToasts("Changes Saved", "success");
    closeFormModal();
  };

  const handleDeleteTicket = () => {
    if (!selectedDeleteId) return;

    const ticketToDelete = tickets.find((t) => t.id === selectedDeleteId);
    if (!ticketToDelete) {
      showToasts("Id Not Found", "error");
      return;
    }

    const updatedToDelete: Ticket = {
      ...ticketToDelete,
      activity: [
        ...(ticketToDelete.activity ?? []),
        {
          id: crypto.randomUUID(),
          type: "deleted",
          message: `Ticket moved to delete history`,
          createdAt: Date.now(),
        },
      ],
      updatedAt: Date.now(),
    };

    setDeleteHistory((prev) => [
      ...prev,
      {
        deletedAt: Date.now(),
        ticket: updatedToDelete,
      },
    ]);

    setTickets((prev) => prev.filter((t) => t.id !== selectedDeleteId));
    setSelectedDeletedId(null);
    setOpenDeleteModal(false);
    showToasts(`(${updatedToDelete.title}) Deleted`, "success");
  };

  const handleUndoDelete = () => {
    if (!selectedUndoDeleteId) return;

    const find = deleteHistory.find(
      (d) => d.ticket.id === selectedUndoDeleteId,
    );
    if (!find) {
      showToasts("Deleted Ticket Not Found", "error");
      return;
    }

    setTickets((prev) => [
      ...prev,
      {
        ...find.ticket,
        activity: [
          ...(find.ticket.activity ?? []),
          {
            id: crypto.randomUUID(),
            type: "restored",
            message: `Ticket Restored from the deleted history`,
            createdAt: Date.now(),
          },
        ],
        updatedAt: Date.now(),
      },
    ]);

    setDeleteHistory((prev) =>
      prev.filter((t) => t.ticket.id !== selectedUndoDeleteId),
    );

    showToasts("Deleted Ticket Restored", "success");
    setOpenUndoDeleteModal(false);
    setSelectedUndoDeleteId(null);
  };

  const ticketAction = (action: TicketAction) => {
    switch (action.type) {
      case "OPEN_ADD_MODAL": {
        setEditingId(null);
        setTicketForms(initial_Ticket_Form);
        setValidationForm(initial_Validation_Form);
        setOpenFormModalVisible(true);
        return;
      }

      case "CLOSE_ADD_MODAL": {
        closeFormModal();
        return;
      }

      case "CONFIRM_ADD_TICKET": {
        handleCreateTicket();
        return;
      }

      case "OPEN_EDIT_MODAL": {
        const ticket = tickets.find((t) => t.id === action.payload.id);
        if (!ticket) {
          showToasts("Ticket ID not found", "error");
          return;
        }

        setEditingId(ticket.id);
        setTicketForms({
          title: ticket.title,
          description: ticket.description,
          assignee: ticket.assignee,
          reporter: ticket.reporter,
          priority: ticket.priority,
          status: ticket.status,
          ticketType: ticket.ticketType,
          ticketSeverity: ticket.ticketSeverity,
          dueDate: ticket.dueDate,
          tags: ticket.tags,
        });
        setOpenFormModalVisible(true);
        setValidationForm(initial_Validation_Form);
        return;
      }

      case "CLOSE_EDIT_MODAL": {
        closeFormModal();
        return;
      }

      case "CONFIRM_EDIT_TICKET": {
        handleEditTicket();
        return;
      }

      case "REQUEST_DISCARD_MODAL": {
        setOpenDisCardModal(true);
        return;
      }

      case "CANCEL_DISCARD_MODAL": {
        setOpenDisCardModal(false);
        return;
      }

      case "CONFIRM_DISCARD_MODAL": {
        setOpenDisCardModal(false);
        closeFormModal();
        return;
      }

      case "REQUEST_DELETE_MODAL": {
        const find = tickets.find((t) => t.id === action.payload.id);
        if (!find) {
          showToasts("Ticket ID Not Found", "error");
          return;
        }
        setOpenDeleteModal(true);
        setSelectedDeletedId(find.id);
        return;
      }

      case "CANCEL_DELETE_MODAL": {
        setSelectedDeletedId(null);
        setOpenDeleteModal(false);
        return;
      }

      case "CONFIRM_DELETE": {
        handleDeleteTicket();
        return;
      }

      case "OPEN_HISTORY_DELETE_MODAL": {
        setOpenHistoryDeleteModal(true);
        return;
      }

      case "CLOSE_HISTORY_DELETE_MODAL": {
        setOpenHistoryDeleteModal(false);
        return;
      }

      case "CONFIRM_UNDO_DELETE": {
        handleUndoDelete();
        return;
      }

      case "CANCEL_UNDO_DELETE_MODAL": {
        setOpenUndoDeleteModal(false);
        setSelectedUndoDeleteId(null);
        return;
      }

      case "REQUEST_UNDO_DELETE_MODAL": {
        const findTicketDeleted = deleteHistory.find(
          (d) => d.ticket.id === action.payload.id,
        );
        if (!findTicketDeleted) {
          showToasts("Deleted Ticket Not Found", "error");
          return;
        }
        setSelectedUndoDeleteId(findTicketDeleted.ticket.id);
        setOpenUndoDeleteModal(true);
        return;
      }

      case "REQUEST_CLEAR_DELETE_HISTORY": {
        setOpenClearDeleteHistoryRequestModal(true);
        return;
      }

      case "CANCEL_CLEAR_DELETE_HISTORY": {
        setOpenClearDeleteHistoryRequestModal(false);
        return;
      }

      case "CONFIRM_DELETE_HISTORY": {
        setDeleteHistory([]);
        setOpenClearDeleteHistoryRequestModal(false);
        showToasts("Delete History removed", "error");
        return;
      }

      case "OPEN_TICKET_DETAILS": {
        const ticket = tickets.find((t) => t.id === action.payload.id);
        if (!ticket) {
          showToasts("Ticked ID Not Found", "error");
          return;
        }
        setSelectedTicketId(ticket.id);
        setOpenSelectedTicketModal(true);
        return;
      }

      case "CLOSE_TICKET_DETAILS": {
        setSelectedTicketId(null);
        setOpenSelectedTicketModal(false);
        return;
      }

      default:
        return;
    }
  };

  const addCommentToSelectedTicket = () => {
    const comment = commentInput.trim();

    if (!selectedTicketId) {
      showToasts("Ticket ID not found!", "error");
      return;
    }

    if (!comment) {
      showToasts("Input comment first to proceed.", "error");
      return;
    }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicketId
          ? {
              ...t,
              comments: [
                ...(t.comments ?? []),
                {
                  id: crypto.randomUUID(),
                  author: "CURRENT USER",
                  message: comment,
                  createdAt: Date.now(),
                },
              ],
              activity: [
                ...(t.activity ?? []),
                {
                  id: crypto.randomUUID(),
                  type: "commented",
                  message: "Comment added by CURRENT USER",
                  createdAt: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            }
          : t,
      ),
    );

    setCommentInput("");
  };

  const addSubTaskComment = () => {
    const text = subTaskInput.trim();

    if (!selectedTicketId) {
      showToasts("Ticket ID Not Found", "error");
      return;
    }

    if (!text) {
      showToasts("Please Input Subtask First", "error");
      return;
    }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicketId
          ? {
              ...t,
              subTasks: [
                ...(t.subTasks ?? []),
                {
                  id: crypto.randomUUID(),
                  text,
                  completed: false,
                },
              ],
              activity: [
                ...(t.activity ?? []),
                {
                  id: crypto.randomUUID(),
                  type: "subtask-added",
                  message: `Subtask added: ${text}`,
                  createdAt: Date.now(),
                },
              ],
              updatedAt: Date.now(),
            }
          : t,
      ),
    );

    setSubTaskInput("");
    showToasts("Subtask added", "success");
  };

  const toggleSubTaskTextInSelectedTicket = (subTaskId: string) => {
    console.log("selectedTicketId:", selectedTicketId);
    console.log("subTaskId passed:", subTaskId);

    if (!selectedTicketId) {
      showToasts("Ticket ID not Found", "error");
      return;
    }

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTicketId) return t;

        console.log("selected ticket:", t);
        console.log("subTasks:", t.subTasks);

        const targetSubTask = (t.subTasks ?? []).find(
          (s) => s.id === subTaskId,
        );
        console.log("targetSubTask:", targetSubTask);

        if (!targetSubTask) return t;

        const nextCompleted = !targetSubTask.completed;

        return {
          ...t,
          subTasks: (t.subTasks ?? []).map((s) =>
            s.id === subTaskId ? { ...s, completed: nextCompleted } : s,
          ),
          activity: [
            ...(t.activity ?? []),
            {
              id: crypto.randomUUID(),
              type: "subtask-toggled",
              message: `${nextCompleted ? "Completed" : "Reopened"} subtask: ${
                targetSubTask.text
              }`,
              createdAt: Date.now(),
            },
          ],
          updatedAt: Date.now(),
        };
      }),
    );
  };

  const deleteSubTaskInSelectedTicket = (subTaskId: string) => {
    if (!selectedTicketId) {
      showToasts("Ticket ID Not Found", "error");
      return;
    }

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTicketId) return t;

        const found = (t.subTasks ?? []).find((s) => s.id === subTaskId);
        const task = found?.text ?? "";

        return {
          ...t,
          subTasks: (t.subTasks ?? []).filter((s) => s.id !== subTaskId),
          activity: [
            ...(t.activity ?? []),
            {
              id: crypto.randomUUID(),
              type: "subtask-deleted",
              message: `SubTask Deleted: ${task}`,
              createdAt: Date.now(),
            },
          ],
          updatedAt: Date.now(),
        };
      }),
    );

    showToasts("SubTask Deleted", "success");
  };

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;

  const visibleTickets = useMemo(() => {
    return tickets.filter((t) => {
      const searchInput = filters.search.trim().toLowerCase();
      const ticketTitle = t.title.trim().toLowerCase();
      const ticketDescription = t.description.trim().toLowerCase();
      const ticketAssignee = (t.assignee ?? "").trim().toLowerCase();
      const ticketReporter = t.reporter.trim().toLowerCase();
      const ticketTags = t.tags.join(" ").trim().toLowerCase();
      const ticketCode = t.ticketCode.trim().toLowerCase();

      const filterAssignee = filters.assignee.trim().toLowerCase();
      const filterReporter = filters.reporter.trim().toLowerCase();
      const filterTag = filters.tag.trim().toLowerCase();

      if (
        searchInput &&
        !(
          ticketTitle.includes(searchInput) ||
          ticketDescription.includes(searchInput) ||
          ticketAssignee.includes(searchInput) ||
          ticketReporter.includes(searchInput) ||
          ticketTags.includes(searchInput) ||
          ticketCode.includes(searchInput)
        )
      ) {
        return false;
      }

      if (filters.priority !== "all" && t.priority !== filters.priority)
        return false;
      if (filters.status !== "all" && t.status !== filters.status) return false;
      if (
        filters.ticketSeverity !== "all" &&
        t.ticketSeverity !== filters.ticketSeverity
      )
        return false;
      if (filters.ticketType !== "all" && t.ticketType !== filters.ticketType)
        return false;
      if (filterAssignee && !ticketAssignee.includes(filterAssignee))
        return false;
      if (filterReporter && !ticketReporter.includes(filterReporter))
        return false;
      if (
        filterTag &&
        !t.tags.some((t) => t.trim().toLowerCase().includes(filterTag))
      )
        return false;

      const isClosedLike = t.status === "resolved" || t.status === "closed";
      const hasDueDate = !!t.dueDate;
      const dueTime = t.dueDate ? new Date(t.dueDate).getTime() : null;
      const threeDaysFromNow = now + 3 * 24 * 60 * 60 * 1000;

      if (filters.overdueOnly) {
        if (!hasDueDate || dueTime === null || dueTime >= now || isClosedLike) {
          return false;
        }
      }

      if (filters.dueSoonOnly) {
        if (
          !hasDueDate ||
          dueTime === null ||
          dueTime < now ||
          dueTime > threeDaysFromNow ||
          isClosedLike
        ) {
          return false;
        }
      }

      return true;
    });
  }, [tickets, filters, now]);

  const sortedTickets = useMemo(() => {
    const sorted = [...visibleTickets];

    sorted.sort((a, b) => {
      if (sortedBy === "createdAt-asc") return a.createdAt - b.createdAt;
      if (sortedBy === "createdAt-desc") return b.createdAt - a.createdAt;
      if (sortedBy === "updatedAt-asc")
        return (a.updatedAt ?? 0) - (b.updatedAt ?? 0);
      if (sortedBy === "updatedAt-desc")
        return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
      if (sortedBy === "resolvedAt-asc")
        return (a.resolvedAt ?? 0) - (b.resolvedAt ?? 0);
      if (sortedBy === "resolvedAt-desc")
        return (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0);
      return 0;
    });

    return sorted;
  }, [visibleTickets, sortedBy]);

  const resetFilters = () => {
    setFilters(initial_Filter);
    setSortedBy(initial_Sort);
  };

  const searchOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target.value;
    setFilters((prev) => ({ ...prev, search: target }));
  };

  const priorityOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const target = e.target.value as Filter["priority"];
    setFilters((prev) => ({ ...prev, priority: target }));
  };

  const statusOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const target = e.target.value as Filter["status"];
    setFilters((prev) => ({ ...prev, status: target }));
  };

  const severityOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const target = e.target.value as Filter["ticketSeverity"];
    setFilters((prev) => ({ ...prev, ticketSeverity: target }));
  };

  const ticketTypeOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const target = e.target.value as Filter["ticketType"];
    setFilters((prev) => ({ ...prev, ticketType: target }));
  };

  const assigneeOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target.value;
    setFilters((prev) => ({ ...prev, assignee: target as Filter["assignee"] }));
  };

  const reporterOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target.value;
    setFilters((prev) => ({ ...prev, reporter: target as Filter["reporter"] }));
  };

  const tagOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target.value;
    setFilters((prev) => ({ ...prev, tag: target as Filter["tag"] }));
  };

  const overdueOnlyOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({
      ...prev,
      overdueOnly: e.target.checked,
    }));
  };

  const dueSoonOnlyOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({
      ...prev,
      dueSoonOnly: e.target.checked,
    }));
  };

  const sortedOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortedBy(e.target.value as Sort);
  };

  const formOnChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setTicketForms((prev) => ({
      ...prev,
      [name]:
        name === "tags" ? value.split(",").map((tag) => tag.trim()) : value,
    }));
  };

  const ticketStatusCounts = useMemo(() => {
    return {
      openTicket: sortedTickets.filter((t) => t.status === "open").length,
      inProgressTicket: sortedTickets.filter((t) => t.status === "in-progress")
        .length,
      resolvedTicket: sortedTickets.filter((t) => t.status === "resolved")
        .length,
      closedTicket: sortedTickets.filter((t) => t.status === "closed").length,
    };
  }, [sortedTickets]);

  const ticketPriorityCounts = useMemo(() => {
    return {
      lowPrioTickets: sortedTickets.filter((t) => t.priority === "low").length,
      mediumPrioTickets: sortedTickets.filter((t) => t.priority === "medium")
        .length,
      highPrioTickets: sortedTickets.filter((t) => t.priority === "high")
        .length,
      urgentPrioTickets: sortedTickets.filter((t) => t.priority === "urgent")
        .length,
    };
  }, [sortedTickets]);

  const ticketSeverityCounts = useMemo(() => {
    return {
      minorSevereTickets: sortedTickets.filter(
        (t) => t.ticketSeverity === "minor",
      ).length,
      majorSevereTicketsCounts: sortedTickets.filter(
        (t) => t.ticketSeverity === "major",
      ).length,
      criticalSevereCounts: sortedTickets.filter(
        (t) => t.ticketSeverity === "critical",
      ).length,
    };
  }, [sortedTickets]);

  const urgentTask = useMemo(() => {
    return sortedTickets
      .filter(
        (t) =>
          t.priority === "urgent" &&
          t.ticketSeverity === "critical" &&
          t.status === "open",
      )
      .map((t) => ({
        id: t.id,
        title: t.title,
        createdAt: t.createdAt,
      }));
  }, [sortedTickets]);

  const overdueTickets = useMemo(() => {
    return sortedTickets.filter((t) => {
      if (!t.dueDate) return false;
      return (
        new Date(t.dueDate).getTime() < now &&
        t.status !== "resolved" &&
        t.status !== "closed"
      );
    }).length;
  }, [sortedTickets, now]);

  const lengthData = useMemo(() => {
    return {
      filterTotalLength: sortedTickets.length,
      ticketTotalLength: tickets.length,
    };
  }, [sortedTickets, tickets]);

  const otherOverview = useMemo(() => {
    return {
      activeTickets: sortedTickets.filter(
        (t) => t.status === "in-progress" || t.status === "open",
      ).length,
      completedTasks: sortedTickets.filter(
        (t) => t.status === "closed" || t.status === "resolved",
      ).length,
      noDueDate: sortedTickets.filter((t) => !t.dueDate).length,
    };
  }, [sortedTickets]);

  const dueSoonTicket = useMemo(() => {
    const threeDaysFromNow = now + 3 * 24 * 60 * 60 * 1000;
    return sortedTickets.filter((t) => {
      if (!t.dueDate) return false;
      const dueTime = new Date(t.dueDate).getTime();
      return (
        dueTime >= now &&
        dueTime <= threeDaysFromNow &&
        t.status !== "resolved" &&
        t.status !== "closed"
      );
    }).length;
  }, [sortedTickets, now]);

  const resolvedRate = useMemo(() => {
    if (sortedTickets.length === 0) return 0;
    const completed = sortedTickets.filter(
      (t) => t.status === "closed" || t.status === "resolved",
    ).length;
    return Math.round((completed / sortedTickets.length) * 100);
  }, [sortedTickets]);

  const commentInputOnKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      addCommentToSelectedTicket();
    }
  };

  const submitTicketForm = (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    ticketAction({
      type: editingId ? "CONFIRM_EDIT_TICKET" : "CONFIRM_ADD_TICKET",
    });
  };

  const ticketFormOnKeyDown = (
    e: React.KeyboardEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      ticketAction({
        type: editingId ? "CONFIRM_EDIT_TICKET" : "CONFIRM_ADD_TICKET",
      });
    }
  };

  return (
    <>
      <div className="app-wrapper">
        <div className="toast-container">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast toast-${toast.type}`}>
              {toast.message}
            </div>
          ))}
        </div>

        <header className="app-header">
          <div className="header-inner">
            <div className="header-brand">
              <span className="brand-icon">⬡</span>
              <div>
                <h1 className="top-title">Ticketing System</h1>
                <p className="top-title-sub">
                  Manage tickets · Filter results · Monitor{" "}
                  <span className="accent-text">urgent</span> &{" "}
                  <span className="accent-text">overdue</span> work
                </p>
              </div>
            </div>

            <div className="header-actions">
              <button
                className="btn-secondary"
                type="button"
                onClick={() =>
                  ticketAction({ type: "OPEN_HISTORY_DELETE_MODAL" })
                }
              >
                <span className="btn-icon">🗂</span>
                Deleted History{" "}
                <span className="badge">{deleteHistory.length}</span>
              </button>

              <button
                className="btn-primary"
                type="button"
                onClick={() => ticketAction({ type: "OPEN_ADD_MODAL" })}
              >
                <span className="btn-icon">+</span>
                Create Ticket
              </button>
            </div>
          </div>
        </header>

        <main className="app-main">
          <section className="stat-strip">
            <div className="stat-chip stat-open">
              <span className="stat-value">
                {ticketStatusCounts.openTicket}
              </span>
              <span className="stat-label">Open</span>
            </div>
            <div className="stat-chip stat-progress">
              <span className="stat-value">
                {ticketStatusCounts.inProgressTicket}
              </span>
              <span className="stat-label">In Progress</span>
            </div>
            <div className="stat-chip stat-resolved">
              <span className="stat-value">
                {ticketStatusCounts.resolvedTicket}
              </span>
              <span className="stat-label">Resolved</span>
            </div>
            <div className="stat-chip stat-closed">
              <span className="stat-value">
                {ticketStatusCounts.closedTicket}
              </span>
              <span className="stat-label">Closed</span>
            </div>
            <div className="stat-chip stat-overdue">
              <span className="stat-value">{overdueTickets}</span>
              <span className="stat-label">Overdue</span>
            </div>
            <div className="stat-chip stat-rate">
              <span className="stat-value">{resolvedRate ?? 0}%</span>
              <span className="stat-label">Resolved Rate</span>
            </div>
          </section>

          <section className="workspace">
            <aside className="filter-panel">
              <div className="panel-header">
                <span className="panel-icon">⚙</span>
                <h2 className="panel-title">Filter & Sort</h2>
              </div>

              <div className="filter-group">
                <label className="filter-label">Search</label>
                <div className="search-wrapper">
                  <span className="search-icon">🔍</span>
                  <input
                    className="filter-input"
                    ref={searchInputRef}
                    value={filters.search}
                    placeholder="Title, assignee, tags, code…"
                    onChange={searchOnChange}
                  />
                </div>
              </div>

              <div className="filter-group">
                <label className="filter-label">Assignee</label>
                <input
                  className="filter-input"
                  value={filters.assignee}
                  onChange={assigneeOnChange}
                  placeholder="Filter by assignee"
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">Reporter</label>
                <input
                  className="filter-input"
                  value={filters.reporter}
                  onChange={reporterOnChange}
                  placeholder="Filter by reporter"
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">Priority</label>
                <select
                  className="filter-select"
                  value={filters.priority}
                  onChange={priorityOnChange}
                >
                  <option value="all">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Status</label>
                <select
                  className="filter-select"
                  value={filters.status}
                  onChange={statusOnChange}
                >
                  <option value="all">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Severity</label>
                <select
                  className="filter-select"
                  value={filters.ticketSeverity}
                  onChange={severityOnChange}
                >
                  <option value="all">All Severities</option>
                  <option value="minor">Minor</option>
                  <option value="major">Major</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Ticket Type</label>
                <select
                  className="filter-select"
                  value={filters.ticketType}
                  onChange={ticketTypeOnChange}
                >
                  <option value="all">All Types</option>
                  <option value="bug">Bug</option>
                  <option value="feature">Feature</option>
                  <option value="task">Task</option>
                  <option value="improvement">Improvement</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Tag</label>
                <input
                  className="filter-input"
                  value={filters.tag}
                  onChange={tagOnChange}
                  placeholder="Filter by tag"
                />
              </div>

              <div className="filter-group">
                <label className="filter-label checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.overdueOnly}
                    onChange={overdueOnlyOnChange}
                  />
                  Overdue only
                </label>
              </div>

              <div className="filter-group">
                <label className="filter-label checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.dueSoonOnly}
                    onChange={dueSoonOnlyOnChange}
                  />
                  Due soon only
                </label>
              </div>

              <div className="filter-group">
                <label className="filter-label">Sort By</label>
                <select
                  className="filter-select"
                  value={sortedBy}
                  onChange={sortedOnChange}
                >
                  <option value="createdAt-asc">Created ↑ Oldest First</option>
                  <option value="createdAt-desc">Created ↓ Newest First</option>
                  <option value="updatedAt-asc">Updated ↑ Oldest First</option>
                  <option value="updatedAt-desc">Updated ↓ Newest First</option>
                  <option value="resolvedAt-asc">
                    Resolved ↑ Oldest First
                  </option>
                  <option value="resolvedAt-desc">
                    Resolved ↓ Newest First
                  </option>
                </select>
              </div>

              <button
                className="btn-reset"
                onClick={resetFilters}
                type="button"
              >
                ↺ Reset Filters
              </button>

              <div className="filter-summary">
                {sortedTickets.length > 0 ? (
                  <span>
                    Showing <strong>{lengthData.filterTotalLength}</strong> of{" "}
                    <strong>{lengthData.ticketTotalLength}</strong> tickets
                  </span>
                ) : (
                  <span className="no-results">No matching tickets</span>
                )}
              </div>
            </aside>

            <section className="dashboard-panel">
              <div className="panel-header">
                <span className="panel-icon">◈</span>
                <h2 className="panel-title">Dashboard Overview</h2>
              </div>

              <div className="dashboard-grid">
                <div className="dash-card dash-card--rate">
                  <div className="dash-card-label">Resolution Rate</div>
                  <div className="rate-ring-wrapper">
                    <svg className="rate-ring" viewBox="0 0 64 64">
                      <circle cx="32" cy="32" r="26" className="ring-bg" />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        className="ring-fill"
                        strokeDasharray={`${
                          ((resolvedRate ?? 0) / 100) * 163.4
                        } 163.4`}
                        strokeDashoffset="40.85"
                      />
                    </svg>
                    <span className="rate-number">{resolvedRate ?? 0}%</span>
                  </div>
                </div>

                <div className="dash-card">
                  <div className="dash-card-label">Work Summary</div>
                  <div className="dash-row">
                    <span className="dash-dot dot-active" />
                    <span className="dash-key">Active</span>
                    <span className="dash-val">
                      {otherOverview.activeTickets}
                    </span>
                  </div>
                  <div className="dash-row">
                    <span className="dash-dot dot-done" />
                    <span className="dash-key">Completed</span>
                    <span className="dash-val">
                      {otherOverview.completedTasks}
                    </span>
                  </div>
                  <div className="dash-row">
                    <span className="dash-dot dot-soon" />
                    <span className="dash-key">Due Soon</span>
                    <span className="dash-val">{dueSoonTicket}</span>
                  </div>
                  <div className="dash-row">
                    <span className="dash-dot dot-nodate" />
                    <span className="dash-key">No Due Date</span>
                    <span className="dash-val">{otherOverview.noDueDate}</span>
                  </div>
                </div>

                <div className="dash-card">
                  <div className="dash-card-label">Priority</div>
                  <div className="prio-bars">
                    {[
                      {
                        label: "Urgent",
                        val: ticketPriorityCounts.urgentPrioTickets,
                        cls: "bar-urgent",
                      },
                      {
                        label: "High",
                        val: ticketPriorityCounts.highPrioTickets,
                        cls: "bar-high",
                      },
                      {
                        label: "Medium",
                        val: ticketPriorityCounts.mediumPrioTickets,
                        cls: "bar-medium",
                      },
                      {
                        label: "Low",
                        val: ticketPriorityCounts.lowPrioTickets,
                        cls: "bar-low",
                      },
                    ].map(({ label, val, cls }) => (
                      <div key={label} className="prio-row">
                        <span className="prio-label">{label}</span>
                        <div className="prio-bar-track">
                          <div
                            className={`prio-bar-fill ${cls}`}
                            style={{
                              width: `${
                                lengthData.ticketTotalLength > 0
                                  ? (val / lengthData.ticketTotalLength) * 100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                        <span className="prio-count">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="dash-card">
                  <div className="dash-card-label">Severity</div>
                  <div className="severity-pills">
                    <div className="sev-pill sev-minor">
                      <span className="sev-count">
                        {ticketSeverityCounts.minorSevereTickets}
                      </span>
                      <span className="sev-name">Minor</span>
                    </div>
                    <div className="sev-pill sev-major">
                      <span className="sev-count">
                        {ticketSeverityCounts.majorSevereTicketsCounts}
                      </span>
                      <span className="sev-name">Major</span>
                    </div>
                    <div className="sev-pill sev-critical">
                      <span className="sev-count">
                        {ticketSeverityCounts.criticalSevereCounts}
                      </span>
                      <span className="sev-name">Critical</span>
                    </div>
                  </div>
                </div>

                <div className="dash-card dash-card--wide dash-card--urgent">
                  <div className="dash-card-label">
                    <span className="urgent-pulse" /> Urgent Action Needed
                  </div>
                  {urgentTask.length > 0 ? (
                    <ul className="urgent-list">
                      {urgentTask.map((u) => (
                        <li key={u.id} className="urgent-item">
                          <span className="urgent-chevron">▸</span>
                          <strong className="urgent-title">{u.title}</strong>
                          <span className="urgent-date">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-urgent">
                      ✓ No critical open tickets requiring urgent action
                    </p>
                  )}
                </div>
              </div>
            </section>
          </section>

          <section className="ticket-list-section">
            <div className="section-header">
              <h2 className="section-title">
                Tickets{" "}
                <span className="section-count">
                  {lengthData.filterTotalLength}
                </span>
              </h2>
            </div>

            {sortedTickets.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">◻</span>
                <p>No tickets match your filters.</p>
                <button
                  className="btn-reset"
                  type="button"
                  onClick={resetFilters}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="ticket-grid">
                {sortedTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className={`ticket-card priority-${ticket.priority}`}
                  >
                    <div className="ticket-card-top">
                      <span className="ticket-code">{ticket.ticketCode}</span>
                      <div className="ticket-badges">
                        <span
                          className={`badge-status status-${ticket.status}`}
                        >
                          {ticket.status}
                        </span>
                        <span
                          className={`badge-sev sev-${ticket.ticketSeverity}`}
                        >
                          {ticket.ticketSeverity}
                        </span>
                      </div>
                    </div>

                    <h3 className="ticket-title">{ticket.title}</h3>

                    {ticket.description && (
                      <p className="ticket-desc">{ticket.description}</p>
                    )}

                    <div className="ticket-meta">
                      <span className="meta-item">
                        👤 {ticket.assignee || "—"}
                      </span>
                      <span className="meta-item">📋 {ticket.reporter}</span>
                      {ticket.dueDate && (
                        <span
                          className={`meta-item ${
                            new Date(ticket.dueDate).getTime() < now &&
                            ticket.status !== "resolved" &&
                            ticket.status !== "closed"
                              ? "overdue-flag"
                              : ""
                          }`}
                        >
                          📅 {new Date(ticket.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    {ticket.tags.length > 0 && (
                      <div className="ticket-tags">
                        {ticket.tags.filter(Boolean).map((tag, i) => (
                          <span key={i} className="tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="ticket-card-actions">
                      <button
                        className="btn-card-action btn-view"
                        type="button"
                        onClick={() =>
                          ticketAction({
                            type: "OPEN_TICKET_DETAILS",
                            payload: { id: ticket.id },
                          })
                        }
                      >
                        Click Details
                      </button>
                      <button
                        className="btn-card-action btn-edit"
                        type="button"
                        onClick={() =>
                          ticketAction({
                            type: "OPEN_EDIT_MODAL",
                            payload: { id: ticket.id },
                          })
                        }
                      >
                        Edit
                      </button>
                      <button
                        className="btn-card-action btn-delete"
                        type="button"
                        onClick={() =>
                          ticketAction({
                            type: "REQUEST_DELETE_MODAL",
                            payload: { id: ticket.id },
                          })
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        {openFormModalVisible && (
          <div className="modal-backdrop">
            <form className="modal" onSubmit={submitTicketForm}>
              <span>Press ESC to {editingId ? "Discard" : "Cancel"}</span>

              <div className="modal-header">
                <h2 className="modal-title">
                  {editingId ? "Edit Ticket" : "Create Ticket"}
                </h2>
                <button
                  className="modal-close"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "REQUEST_DISCARD_MODAL" })
                  }
                >
                  ✕
                </button>
              </div>

              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input
                    className={`form-input ${
                      validationForm.title ? "input-error" : ""
                    }`}
                    name="title"
                    value={ticketForms.title}
                    onChange={formOnChange}
                    onKeyDown={ticketFormOnKeyDown}
                    placeholder="Ticket title"
                  />
                  {validationForm.title && (
                    <span className="error-msg">{validationForm.title}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input form-textarea"
                    name="description"
                    value={ticketForms.description}
                    onChange={formOnChange}
                    onKeyDown={ticketFormOnKeyDown}
                    placeholder="Describe the issue…"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Assignee *</label>
                    <input
                      className={`form-input ${
                        validationForm.assignee ? "input-error" : ""
                      }`}
                      name="assignee"
                      value={ticketForms.assignee}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                      placeholder="Assigned to"
                    />
                    {validationForm.assignee && (
                      <span className="error-msg">
                        {validationForm.assignee}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Reporter *</label>
                    <input
                      className={`form-input ${
                        validationForm.reporter ? "input-error" : ""
                      }`}
                      name="reporter"
                      value={ticketForms.reporter}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                      placeholder="Reported by"
                    />
                    {validationForm.reporter && (
                      <span className="error-msg">
                        {validationForm.reporter}
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select
                      className="form-input"
                      name="priority"
                      value={ticketForms.priority}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-input"
                      name="status"
                      value={ticketForms.status}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select
                      className="form-input"
                      name="ticketType"
                      value={ticketForms.ticketType}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                    >
                      <option value="bug">Bug</option>
                      <option value="feature">Feature</option>
                      <option value="task">Task</option>
                      <option value="improvement">Improvement</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Severity</label>
                    <select
                      className="form-input"
                      name="ticketSeverity"
                      value={ticketForms.ticketSeverity}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                    >
                      <option value="minor">Minor</option>
                      <option value="major">Major</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input
                      className="form-input"
                      type="date"
                      name="dueDate"
                      value={ticketForms.dueDate ?? ""}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tags (comma-separated)</label>
                    <input
                      className="form-input"
                      name="tags"
                      value={ticketForms.tags.join(", ")}
                      onChange={formOnChange}
                      onKeyDown={ticketFormOnKeyDown}
                      placeholder="e.g. frontend, auth, urgent"
                    />
                  </div>
                </div>

                <p className="shortcut-hint">
                  Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to{" "}
                  {editingId ? "save changes" : "create ticket"}
                </p>
              </div>

              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "REQUEST_DISCARD_MODAL" })
                  }
                >
                  {editingId ? "Discard" : "Cancel"}
                </button>
                <button className="btn-primary" type="submit">
                  {editingId ? "Save Changes" : "Create Ticket"}
                </button>
              </div>
            </form>
          </div>
        )}

        {openDiscardModal && (
          <div className="modal-backdrop">
            <div className="modal modal--sm">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingId ? "Discard Changes?" : "Cancel Ticket Creation?"}
                </h2>
              </div>
              <div className="modal-body">
                <p className="modal-text">
                  {editingId
                    ? "Any unsaved changes will be permanently lost."
                    : "The new ticket you started will not be saved."}
                </p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() => ticketAction({ type: "CANCEL_DISCARD_MODAL" })}
                >
                  {editingId ? "Continue Editing" : "Continue Creating"}
                </button>
                <button
                  className="btn-danger"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "CONFIRM_DISCARD_MODAL" })
                  }
                >
                  {editingId ? "Discard Changes" : "Confirm Exit"}
                </button>
              </div>
            </div>
          </div>
        )}

        {openDeleteModal && (
          <div className="modal-backdrop">
            <div className="modal modal--sm">
              <div className="modal-header">
                <h2 className="modal-title">Delete Ticket?</h2>
              </div>
              <div className="modal-body">
                <p className="modal-text">
                  This ticket will be moved to deleted history. You can undo
                  this action later.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() => ticketAction({ type: "CANCEL_DELETE_MODAL" })}
                >
                  Cancel
                </button>
                <button
                  className="btn-danger"
                  type="button"
                  onClick={() => ticketAction({ type: "CONFIRM_DELETE" })}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {openHistoryDeleteModal && (
          <div className="modal-backdrop">
            <div className="modal modal--lg">
              <div className="modal-header">
                <h2 className="modal-title">Deleted Ticket History</h2>
                <button
                  className="modal-close"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "CLOSE_HISTORY_DELETE_MODAL" })
                  }
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                {deleteHistory.length === 0 ? (
                  <p className="modal-text">No deleted tickets.</p>
                ) : (
                  <ul className="history-list">
                    {deleteHistory.map((d) => (
                      <li key={d.ticket.id} className="history-item">
                        <div className="history-info">
                          <span className="history-code">
                            {d.ticket.ticketCode}
                          </span>
                          <strong className="history-title">
                            {d.ticket.title}
                          </strong>
                          <span className="history-date">
                            Deleted: {new Date(d.deletedAt).toLocaleString()}
                          </span>
                        </div>
                        <button
                          className="btn-card-action btn-edit"
                          type="button"
                          onClick={() =>
                            ticketAction({
                              type: "REQUEST_UNDO_DELETE_MODAL",
                              payload: { id: d.ticket.id },
                            })
                          }
                        >
                          ↩ Restore
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="modal-footer">
                {deleteHistory.length > 0 && (
                  <button
                    className="btn-danger"
                    type="button"
                    onClick={() =>
                      ticketAction({ type: "REQUEST_CLEAR_DELETE_HISTORY" })
                    }
                  >
                    Clear All History
                  </button>
                )}
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "CLOSE_HISTORY_DELETE_MODAL" })
                  }
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {openUndoDeleteModal && (
          <div className="modal-backdrop">
            <div className="modal modal--sm">
              <div className="modal-header">
                <h2 className="modal-title">Restore Ticket?</h2>
              </div>
              <div className="modal-body">
                <p className="modal-text">
                  This ticket will be restored to your active ticket list.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "CANCEL_UNDO_DELETE_MODAL" })
                  }
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  type="button"
                  onClick={() => ticketAction({ type: "CONFIRM_UNDO_DELETE" })}
                >
                  Restore
                </button>
              </div>
            </div>
          </div>
        )}

        {openClearDeleteHistoryRequestModal && (
          <div className="modal-backdrop">
            <div className="modal modal--sm">
              <div className="modal-header">
                <h2 className="modal-title">Clear All History?</h2>
              </div>
              <div className="modal-body">
                <p className="modal-text">
                  This action is permanent. All deleted ticket records will be
                  removed.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "CANCEL_CLEAR_DELETE_HISTORY" })
                  }
                >
                  Cancel
                </button>
                <button
                  className="btn-danger"
                  type="button"
                  onClick={() =>
                    ticketAction({ type: "CONFIRM_DELETE_HISTORY" })
                  }
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        )}

        {openSelectedTicketModal && selectedTicket && (
          <div className="modal-backdrop-selected">
            <div className="modal-card modal--lg">
              <div className="modal-header-card">
                <div>
                  <span className="ticket-code">
                    ID: {selectedTicket.ticketCode}
                  </span>
                  <h2 className="modal-title">
                    Ticket: {selectedTicket.title}
                  </h2>
                </div>
                <button
                  className="modal-close-card"
                  type="button"
                  onClick={() => ticketAction({ type: "CLOSE_TICKET_DETAILS" })}
                >
                  ✕
                </button>
              </div>

              <div className="modal-body-card">
                <div className="detail-badges">
                  <span
                    className={`badge-status status-${selectedTicket.status}`}
                  >
                    {selectedTicket.status}
                  </span>
                  <span
                    className={`badge-sev sev-${selectedTicket.ticketSeverity}`}
                  >
                    {selectedTicket.ticketSeverity}
                  </span>
                  <span
                    className={`badge-prio prio-${selectedTicket.priority}`}
                  >
                    {selectedTicket.priority}
                  </span>
                </div>

                {selectedTicket.description && (
                  <>
                    <p className="detail-title">Ticket Description:</p>
                    <p className="detail-desc">{selectedTicket.description}</p>
                  </>
                )}

                <div className="detail-grid">
                  <div className="detail-row">
                    <span className="detail-key">Assignee</span>
                    <span className="detail-val">
                      {selectedTicket.assignee || "—"}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-key">Reporter</span>
                    <span className="detail-val">
                      {selectedTicket.reporter}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-key">Type</span>
                    <span className="detail-val">
                      {selectedTicket.ticketType}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-key">Created</span>
                    <span className="detail-val">
                      {new Date(selectedTicket.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {selectedTicket.updatedAt && (
                    <div className="detail-row">
                      <span className="detail-key">Updated</span>
                      <span className="detail-val">
                        {new Date(selectedTicket.updatedAt).toLocaleString()}
                      </span>
                    </div>
                  )}

                  {selectedTicket.resolvedAt && (
                    <div className="detail-row">
                      <span className="detail-key">Resolved</span>
                      <span className="detail-val">
                        {new Date(selectedTicket.resolvedAt).toLocaleString()}
                      </span>
                    </div>
                  )}

                  {selectedTicket.dueDate && (
                    <div className="detail-row">
                      <span className="detail-key">Due Date</span>
                      <span className="detail-val">
                        {new Date(selectedTicket.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {selectedTicket.tags.filter(Boolean).length > 0 && (
                  <div className="detail-tags">
                    {selectedTicket.tags.filter(Boolean).map((tag, i) => (
                      <span key={i} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <section className="ticket-panel">
                <div className="add-subtask-section">
                  <h3 className="sub-task-title">Subtasks / CheckLists</h3>
                  <form className="subtask-form">
                    <input
                      className="subtask-input"
                      value={subTaskInput}
                      placeholder="Add a new subtask..."
                      onChange={(e) => setSubTaskInput(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-submit-subtask"
                      onClick={addSubTaskComment}
                    >
                      Add SubTask
                    </button>
                  </form>
                </div>

                <div className="subtasks-section">
                  <div className="subtasks-header">
                    <h3 className="subtasks-title">Subtasks</h3>
                    <div className="subtask-progress-length">
                      <span>
                        Completed:{" "}
                        {
                          (selectedTicket.subTasks ?? []).filter(
                            (s) => s.completed,
                          ).length
                        }{" "}
                        / {(selectedTicket.subTasks ?? []).length}
                      </span>
                    </div>
                  </div>

                  {(selectedTicket.subTasks ?? []).length > 0 ? (
                    <div className="subtask-card-container">
                      {(selectedTicket.subTasks ?? []).map((s) => (
                        <div key={s.id} className="subtask-card">
                          <label className="subtask-label">
                            <input
                              className="subtask-check"
                              type="checkbox"
                              checked={s.completed}
                              onChange={() =>
                                toggleSubTaskTextInSelectedTicket(s.id)
                              }
                            />
                            <div className="subtask-content">
                              <span className="subtask-text">{s.text}</span>
                              <span
                                className={`subtask-status ${
                                  s.completed ? "completed" : "pending"
                                }`}
                              >
                                {s.completed ? "Completed" : "Not Completed"}
                              </span>
                            </div>
                          </label>
                          <button
                            type="button"
                            className="btn-delete-subtask"
                            onClick={() => deleteSubTaskInSelectedTicket(s.id)}
                          >
                            Delete SubTask
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="no-subtask-yet">No Subtasks Yet</span>
                  )}
                </div>
              </section>

              <div className="activity-details-section">
                <h3 className="activity-details-title">Activity History</h3>
                {(selectedTicket.activity ?? []).length > 0 ? (
                  <div className="activity-card-container">
                    {selectedTicket.activity?.map((a) => (
                      <div key={a.id} className="activity-card">
                        <span>{a.type}</span>
                        <span>
                          Created Date: {new Date(a.createdAt).toLocaleString()}
                        </span>
                        <span className="activity-message">{a.message}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="no-activity-yet">No Activity Yet</span>
                )}
              </div>

              <div className="details-comment-section">
                <form className="comment-form">
                  <label className="comment-label">Write a comment</label>
                  <textarea
                    className="textarea"
                    value={commentInput}
                    placeholder="comment about this ticket..."
                    onKeyDown={commentInputOnKeyDown}
                    onChange={(e) => setCommentInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-submit-comment"
                    onClick={addCommentToSelectedTicket}
                  >
                    Add Comment
                  </button>
                </form>

                {(selectedTicket.comments ?? []).length > 0 ? (
                  <section className="comment-container">
                    <h3 className="details-comment-title">Comments</h3>
                    {selectedTicket.comments?.map((c) => (
                      <div key={c.id} className="comment-card">
                        <strong>Name: {c.author}</strong>
                        <span>
                          Date Commented:{" "}
                          {new Date(c.createdAt).toLocaleString()}
                        </span>
                        <span>{c.message}</span>
                      </div>
                    ))}
                  </section>
                ) : (
                  <span className="no-comment-yet">No Comments Yet</span>
                )}

                <div className="modal-footer">
                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={() =>
                      ticketAction({ type: "CLOSE_TICKET_DETAILS" })
                    }
                  >
                    Close
                  </button>
                  <button
                    className="btn-primary"
                    type="button"
                    onClick={() => {
                      ticketAction({ type: "CLOSE_TICKET_DETAILS" });
                      ticketAction({
                        type: "OPEN_EDIT_MODAL",
                        payload: { id: selectedTicket.id },
                      });
                    }}
                  >
                    Edit Ticket
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
