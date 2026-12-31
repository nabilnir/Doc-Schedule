import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import User from "@/models/User";
import mongoose from "mongoose";

const ALLOWED_STATUSES = ["pending", "confirmed", "completed", "cancelled"];

export async function PATCH(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid appointment." }, { status: 400 });
    }

    const { status } = await req.json();
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    await connectDB();
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }

    const role = (session.user.role || "patient").toLowerCase();
    let allowed = role === "admin";

    if (!allowed && role === "doctor") {
      const user = await User.findOne({ email: session.user.email });
      const doctor = user ? await Doctor.findOne({ userId: user._id }) : null;
      allowed = doctor && String(appointment.doctorId) === String(doctor._id);
    }

    if (!allowed && (appointment.userEmail === session.user.email || appointment.patientEmail === session.user.email)) {
      allowed = status === "cancelled";
    }

    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    appointment.status = status;
    await appointment.save();

    return NextResponse.json({ success: true, appointment });
  } catch (error) {
    console.error("Update appointment error:", error.message);
    return NextResponse.json({ error: "Unable to update appointment." }, { status: 500 });
  }
}
