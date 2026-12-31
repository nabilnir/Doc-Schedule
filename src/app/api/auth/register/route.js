import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendEmail, isEmailConfigured } from "@/lib/mail";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { fullName, email, phone, password, role } = body;

        if (!fullName || !email || !password) {
            return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
        }

        const allowedRoles = ["patient", "doctor"];
        const assignedRole = allowedRoles.includes(role) ? role : "patient";

        await connectDB();

        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return NextResponse.json({ error: "Email already exists" }, { status: 409 });
        }

        const otpCode = generateOtp();

        let firebaseUid = null;
        if (isFirebaseConfigured()) {
            try {
                const auth = getFirebaseAuth();
                const fbUser = await createUserWithEmailAndPassword(auth, email, password);
                await updateProfile(fbUser.user, { displayName: fullName });
                firebaseUid = fbUser.user.uid;
            } catch (fbErr) {
                console.error("Firebase registration skipped:", fbErr.message);
            }
        }

        await User.create({
            fullName,
            email: email.toLowerCase(),
            phone: phone || "",
            password,
            role: assignedRole,
            provider: "credentials",
            firebaseUid,
            otp: otpCode,
            isVerified: false,
        });

        const emailResult = await sendEmail(
            email.toLowerCase(),
            "Verify Your DocSchedule Account",
            `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px;">
            <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Account Verification</h2>
            <p>Dear ${fullName},</p>
            <p>Please use the following verification code to complete your registration:</p>
            <div style="background-color: #f4f7f6; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
                <span style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #2c3e50;">${otpCode}</span>
            </div>
            <p>If you did not request this code, you can safely ignore this email.</p>
        </div>
    `
        );

        if (!emailResult.sent && process.env.NODE_ENV !== "production") {
            console.info(`Registration OTP for ${email.toLowerCase()}: ${otpCode}`);
        }

        if (!emailResult.sent && process.env.NODE_ENV === "production" && !isEmailConfigured()) {
            return NextResponse.json({
                message: "Account created, but email delivery is not configured. Contact support to verify your account.",
                emailConfigured: false,
            }, { status: 201 });
        }

        return NextResponse.json({
            message: emailResult.sent ? "OTP sent" : "Account created. Email delivery is unavailable in this environment.",
            emailConfigured: emailResult.sent,
        }, { status: 201 });
    } catch (err) {
        console.error("Registration error:", err.message);
        return NextResponse.json({ error: "Unable to register right now. Please try again." }, { status: 500 });
    }
}
