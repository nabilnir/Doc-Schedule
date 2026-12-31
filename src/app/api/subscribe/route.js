import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Please login first!" }, { status: 401 });
    }

    await connectDB();

    const body = await req.json();
    const { planType } = body;
    const allowedPlans = ["free", "monthly", "yearly"];

    if (!planType || !allowedPlans.includes(planType)) {
      return NextResponse.json({ success: false, error: "Invalid plan." }, { status: 400 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      session.user.id,
      { planType, planStartDate: new Date() },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: { planType: updatedUser.planType } });
  } catch (error) {
    console.error("API ROUTE ERROR:", error.message);
    return NextResponse.json({ success: false, error: "Unable to update subscription." }, { status: 500 });
  }
}
