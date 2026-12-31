import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function PaymentSuccessPage({ searchParams }) {
  const params = await searchParams;
  const appointmentId = params?.appointmentId;

  return (
    <div className="min-h-screen pt-32 px-6 flex items-center justify-center">
      <div className="max-w-lg w-full bg-white border border-slate-100 rounded-[32px] p-10 text-center shadow-xl">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">Payment received</h1>
        <p className="text-slate-500 mb-8">
          Your appointment payment was submitted. If Stripe is configured, the booking will be marked as paid after the webhook confirms it.
        </p>
        {appointmentId && (
          <p className="text-xs text-slate-400 mb-6">Appointment ID: {appointmentId}</p>
        )}
        <Link href="/dashboard/appointment">
          <Button className="rounded-2xl h-12 px-8">View my bookings</Button>
        </Link>
      </div>
    </div>
  );
}
