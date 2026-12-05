
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  UserRound,
  AlertCircle,
  CircleDot,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import type { Ticket, TicketStatus } from "../api/tickets";
import {
  getTicket,
  getComments,
  getTicketHistory,
  addComment,
  addInternalNote,
  updateTicketStatus,
  assignTicket,
  getAgents,
  getAIAnalysis,
  retryAIAnalysis,
  reviewAIAnalysis,
  type TicketComment,
  type TicketHistory,
  type Agent,
  type AIAnalysis,
} from "../api/ticketDetails";

const statuses: TicketStatus[] = [
  "open",
  "in_progress",
  "waiting_for_customer",
  "resolved",
  "closed",
];

const statusLabel: Record<string, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting_for_customer: "Waiting for customer",
  resolved: "Resolved",
  closed: "Closed",
};

const priorityStyle: Record<string, string> = {
  low: "text-slate-400 bg-slate-400/10 border-slate-400/20",
  medium: "text-cyan-300 bg-cyan-300/10 border-cyan-300/20",
  high: "text-amber-300 bg-amber-300/10 border-amber-300/20",
  critical: "text-rose-300 bg-rose-300/10 border-rose-300/20",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function titleCase(value: string | null | undefined) {
  if (!value) return "Not available";
  return value.replaceAll("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-cyan-400/10 text-cyan-300 border-cyan-400/20",
    in_progress: "bg-blue-400/10 text-blue-300 border-blue-400/20",
    waiting_for_customer:
      "bg-amber-400/10 text-amber-300 border-amber-400/20",
    resolved: "bg-lime-400/10 text-lime-300 border-lime-400/20",
    closed: "bg-slate-400/10 text-slate-400 border-slate-400/20",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.open
      }`}
    >
      {statusLabel[status] || titleCase(status)}
    </span>
  );
}

function Panel({
  title,
  icon,
  children,
  action,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161d]">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="text-lime-300">{icon}</span>
          <h2 className="display-font text-sm font-semibold text-white">
            {title}
          </h2>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function TicketDetails() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const orgId = localStorage.getItem("supportflow_org_id") || "";

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [membershipRole, setMembershipRole] = useState<
    "admin" | "agent" | "customer" | null
  >(null);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [internalMessage, setInternalMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [draftReply, setDraftReply] = useState("");
  const [activeTab, setActiveTab] = useState<"conversation" | "history">(
    "conversation"
  );

  const isStaff =
    membershipRole === "admin" || membershipRole === "agent";
  const isAdmin = membershipRole === "admin";

  const loadPage = useCallback(async () => {
    if (!orgId || !ticketId) {
      toast.error("Workspace or ticket ID is missing");
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const membershipResponse = await import("../api/axios").then(
        ({ default: api }) =>
          api.get(`/organizations/${orgId}/membership/me`)
      );

      const role = membershipResponse.data.role as
        | "admin"
        | "agent"
        | "customer";
      setMembershipRole(role);

      const [ticketResult, commentsResult] = await Promise.all([
        getTicket(orgId, ticketId),
        getComments(orgId, ticketId),
      ]);

      setTicket(ticketResult);
      setComments(commentsResult);

      if (role === "admin" || role === "agent") {
        const [historyResult, analysisResult] = await Promise.allSettled([
          getTicketHistory(orgId, ticketId),
          getAIAnalysis(orgId, ticketId),
        ]);

        if (historyResult.status === "fulfilled") {
          setHistory(historyResult.value);
        } else {
          setHistory([]);
        }

        if (analysisResult.status === "fulfilled") {
          setAnalysis(analysisResult.value);
          setDraftReply(analysisResult.value.draft_reply || "");
        } else {
          setAnalysis(null);
          setDraftReply("");
        }
      }

      if (role === "admin") {
        try {
          setAgents(await getAgents(orgId));
        } catch {
          setAgents([]);
        }
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not load this ticket"
      );
    } finally {
      setLoading(false);
    }
  }, [orgId, ticketId]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  async function handleStatusChange(status: TicketStatus) {
    if (!ticket || !ticketId) return;

    setChangingStatus(true);
    try {
      const updated = await updateTicketStatus(orgId, ticketId, status);
      setTicket(updated);
      toast.success("Ticket status updated");

      if (isStaff) {
        const updatedHistory = await getTicketHistory(orgId, ticketId);
        setHistory(updatedHistory);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not update ticket status"
      );
    } finally {
      setChangingStatus(false);
    }
  }

  async function handleAssignment(agentId: string) {
    if (!ticketId || !agentId) return;

    setAssigning(true);
    try {
      const updated = await assignTicket(orgId, ticketId, agentId);
      setTicket(updated);
      toast.success("Ticket assigned successfully");
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not assign ticket"
      );
    } finally {
      setAssigning(false);
    }
  }

  async function handleSendComment(internal = false) {
    const content = internal ? internalMessage.trim() : message.trim();
    if (!content || !ticketId) return;

    setSending(true);
    try {
      if (internal) {
        await addInternalNote(orgId, ticketId, content);
        setInternalMessage("");
        toast.success("Internal note added");
      } else {
        await addComment(orgId, ticketId, content);
        setMessage("");
        toast.success("Reply sent");
      }

      setComments(await getComments(orgId, ticketId));
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Could not send message");
    } finally {
      setSending(false);
    }
  }

  async function handleRetryAnalysis() {
    if (!ticketId) return;

    setRetrying(true);
    try {
      const result = await retryAIAnalysis(orgId, ticketId);
      setAnalysis(result);
      setDraftReply(result.draft_reply || "");
      toast.success("AI analysis completed");
      setTicket(await getTicket(orgId, ticketId));
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not retry AI analysis"
      );
      try {
        setAnalysis(await getAIAnalysis(orgId, ticketId));
      } catch {
        // The analysis may not exist if the retry failed before creation.
      }
    } finally {
      setRetrying(false);
    }
  }

  async function handleSaveReview() {
    if (!ticketId || draftReply.trim().length < 10) {
      toast.error("Draft reply must contain at least 10 characters");
      return;
    }

    setSavingReview(true);
    try {
      const result = await reviewAIAnalysis(
        orgId,
        ticketId,
        draftReply.trim()
      );
      setAnalysis(result);
      setDraftReply(result.draft_reply || "");
      toast.success("AI draft reviewed and saved");
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not save AI review"
      );
    } finally {
      setSavingReview(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0e12]">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-lime-300 border-t-transparent" />
          Loading ticket...
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0e12] px-6 text-center">
        <AlertCircle size={34} className="mb-4 text-rose-300" />
        <h1 className="display-font text-xl font-bold text-white">
          Ticket not found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          This ticket may not exist or you may not have access to it.
        </p>
        <button
          onClick={() => navigate("/tickets")}
          className="mt-6 rounded-xl bg-lime-300 px-5 py-2.5 text-sm font-bold text-black"
        >
          Back to tickets
        </button>
      </div>
    );
  }

  const assignedAgent = agents.find(
    (agent) => agent.id === ticket.assigned_to
  );

  return (
    <div className="min-h-screen bg-[#0b0e12] text-slate-200">
      <div className="mx-auto max-w-[1500px] px-5 py-7 lg:px-9">
        <button
          onClick={() => navigate("/tickets")}
          className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-lime-300"
        >
          <ArrowLeft size={16} />
          Back to tickets
        </button>

        <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-400">
                #{ticket.id.slice(0, 8).toUpperCase()}
              </span>
              <StatusBadge status={ticket.status} />
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  priorityStyle[ticket.priority] || priorityStyle.medium
                }`}
              >
                {titleCase(ticket.priority)} priority
              </span>
            </div>

            <h1 className="display-font max-w-3xl break-words text-2xl font-bold tracking-tight text-white md:text-3xl">
              {ticket.subject}
            </h1>
            <p className="mt-3 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-slate-400">
              {ticket.description}
            </p>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <Clock3 size={13} />
              Created {formatDate(ticket.created_at)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isStaff && (
              <div className="relative">
                <select
                  value={ticket.status}
                  disabled={changingStatus}
                  onChange={(event) =>
                    handleStatusChange(event.target.value as TicketStatus)
                  }
                  className="appearance-none rounded-xl border border-white/10 bg-[#151b23] py-3 pl-4 pr-10 text-sm text-white outline-none transition focus:border-lime-300/50 disabled:opacity-50"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel[status]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            )}

            {isAdmin && (
              <div className="relative">
                <select
                  value={ticket.assigned_to || ""}
                  disabled={assigning}
                  onChange={(event) => handleAssignment(event.target.value)}
                  className="max-w-[220px] appearance-none rounded-xl border border-white/10 bg-[#151b23] py-3 pl-4 pr-10 text-sm text-white outline-none focus:border-lime-300/50 disabled:opacity-50"
                >
                  <option value="">Unassigned</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} ({agent.email})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_370px]">
          <div className="space-y-6">
            <Panel
              title="Ticket workspace"
              icon={<MessageSquare size={17} />}
              action={
                <div className="flex rounded-lg bg-white/[0.04] p-1">
                  <button
                    onClick={() => setActiveTab("conversation")}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      activeTab === "conversation"
                        ? "bg-lime-300 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Conversation
                  </button>
                  {isStaff && (
                    <button
                      onClick={() => setActiveTab("history")}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                        activeTab === "history"
                          ? "bg-lime-300 text-black"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Activity
                    </button>
                  )}
                </div>
              }
            >
              {activeTab === "conversation" ? (
                <div className="space-y-5">
                  {comments.length === 0 ? (
                    <div className="py-10 text-center">
                      <MessageSquare
                        size={27}
                        className="mx-auto mb-3 text-slate-600"
                      />
                      <p className="text-sm text-slate-400">
                        No messages yet
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Start the conversation below.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {comments.map((comment) => {
                        const ownMessage = comment.author_id === user?.id;

                        return (
                          <div
                            key={comment.id}
                            className={`flex ${
                              ownMessage ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[88%] rounded-2xl border px-4 py-3 ${
                                comment.is_internal
                                  ? "border-amber-400/20 bg-amber-400/[0.06]"
                                  : ownMessage
                                    ? "border-lime-300/20 bg-lime-300/[0.07]"
                                    : "border-white/[0.08] bg-white/[0.035]"
                              }`}
                            >
                              <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-white">
                                  {ownMessage ? "You" : "Ticket participant"}
                                </span>
                                {comment.is_internal && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                                    <LockKeyhole size={10} />
                                    Internal note
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-500">
                                  {formatDate(comment.created_at)}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                                {comment.message}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="border-t border-white/[0.07] pt-5">
                    <label className="mb-2 block text-xs font-semibold text-slate-400">
                      Write a reply
                    </label>
                    <textarea
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      rows={3}
                      maxLength={5000}
                      placeholder="Write your message..."
                      className="w-full resize-y rounded-xl border border-white/10 bg-[#0c1117] p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-lime-300/40"
                    />
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-slate-600">
                        {message.length}/5000 characters
                      </span>
                      <button
                        onClick={() => handleSendComment(false)}
                        disabled={!message.trim() || sending}
                        className="inline-flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-xs font-bold text-black transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Send size={13} />
                        {sending ? "Sending..." : "Send reply"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {history.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No activity history available.
                    </p>
                  ) : (
                    <div className="space-y-5">
                      {history.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime-300/10 text-lime-300">
                            <CircleDot size={15} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-white">
                              {titleCase(item.action)}
                            </p>
                            {(item.old_value || item.new_value) && (
                              <p className="mt-1 break-words text-xs text-slate-400">
                                {item.old_value
                                  ? titleCase(item.old_value)
                                  : "—"}
                                {" → "}
                                {item.new_value
                                  ? titleCase(item.new_value)
                                  : "—"}
                              </p>
                            )}
                            <p className="mt-1 text-[11px] text-slate-600">
                              {formatDate(item.created_at)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Panel>

            {isStaff && (
              <Panel
                title="Internal notes"
                icon={<LockKeyhole size={17} />}
              >
                <p className="mb-3 text-xs leading-5 text-slate-500">
                  Internal notes are for your support team and are not public
                  replies.
                </p>
                <textarea
                  value={internalMessage}
                  onChange={(event) => setInternalMessage(event.target.value)}
                  rows={3}
                  maxLength={5000}
                  placeholder="Add a private note for your team..."
                  className="w-full resize-y rounded-xl border border-amber-300/15 bg-[#0c1117] p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-amber-300/40"
                />
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleSendComment(true)}
                    disabled={!internalMessage.trim() || sending}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/15 disabled:opacity-40"
                  >
                    <LockKeyhole size={13} />
                    {sending ? "Saving..." : "Add internal note"}
                  </button>
                </div>
              </Panel>
            )}
          </div>

          <aside className="space-y-6">
            <Panel title="Ticket information" icon={<FileText size={17} />}>
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={ticket.status} />
                  </div>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Priority
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                      priorityStyle[ticket.priority] || priorityStyle.medium
                    }`}
                  >
                    {titleCase(ticket.priority)}
                  </span>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Category
                  </p>
                  <p className="mt-2 text-sm text-slate-200">
                    {titleCase(ticket.category)}
                  </p>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Sentiment
                  </p>
                  <p className="mt-2 text-sm text-slate-200">
                    {titleCase(ticket.sentiment)}
                  </p>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Assigned agent
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-slate-400">
                      <UserRound size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-200">
                        {assignedAgent?.name ||
                          (ticket.assigned_to ? "Assigned agent" : "Unassigned")}
                      </p>
                      {assignedAgent?.email && (
                        <p className="truncate text-[11px] text-slate-500">
                          {assignedAgent.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Last updated
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    {formatDate(ticket.updated_at)}
                  </p>
                </div>
              </div>
            </Panel>

            {isStaff && (
              <Panel
                title="AI assistant"
                icon={<Sparkles size={17} />}
                action={
                  <span className="rounded-full border border-lime-300/20 bg-lime-300/10 px-2 py-1 text-[10px] font-bold text-lime-300">
                    GEMINI
                  </span>
                }
              >
                {!analysis ? (
                  <div className="py-4 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-lime-300/10 text-lime-300">
                      <Bot size={21} />
                    </div>
                    <p className="text-sm font-semibold text-white">
                      No AI analysis available
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      An analysis record could not be loaded for this ticket.
                    </p>
                    <p className="mt-3 text-[11px] text-slate-600">
                      If analysis failed, use the retry option after the failed
                      record is available.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        Analysis status
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          analysis.status === "completed"
                            ? "bg-lime-300/10 text-lime-300"
                            : analysis.status === "failed"
                              ? "bg-rose-300/10 text-rose-300"
                              : "bg-amber-300/10 text-amber-300"
                        }`}
                      >
                        {titleCase(analysis.status)}
                      </span>
                    </div>

                    {analysis.status === "failed" && (
                      <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.06] p-3">
                        <p className="text-xs font-semibold text-rose-200">
                          Analysis failed
                        </p>
                        <p className="mt-1 break-words text-xs leading-5 text-rose-200/60">
                          {analysis.error_message || "An error occurred."}
                        </p>
                        <button
                          onClick={handleRetryAnalysis}
                          disabled={retrying}
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-rose-300/10 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-300/15 disabled:opacity-50"
                        >
                          <RefreshCw
                            size={12}
                            className={retrying ? "animate-spin" : ""}
                          />
                          {retrying ? "Retrying..." : "Retry analysis"}
                        </button>
                      </div>
                    )}

                    {analysis.status === "pending" && (
                      <div className="rounded-xl border border-amber-300/15 bg-amber-300/[0.06] p-3">
                        <p className="text-xs leading-5 text-amber-200">
                          Analysis is pending. Refresh this page in a moment
                          to check its status.
                        </p>
                        <button
                          onClick={loadPage}
                          className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-amber-200 hover:text-white"
                        >
                          <RefreshCw size={12} />
                          Refresh
                        </button>
                      </div>
                    )}

                    {analysis.status === "completed" && (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">
                              Category
                            </p>
                            <p className="mt-2 text-sm font-semibold text-white">
                              {titleCase(analysis.category)}
                            </p>
                          </div>
                          <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">
                              Priority
                            </p>
                            <p className="mt-2 text-sm font-semibold text-white">
                              {titleCase(analysis.priority)}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="mb-2 text-xs font-semibold text-slate-400">
                            Customer sentiment
                          </p>
                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-200">
                            {titleCase(analysis.sentiment)}
                          </span>
                        </div>

                        <div>
                          <p className="mb-2 text-xs font-semibold text-slate-400">
                            AI summary
                          </p>
                          <p className="text-xs leading-6 text-slate-300">
                            {analysis.summary || "No summary provided."}
                          </p>
                        </div>

                        <div>
                          <p className="mb-2 text-xs font-semibold text-slate-400">
                            Suggested action
                          </p>
                          <p className="text-xs leading-6 text-slate-300">
                            {analysis.suggested_action ||
                              "No suggested action provided."}
                          </p>
                        </div>

                        <div className="border-t border-white/[0.07] pt-4">
                          <div className="mb-2 flex items-center justify-between">
                            <p className="text-xs font-semibold text-slate-300">
                              Draft reply
                            </p>
                            {analysis.is_reviewed && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-lime-300">
                                <Check size={11} />
                                Reviewed
                              </span>
                            )}
                          </div>
                          <textarea
                            value={draftReply}
                            onChange={(event) =>
                              setDraftReply(event.target.value)
                            }
                            maxLength={3000}
                            rows={6}
                            className="w-full resize-y rounded-xl border border-white/10 bg-[#0c1117] p-3 text-xs leading-6 text-slate-200 outline-none focus:border-lime-300/40"
                          />
                          <p className="mt-1 text-right text-[10px] text-slate-600">
                            {draftReply.length}/3000
                          </p>
                          <button
                            onClick={handleSaveReview}
                            disabled={
                              savingReview || draftReply.trim().length < 10
                            }
                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-3 text-xs font-bold text-black transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Check size={14} />
                            {savingReview ? "Saving..." : "Save reviewed draft"}
                          </button>
                        </div>

                        <p className="text-[10px] leading-5 text-slate-600">
                          AI suggestions are drafts. Review and edit the reply
                          before sending it to the customer.
                        </p>
                      </>
                    )}

                    <p className="text-[10px] text-slate-600">
                      Model: {analysis.model_name} · Attempt{" "}
                      {analysis.attempt_count}
                    </p>
                  </div>
                )}
              </Panel>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
