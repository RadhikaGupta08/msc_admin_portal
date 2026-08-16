import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
      maxlength: 2000,
    },
    eventDate: {
      type: Date,
      required: [true, "Event date & time is required"],
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Workshop",
        "Seminar",
        "Fest",
        "Competition",
        "Guest Lecture",
        "Webinar",
        "Other",
      ],
      default: "Other",
    },
    // Stored as a data URL (base64) or an external image URL — see README
    // for why this approach was chosen instead of a cloud storage bucket.
    imageUrl: {
      type: String,
      default: "",
    },
    registrationLink: {
      type: String,
      required: [true, "Registration link is required"],
      trim: true,
    },
  },
  { timestamps: true }
);

// Helpful for the public page's default "upcoming first" sort
EventSchema.index({ eventDate: 1 });

export default mongoose.models.Event || mongoose.model("Event", EventSchema);
