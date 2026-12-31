import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import User from "@/models/User";

async function getDoctorForSession(session) {
  const user = await User.findOne({ email: session.user.email });
  if (!user) return null;
  return Doctor.findOne({ userId: user._id });
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const doctor = await getDoctorForSession(session);
    if (!doctor) {
      return NextResponse.json({ error: "Doctor profile not found." }, { status: 404 });
    }

    return NextResponse.json({ time_slots: doctor.time_slots || [] });
  } catch (error) {
    console.error("Get schedule error:", error.message);
    return NextResponse.json({ error: "Unable to load schedule." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { time_slots } = await req.json();
    if (!Array.isArray(time_slots)) {
      return NextResponse.json({ error: "time_slots must be an array." }, { status: 400 });
    }

    await connectDB();
    const doctor = await getDoctorForSession(session);
    if (!doctor) {
      return NextResponse.json({ error: "Doctor profile not found." }, { status: 404 });
    }

    doctor.time_slots = time_slots.map((slot) => String(slot).trim()).filter(Boolean);
    await doctor.save();

    return NextResponse.json({ message: "Schedule updated.", time_slots: doctor.time_slots });
  } catch (error) {
    console.error("Update schedule error:", error.message);
    return NextResponse.json({ error: "Unable to update schedule." }, { status: 500 });
  }
}
