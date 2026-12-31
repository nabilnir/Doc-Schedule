import connectDB from "@/lib/mongodb";
import Notification from "@/models/Notification";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ count: 0 }, { status: 401 });
    }

    await connectDB();
    const unreadCount = await Notification.countDocuments({
      userEmail: session.user.email,
      isRead: false,
    });
    return NextResponse.json({ count: unreadCount });
  } catch (error) {
    return NextResponse.json({ count: 0 }, { status: 500 });
  }
}
