import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendEmail } from "@/lib/mail";

export async function POST(request) {
    try {
        const { email } = await request.json();
        if (!email) {
            return NextResponse.json({ error: "Email is required." }, { status: 400 });
        }

        await connectDB();

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        if (user.isVerified) {
            return NextResponse.json({ error: "User is already verified" }, { status: 400 });
        }

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

        await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            { $set: { otp: otpCode } }
        );

        const emailResult = await sendEmail(
            email.toLowerCase(),
            "Verify Your DocSchedule Account",
            `<p>Your verification code is: <b>${otpCode}</b>.</p>`
        );

        if (!emailResult.sent && process.env.NODE_ENV !== "production") {
            console.info(`Registration OTP for ${email.toLowerCase()}: ${otpCode}`);
        }

        return NextResponse.json({
            message: emailResult.sent ? "OTP resent successfully" : "A new code was generated. Email delivery is not configured.",
        }, { status: 200 });
    } catch (err) {
        console.error("Resend OTP Error:", err.message);
        return NextResponse.json({ error: "Unable to resend the verification code." }, { status: 500 });
    }
}
