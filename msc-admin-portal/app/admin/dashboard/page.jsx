"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ThemeToggle from "@/components/ThemeToggle";
import EventFormModal from "@/components/EventFormModal";
import ConfirmDialog from "@/components/ConfirmDialog";

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminDashboard() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [modalEvent, setModalEvent] = useState(null); // null=closed, {}=create, obj=edit
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        scope: "all",
        page: String(page),
        limit: "8",
      });
      if (search) params.set("search", search);
      const res = await fetch(`/api/events?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setEvents(data.events);
        setPagination(data.pagination);
      }
    } catch {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/admin/login");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/events/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Event deleted");
        setDeleteTarget(null);
        fetchEvents();
      } else {
        toast.error(data.message || "Failed to delete");
      }
    } catch {
      toast.error("Could not reach the server");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 font-bold text-white">
              M
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold sm:text-base">Admin Dashboard</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Manage MSc Society events
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="rounded-full border border-gray-200 px-3.5 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Stats + actions */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-2xl font-extrabold">{pagination.total}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total events</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search events..."
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none ring-brand-500 focus:ring-2 dark:border-gray-800 dark:bg-gray-900 sm:w-56"
            />
            <button
              onClick={() => setModalEvent({})}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <span className="text-lg leading-none">+</span> Add Event
            </button>
          </div>
        </div>

        {/* Table (desktop) / Cards (mobile) */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
            No events yet. Click "Add Event" to create your first one.
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Venue</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {events.map((ev) => (
                    <tr key={ev._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="flex items-center gap-3 px-4 py-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-brand-100 dark:bg-brand-900">
                          {ev.imageUrl && (
                            <img src={ev.imageUrl} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <span className="line-clamp-1 font-medium">{ev.title}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium dark:bg-gray-800">
                          {ev.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                        {formatDate(ev.eventDate)}
                      </td>
                      <td className="max-w-[160px] px-4 py-3 line-clamp-1 text-gray-500 dark:text-gray-400">
                        {ev.venue}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setModalEvent(ev)}
                          className="mr-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(ev)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {events.map((ev) => (
                <div
                  key={ev._id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-100 dark:bg-brand-900">
                      {ev.imageUrl && (
                        <img src={ev.imageUrl} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-semibold">{ev.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(ev.eventDate)}
                      </p>
                      <p className="line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                        {ev.venue}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium dark:bg-gray-800">
                        {ev.category}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => setModalEvent(ev)}
                      className="flex-1 rounded-lg border border-gray-200 py-1.5 text-xs font-semibold dark:border-gray-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(ev)}
                      className="flex-1 rounded-lg border border-red-200 py-1.5 text-xs font-semibold text-red-600 dark:border-red-900"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-gray-800"
                >
                  Prev
                </button>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-gray-800"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {modalEvent !== null && (
        <EventFormModal
          event={modalEvent._id ? modalEvent : null}
          onClose={() => setModalEvent(null)}
          onSaved={() => {
            setModalEvent(null);
            fetchEvents();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete this event?"
          message={`"${deleteTarget.title}" will be permanently removed. This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
