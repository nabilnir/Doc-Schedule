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
    <div className="max-w-5xl mx-auto pt-28 p-6 md:p-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 bg-slate-50 p-6 rounded-2xl border">
          <div className="w-32 h-32 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-[#7BA1C7] relative overflow-hidden ring-4 ring-slate-50">
            {doctor.image ? (
              <Image
                src={getSafeImageSrc(doctor.image)}
                alt={doctor.name}
                fill
                className="object-cover object-top"
              />
            ) : (
              doctor.name.charAt(0)
            )}
          </div>
          <h2 className="text-2xl font-bold text-center text-slate-900">{doctor.name}</h2>
          <p className="text-center text-[#7BA1C7] font-medium">{doctor.specialty}</p>
          <div className="mt-6 space-y-3 text-sm">
            <p>
              <strong>Email:</strong> {doctor.email}
            </p>
            <p>
              <strong>Phone:</strong> {doctor.phone}
            </p>
            <p>
              <strong>Fee:</strong> ৳ {doctor.fee}
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
          <section>
            <h3 className="text-xl font-bold border-b pb-2">
              Professional Info
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-2 text-slate-600">
              <p>
                <strong>Designation:</strong> {doctor.designation}
              </p>
              <p>
                <strong>Education:</strong> {doctor.education}
              </p>
              <p>
                <strong>Current Hospital:</strong> {doctor.hospital}
              </p>
              <p>
                <strong>Experience:</strong> {doctor.experience}
              </p>
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl border shadow-sm">
            <h3 className="text-xl font-bold mb-4">Book Your Appointment</h3>
            <BookingSystem doctor={doctor} />
          </section>
        </div>
      </div>
    </div>
  );
}
