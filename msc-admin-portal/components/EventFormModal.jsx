"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const CATEGORIES = [
  "Workshop",
  "Seminar",
  "Fest",
  "Competition",
  "Guest Lecture",
  "Webinar",
  "Other",
];

const emptyForm = {
  title: "",
  description: "",
  eventDate: "",
  venue: "",
  category: "Workshop",
  imageUrl: "",
  registrationLink: "",
};

// Converts a local datetime-local input value <-> ISO string for the API
function toDatetimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function EventFormModal({ event, onClose, onSaved }) {
  const isEdit = Boolean(event);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (event) {
      setForm({
        title: event.title || "",
        description: event.description || "",
        eventDate: toDatetimeLocal(event.eventDate),
        venue: event.venue || "",
        category: event.category || "Workshop",
        imageUrl: event.imageUrl || "",
        registrationLink: event.registrationLink || "",
      });
      setImagePreview(event.imageUrl || "");
    }
  }, [event]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Please choose an image under 1.5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, imageUrl: reader.result }));
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.description.trim()) errs.description = "Description is required";
    if (!form.eventDate) errs.eventDate = "Date & time is required";
    if (!form.venue.trim()) errs.venue = "Venue is required";
    if (!form.registrationLink.trim()) {
      errs.registrationLink = "Registration link is required";
    } else {
      try {
        new URL(form.registrationLink);
      } catch {
        errs.registrationLink = "Enter a valid URL (include https://)";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        eventDate: new Date(form.eventDate).toISOString(),
      };

      const res = await fetch(
        isEdit ? `/api/events/${event._id}` : "/api/events",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();

      if (data.success) {
        toast.success(data.message || "Saved successfully");
        onSaved();
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (err) {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const field = (key) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ring-brand-500 focus:ring-2 dark:bg-gray-800 ${
      errors[key] ? "border-red-400" : "border-gray-200 dark:border-gray-700"
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {isEdit ? "Edit Event" : "Add New Event"}
          </h2>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium">Event Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={field("title")}
              placeholder="e.g. Intro to Machine Learning Workshop"
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className={field("description")}
              placeholder="What is this event about?"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Date & Time *</label>
              <input
                type="datetime-local"
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className={field("eventDate")}
              />
              {errors.eventDate && (
                <p className="mt-1 text-xs text-red-500">{errors.eventDate}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={field("category")}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Venue *</label>
            <input
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className={field("venue")}
              placeholder="e.g. Seminar Hall, IGDTUW"
            />
            {errors.venue && <p className="mt-1 text-xs text-red-500">{errors.venue}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Registration Link *
            </label>
            <input
              value={form.registrationLink}
              onChange={(e) =>
                setForm({ ...form, registrationLink: e.target.value })
              }
              className={field("registrationLink")}
              placeholder="https://forms.gle/..."
            />
            {errors.registrationLink && (
              <p className="mt-1 text-xs text-red-500">{errors.registrationLink}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Banner / Image (optional, max 1.5MB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-700"
            />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-3 h-32 w-full rounded-xl object-cover"
              />
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Update Event" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
