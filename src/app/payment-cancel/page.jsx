import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen pt-32 px-6 flex items-center justify-center">
      <div className="max-w-lg w-full bg-white border border-border rounded-2xl p-10 text-center shadow-xl">
        <h1 className="text-3xl font-bold text-foreground mb-3">Payment cancelled</h1>
        <p className="text-muted-foreground mb-8">
          Your appointment is still saved. You can retry payment from your bookings page.
        </p>
        <Link href="/dashboard/appointment">
          <Button className="rounded-2xl h-12 px-8">Back to bookings</Button>
        </Link>
      </div>
    </div>
  );
}
