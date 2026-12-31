import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Doctor from "@/models/Doctor";
import Appointment from "@/models/Appointment";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();

        const [
            patientsCount,
            doctorsCount,
            appointmentsCount,
            pendingAppointments,
            completedAppointments,
            cancelledAppointments,
            paidAppointments,
            paidAppointmentsDocs,
        ] = await Promise.all([
            User.countDocuments({ role: "patient" }),
            Doctor.countDocuments({}),
            Appointment.countDocuments({}),
            Appointment.countDocuments({ status: "pending" }),
            Appointment.countDocuments({ status: "completed" }),
            Appointment.countDocuments({ status: "cancelled" }),
            Appointment.countDocuments({ paymentStatus: "paid" }),
            Appointment.find({ paymentStatus: "paid" }).select("fee").lean(),
        ]);

        const totalRevenue = paidAppointmentsDocs.reduce((sum, item) => sum + (Number(item.fee) || 0), 0);

        return NextResponse.json({
            totalPatients: patientsCount,
            totalDoctors: doctorsCount,
            totalAppointments: appointmentsCount,
            totalRevenue,
            pendingAppointments,
            completedAppointments,
            cancelledAppointments,
            paidAppointments,
        }, { status: 200 });
    } catch (error) {
        console.error("Error fetching admin stats:", error.message);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
