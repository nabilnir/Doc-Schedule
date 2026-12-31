import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { fullName, email, phone, image } = body;

        await connectDB();

        const user = await User.findOne({ email: session.user.email });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        if (email && email.toLowerCase() !== user.email) {
            const existingUser = await User.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                return NextResponse.json({ error: "Email already in use" }, { status: 400 });
            }
            user.email = email.toLowerCase();
        }

        if (fullName) {
            user.fullName = fullName;
        }
        if (phone) {
            user.phone = phone;
        }
        if (image !== undefined) {
            user.image = image;
        }

        await user.save();

        return NextResponse.json({
            message: "Profile updated successfully",
            user: {
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                image: user.image
            }
        }, { status: 200 });
    } catch (error) {
        console.error("Update Profile Error:", error.message);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
