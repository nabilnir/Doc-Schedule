"use server"

import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import Doctor from "@/models/Doctor";
import Notification from "@/models/Notification";
import { sendEmail } from "@/lib/mail";
import { format, startOfDay, endOfDay } from "date-fns";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { google } from "googleapis";
import mongoose from "mongoose";

function isGoogleCalendarConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN
  );
}

function getCalendarClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  return google.calendar({ version: "v3", auth: oauth2Client });
}

async function addToGoogleCalendar(appointment) {
  if (!isGoogleCalendarConfigured()) {
    return { synced: false, reason: "Google Calendar is not configured." };
  }

  try {
    const appointmentDate = new Date(appointment.appointmentDate);
    const [time, modifier] = appointment.timeSlot.split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    if (hours === 12) {
      hours = modifier === "AM" ? 0 : 12;
    } else if (modifier === "PM") {
      hours += 12;
    }

    const startTime = new Date(appointmentDate);
    startTime.setHours(hours, minutes, 0, 0);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const event = {
      summary: `Medical Appointment: ${appointment.doctorName}`,
      location: "Clinic / Hospital",
      description: `Patient: ${appointment.patientName}, Age: ${appointment.patientAge}. Booked via DocSchedule.`,
      start: {
        dateTime: startTime.toISOString(),
        timeZone: "Asia/Dhaka",
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: "Asia/Dhaka",
      },
      attendees: [{ email: appointment.patientEmail }],
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 1440 },
          { method: "popup", minutes: 60 },
        ],
      },
    };

    const calendar = getCalendarClient();
    await calendar.events.insert({
      calendarId: "primary",
      requestBody: event,
      sendUpdates: "all",
    });

    return { synced: true };
  } catch (error) {
    console.error("Google Calendar API Error:", error.message);
    return { synced: false, reason: "Google Calendar sync failed." };
  }
}

export async function getBookedSlots(doctorId, date) {
  try {
    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return [];
    }

    await connectDB();
    const targetDate = new Date(date);
    const appointments = await Appointment.find({
      doctorId: doctorId,
      status: { $ne: "cancelled" },
      appointmentDate: { $gte: startOfDay(targetDate), $lte: endOfDay(targetDate) },
    }).select("timeSlot");
    return appointments.map((app) => app.timeSlot);
  } catch (error) {
    console.error("Error fetching booked slots:", error.message);
    return [];
  }
}

export async function bookAppointment(data) {
  const session = await getServerSession(authOptions);

  if (!session) return { success: false, error: "Please sign in to book an appointment." };

  try {
    if (!data?.doctorId || !mongoose.Types.ObjectId.isValid(data.doctorId)) {
      return { success: false, error: "Invalid doctor." };
    }

    if (!data?.slot || !data?.date || !data?.patientDetails?.name || !data?.patientDetails?.email) {
      return { success: false, error: "Missing booking details." };
    }

    await connectDB();

    const doctor = await Doctor.findById(data.doctorId).lean();
    if (!doctor) {
      return { success: false, error: "Doctor not found." };
    }

    const existing = await Appointment.findOne({
      doctorId: data.doctorId,
      appointmentDate: { $gte: startOfDay(new Date(data.date)), $lte: endOfDay(new Date(data.date)) },
      timeSlot: data.slot,
      status: { $ne: "cancelled" },
    });

    if (existing) return { success: false, error: "This time slot is already taken." };

    const fee = Number(doctor.fee) || 0;
    const newApp = new Appointment({
      doctorId: data.doctorId,
      doctorName: data.doctorName || doctor.name,
      appointmentDate: data.date,
      timeSlot: data.slot,
      patientName: data.patientDetails.name,
      patientAge: data.patientDetails.age,
      patientBloodGroup: data.patientDetails.bloodGroup,
      patientEmail: data.patientDetails.email,
      userEmail: session.user.email,
      fee,
      status: "pending",
      paymentStatus: fee > 0 ? "unpaid" : "not_required",
    });

    const savedApp = await newApp.save();
    const calendarResult = await addToGoogleCalendar(savedApp);

    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; border-radius: 8px;">
        <h2 style="color: #4CAF50;">Booking Confirmed!</h2>
        <p>Hello <strong>${data.patientDetails.name}</strong>,</p>
        <p>Your appointment has been successfully scheduled.</p>
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px;">
          <p><strong>Doctor:</strong> ${savedApp.doctorName}</p>
          <p><strong>Date:</strong> ${format(new Date(data.date), "PPPP")}</p>
          <p><strong>Time:</strong> ${data.slot}</p>
        </div>
        <p style="font-size: 0.9em; color: #666; margin-top: 20px;">
          ${calendarResult.synced ? "A Google Calendar invitation has also been sent to your email." : "Calendar sync was skipped or unavailable for this booking."}
        </p>
      </div>
    `;

    await sendEmail(data.patientDetails.email, "Appointment Confirmed - DocSchedule", emailBody);

    const notificationMessage = `${data.patientDetails.name} booked ${savedApp.doctorName} at ${data.slot}`;
    const notificationTargets = [session.user.email, doctor.email].filter(Boolean);

    await Notification.insertMany(
      [...new Set(notificationTargets)].map((userEmail) => ({
        userEmail,
        message: notificationMessage,
        type: "appointment",
      }))
    );

    return {
      success: true,
      appointmentId: savedApp._id.toString(),
      fee,
      requiresPayment: fee > 0,
      calendarSynced: calendarResult.synced,
    };
  } catch (error) {
    console.error("Fatal Booking Error:", error.message);
    return { success: false, error: "Unable to book this appointment right now." };
  }
}
