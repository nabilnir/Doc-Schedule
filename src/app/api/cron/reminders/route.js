import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { sendEmail, isEmailConfigured } from "@/lib/mail";
import { addHours } from "date-fns";

export async function GET(req) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (process.env.NODE_ENV === "production") {
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isEmailConfigured()) {
    return NextResponse.json({
      success: false,
      error: "Email is not configured. Set EMAIL_USER and EMAIL_PASS.",
    }, { status: 503 });
  }

  try {
    await connectDB();
    const now = new Date();
    const windowEnd = addHours(now, 24);

    const appointments = await Appointment.find({
      status: { $in: ["pending", "confirmed"] },
      $or: [{ reminderSentAt: { $exists: false } }, { reminderSentAt: null }],
      appointmentDate: { $gte: now, $lte: windowEnd },
    });

    let sent = 0;
    for (const appointment of appointments) {
      const result = await sendEmail(
        appointment.patientEmail,
        "Appointment reminder - DocSchedule",
        `<p>Hello ${appointment.patientName},</p>
         <p>This is a reminder for your appointment with <strong>${appointment.doctorName}</strong> at <strong>${appointment.timeSlot}</strong>.</p>`
      );

      if (result.sent) {
        appointment.reminderSentAt = new Date();
        await appointment.save();
        sent += 1;
      }
    }

    return NextResponse.json({ success: true, processed: appointments.length, sent });
  } catch (error) {
    console.error("Reminder cron error:", error.message);
    return NextResponse.json({ error: "Unable to send reminders." }, { status: 500 });
  }
}
