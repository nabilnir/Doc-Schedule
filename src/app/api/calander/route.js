import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getCalendarClient, createAppointmentEvent } from "@/lib/googleCalendar";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { accessToken, appointmentDetails } = body;

    if (!accessToken || !appointmentDetails) {
      return NextResponse.json(
        { error: "Missing required fields: accessToken or appointmentDetails" },
        { status: 400 }
      );
    }

    const calendar = getCalendarClient(accessToken);
    const result = await createAppointmentEvent(calendar, appointmentDetails);

    return NextResponse.json(
      {
        success: true,
        message: "Event successfully added to Google Calendar!",
        eventId: result.id,
        calendarLink: result.htmlLink,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Google Calendar API Route Error:", error.message);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create calendar event. Check Google Calendar credentials.",
      },
      { status: 500 }
    );
  }
}
