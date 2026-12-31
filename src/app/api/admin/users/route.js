import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");
    const query = role ? { role } : {};

    await connectDB();
    const users = await User.find(query)
      .select("fullName email phone role isVerified isBlocked createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ users: JSON.parse(JSON.stringify(users)) });
  } catch (error) {
    console.error("Admin users error:", error.message);
    return NextResponse.json({ error: "Unable to load users." }, { status: 500 });
  }
}
