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
            return NextResponse.json({ message: "If an account exists with this email, a reset code has been sent." }, { status: 200 });
        }

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000);

        await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            { $set: { resetOtp: otpCode, resetOtpExpires: expires } }
        );

        const emailResult = await sendEmail(
            email.toLowerCase(),
            "Password Reset Code",
            `<p>Your password reset code is: <b>${otpCode}</b>. It expires in 10 minutes.</p>`
        );

        if (!emailResult.sent && process.env.NODE_ENV !== "production") {
            console.info(`Password reset OTP for ${email.toLowerCase()}: ${otpCode}`);
        }

        return NextResponse.json({
            message: emailResult.sent
                ? "Reset code sent"
                : "If an account exists with this email, a reset code has been generated. Email delivery is not configured.",
        }, { status: 200 });
    } catch (err) {
        console.error("Forgot Password Error:", err.message);
        return NextResponse.json({ error: "Unable to process the reset request." }, { status: 500 });
    }
}
