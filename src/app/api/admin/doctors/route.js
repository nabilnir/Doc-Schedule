import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import Doctor from "@/models/Doctor";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const doctors = await Doctor.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ doctors: JSON.parse(JSON.stringify(doctors)) });
  } catch (error) {
    console.error("Admin doctors error:", error.message);
    return NextResponse.json({ error: "Unable to load doctors." }, { status: 500 });
  }
}
