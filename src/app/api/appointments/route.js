import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const role = (session.user.role || "patient").toLowerCase();

    let query = {};
    if (role === "admin") {
      query = {};
    } else if (role === "doctor") {
      const user = await User.findOne({ email: session.user.email });
      const doctor = user ? await Doctor.findOne({ userId: user._id }) : null;
      if (!doctor) {
        return NextResponse.json({ appointments: [] });
      }
      query = { doctorId: doctor._id };
    } else {
      query = {
        $or: [
          { userEmail: session.user.email },
          { patientEmail: session.user.email },
        ],
      };
    }

    const appointments = await Appointment.find(query).sort({ appointmentDate: -1, createdAt: -1 }).lean();
    return NextResponse.json({
      appointments: JSON.parse(JSON.stringify(appointments)),
    });
  } catch (error) {
    console.error("List appointments error:", error.message);
    return NextResponse.json({ error: "Unable to load appointments." }, { status: 500 });
  }
}
