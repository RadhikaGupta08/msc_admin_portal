import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Event from "@/models/Event";
import { requireAdmin } from "@/lib/requireAdmin";

// GET /api/events?search=&category=&page=&limit=&scope=upcoming|all
// Public route — powers both the public Events page and the admin dashboard table.
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category") || "";
    const scope = searchParams.get("scope") || "all"; // "upcoming" | "all"
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "9", 10);

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { venue: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (scope === "upcoming") {
      query.eventDate = { $gte: new Date() };
    }

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .sort({ eventDate: scope === "upcoming" ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return NextResponse.json({
      success: true,
      events,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (err) {
    console.error("GET /api/events error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

// POST /api/events — create a new event. Admin only.
export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();
    const body = await req.json();

    const {
      title,
      description,
      eventDate,
      venue,
      category,
      imageUrl,
      registrationLink,
    } = body;

    if (!title || !description || !eventDate || !venue || !registrationLink) {
      return NextResponse.json(
        { success: false, message: "Please fill in all required fields" },
        { status: 400 }
      );
    }

    const event = await Event.create({
      title,
      description,
      eventDate,
      venue,
      category: category || "Other",
      imageUrl: imageUrl || "",
      registrationLink,
    });

    return NextResponse.json(
      { success: true, event, message: "Event created successfully" },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/events error:", err);
    if (err.name === "ValidationError") {
      return NextResponse.json(
        { success: false, message: err.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to create event" },
      { status: 500 }
    );
  }
}
