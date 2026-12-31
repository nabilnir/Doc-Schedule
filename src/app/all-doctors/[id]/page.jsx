import connectDB from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import { notFound } from "next/navigation";
import BookingSystem from "@/components/appointment/booking-system";
import Image from "next/image";
import mongoose from "mongoose";
import { getSafeImageSrc } from "@/lib/images";

export default async function DoctorDetails({ params }) {
  await connectDB();
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return notFound();
  }

  const rawDoctor = await Doctor.findById(id).lean();

  if (!rawDoctor) return notFound();

  const doctor = JSON.parse(JSON.stringify(rawDoctor));

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 pt-28 md:px-6 md:pb-16">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-28 w-28 overflow-hidden rounded-2xl bg-muted">
                {doctor.image ? (
                  <Image
                    src={getSafeImageSrc(doctor.image)}
                    alt={doctor.name}
                    fill
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-heading text-3xl font-semibold text-primary">
                    {doctor.name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h1 className="mb-1 text-[clamp(28px,4vw,40px)]">{doctor.name}</h1>
                <p className="font-medium text-primary">{doctor.specialty}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {[doctor.designation, doctor.hospital, doctor.experience].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 font-heading text-2xl font-semibold">Professional info</h2>
            <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <div>
                <dt className="font-medium text-foreground">Designation</dt>
                <dd>{doctor.designation || "—"}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Education</dt>
                <dd>{doctor.education || "—"}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Hospital</dt>
                <dd>{doctor.hospital || "—"}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Experience</dt>
                <dd>{doctor.experience || "—"}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Email</dt>
                <dd>{doctor.email || "—"}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Phone</dt>
                <dd>{doctor.phone || "—"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-2 font-heading text-2xl font-semibold">Consultation fee</h2>
            <p className="font-heading text-3xl font-semibold tabular">৳ {doctor.fee}</p>
            <p className="mt-1 text-sm text-muted-foreground">Shown before you confirm the appointment.</p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
            <h2 className="mb-1 font-heading text-2xl font-semibold">Book a visit</h2>
            <p className="mb-4 text-sm text-muted-foreground">Clinic time (Asia/Dhaka)</p>
            <BookingSystem doctor={doctor} />
          </section>
        </aside>
      </div>
    </div>
  );
}
