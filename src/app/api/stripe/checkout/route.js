import { headers } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import mongoose from "mongoose";

export async function POST(req) {
  try {
    if (!isStripeConfigured()) {
      return Response.json(
        { error: "Payments are not configured. Set STRIPE_SECRET_KEY in the environment." },
        { status: 503 }
      );
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return Response.json({ error: "Please sign in to pay for this appointment." }, { status: 401 });
    }

    const { appointmentId } = await req.json();
    if (!appointmentId || !mongoose.Types.ObjectId.isValid(appointmentId)) {
      return Response.json({ error: "Invalid appointment." }, { status: 400 });
    }

    await connectDB();
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return Response.json({ error: "Appointment not found." }, { status: 404 });
    }

    if (appointment.userEmail !== session.user.email && appointment.patientEmail !== session.user.email) {
      return Response.json({ error: "You cannot pay for this appointment." }, { status: 403 });
    }

    const fee = Number(appointment.fee) || 0;
    if (fee <= 0) {
      return Response.json({ error: "This appointment does not require payment." }, { status: 400 });
    }

    const headerList = await headers();
    const origin = headerList.get("origin") || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const stripe = getStripe();

    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: appointment.patientEmail,
      line_items: [
        {
          price_data: {
            currency: "bdt",
            product_data: {
              name: `Appointment with ${appointment.doctorName}`,
            },
            unit_amount: Math.round(fee * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/payment-success?appointmentId=${appointment._id}`,
      cancel_url: `${origin}/payment-cancel?appointmentId=${appointment._id}`,
      metadata: {
        appointmentId: appointment._id.toString(),
      },
    });

    appointment.stripeSessionId = checkoutSession.id;
    await appointment.save();

    return Response.json({ url: checkoutSession.url }, { status: 200 });
  } catch (error) {
    console.error("Stripe Checkout Error:", error.message);
    return Response.json({ error: "Payment could not be started." }, { status: 500 });
  }
}
