
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Headset,
  MessageSquare,
  Send,
  Clock3,
  Ticket,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../context/AuthContext";
import type { Ticket as SupportTicket } from "../api/tickets";
import {
  getTicket,
  getComments,
  addComment,
  type TicketComment,
} from "../api/ticketDetails";

const statusStyles: Record<string, string> = {
  open: "bg-cyan-400/10 text-cyan-300 border-cyan-400/20",
  in_progress: "bg-blue-400/10 text-blue-300 border-blue-400/20",
  waiting_for_customer: "bg-amber-400/10 text-amber-300 border-amber-400/20",
  resolved: "bg-lime-400/10 text-lime-300 border-lime-400/20",
  closed: "bg-slate-400/10 text-slate-400 border-slate-400/20",
};

const priorityStyles: Record<string, string> = {
  low: "text-slate-300 bg-slate-400/10 border-slate-400/20",
  medium: "text-cyan-300 bg-cyan-300/10 border-cyan-300/20",
  high: "text-amber-300 bg-amber-300/10 border-amber-300/20",
  critical: "text-rose-300 bg-rose-300/10 border-rose-300/20",
};

const statusLabels: Record<string, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting_for_customer: "Waiting for customer",
  resolved: "Resolved",
  closed: "Closed",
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

function Panel({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161d]">
      <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-5 py-4">
        <span className="text-lime-300">{icon}</span>
        <h2 className="display-font text-sm font-semibold text-white">
          {title}
        </h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function CustomerTicketDetails() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const orgId = localStorage.getItem("supportflow_org_id") || "";

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const loadPage = useCallback(async () => {
    if (!orgId || !ticketId) {
      toast.error("Workspace or ticket ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const [ticketResult, commentsResult] = await Promise.all([
        getTicket(orgId, ticketId),
        getComments(orgId, ticketId),
      ]);

      setTicket(ticketResult);

      // Defensive filtering. The backend must also exclude internal notes
      // from responses to customer accounts.
      setComments(commentsResult.filter((comment) => !comment.is_internal));
    } catch (error: any) {
      if (error.response?.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      toast.error(
        error.response?.data?.detail || "Could not load this support request."
      );
      setTicket(null);
    } finally {
      setLoading(false);
    }
  }, [orgId, ticketId, logout, navigate]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  async function handleSendReply() {
    const content = message.trim();

    if (!content || !ticketId) return;

    setSending(true);

    try {
      await addComment(orgId, ticketId, content);
      setMessage("");
      setComments(await getComments(orgId, ticketId).then(
        (items) => items.filter((comment) => !comment.is_internal)
      ));
      toast.success("Your reply has been sent.");
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || "Could not send your reply."
      );
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0e12]">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-lime-300 border-t-transparent" />
          Loading your support request...
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0e12] px-6 text-center text-white">
        <AlertCircle size={36} className="mb-4 text-rose-300" />
        <h1 className="display-font text-xl font-bold">
          Ticket not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          This support request may not exist or you may not have permission to
          view it.
        </p>
        <button
          onClick={() => navigate("/tickets")}
          className="mt-6 rounded-xl bg-lime-300 px-5 py-2.5 text-sm font-bold text-black"
        >
          Back to my tickets
        </button>
      </div>
    );
  }

  const isClosed = ticket.status === "closed";

  return (
    <div className="min-h-screen bg-[#0b0e12] text-slate-200">
      <header className="border-b border-white/[0.06] bg-[#0e1317]">
        <div className="mx-auto flex h-[76px] max-w-[1250px] items-center justify-between px-5 lg:px-9">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c5f467] text-[#10150b]">
              <Headset size={22} />
            </div>
            <span className="display-font text-xl font-bold text-white">
              support<span className="text-[#c5f467]">flow</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-xs text-slate-500">Customer portal</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-300/10 font-bold text-lime-300">
              {user?.name?.slice(0, 1).toUpperCase() || "U"}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1250px] px-5 py-8 lg:px-9">
        <button
          onClick={() => navigate("/tickets")}
          className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-lime-300"
        >
          <ArrowLeft size={16} />
          Back to my tickets
        </button>

        <div className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-400">
              #{ticket.id.slice(0, 8).toUpperCase()}
            </span>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                statusStyles[ticket.status] || statusStyles.open
              }`}
            >
              {statusLabels[ticket.status] || ticket.status}
            </span>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                priorityStyles[ticket.priority] || priorityStyles.medium
              }`}
            >
              {ticket.priority} priority
            </span>
          </div>

          <h1 className="display-font max-w-3xl break-words text-2xl font-bold tracking-tight text-white md:text-3xl">
            {ticket.subject}
          </h1>

          <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-slate-400">
            {ticket.description}
          </p>

          <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <Clock3 size={13} />
            Submitted {formatDate(ticket.created_at)}
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <Panel
              title="Conversation"
              icon={<MessageSquare size={17} />}
            >
              {comments.length === 0 ? (
                <div className="py-10 text-center">
                  <MessageSquare
                    size={28}
                    className="mx-auto mb-3 text-slate-600"
                  />
                  <p className="text-sm text-slate-400">
                    No replies yet
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Send a message to start the conversation with our team.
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
                          className={`max-w-[90%] rounded-2xl border px-4 py-3 ${
                            ownMessage
                              ? "border-lime-300/20 bg-lime-300/[0.07]"
                              : "border-white/[0.08] bg-white/[0.035]"
                          }`}
                        >
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-white">
                              {ownMessage ? "You" : "Support team"}
                            </span>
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

              <div className="mt-6 border-t border-white/[0.07] pt-5">
                {isClosed ? (
                  <div className="rounded-xl border border-slate-400/10 bg-white/[0.025] p-4 text-sm text-slate-400">
                    This ticket is closed. You can no longer send replies.
                    Please create a new ticket if you need further assistance.
                  </div>
                ) : (
                  <>
                    <label className="mb-2 block text-xs font-semibold text-slate-400">
                      Your reply
                    </label>

                    <textarea
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      rows={4}
                      maxLength={5000}
                      placeholder="Type your message to the support team..."
                      className="w-full resize-y rounded-xl border border-white/10 bg-[#0c1117] p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-lime-300/40"
                    />

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-slate-600">
                        {message.length}/5000 characters
                      </span>

                      <button
                        onClick={handleSendReply}
                        disabled={!message.trim() || sending}
                        className="inline-flex items-center gap-2 rounded-xl bg-lime-300 px-4 py-2.5 text-xs font-bold text-black transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Send size={13} />
                        {sending ? "Sending..." : "Send reply"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </Panel>
          </div>

          <aside className="space-y-6">
            <Panel
              title="Request details"
              icon={<Ticket size={17} />}
            >
              <div className="space-y-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Current status
                  </p>
                  <div className="mt-2">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                        statusStyles[ticket.status] || statusStyles.open
                      }`}
                    >
                      {statusLabels[ticket.status] || ticket.status}
                    </span>
                  </div>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Priority
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                      priorityStyles[ticket.priority] || priorityStyles.medium
                    }`}
                  >
                    {ticket.priority}
                  </span>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Category
                  </p>
                  <p className="mt-2 text-sm capitalize text-slate-200">
                    {ticket.category?.replaceAll("_", " ") || "Being reviewed"}
                  </p>
                </div>

                <div className="h-px bg-white/[0.06]" />

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Submitted
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    {formatDate(ticket.created_at)}
                  </p>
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

            <div className="rounded-2xl border border-lime-300/10 bg-lime-300/[0.04] p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-lime-300/10 text-lime-300">
                <CheckCircle2 size={19} />
              </div>
              <h3 className="text-sm font-semibold text-white">
                We're on it.
              </h3>
              <p className="mt-2 text-xs leading-6 text-slate-400">
                Our support team is working to help you. You can follow the
                conversation here and send additional information whenever
                needed.
              </p>
              <button
                onClick={() => void loadPage()}
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-lime-300 hover:text-lime-200"
              >
                <RefreshCw size={13} />
                Refresh updates
              </button>
            </div>
          </aside>
        </div>

        <footer className="py-8 text-xs text-slate-600">
          SupportFlow AI · Your support, all in one place.
        </footer>
      </main>
    </div>
  );
}
