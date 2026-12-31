import connectDB from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import DoctorFilter from "@/components/doctor/doctor-filter";
import Image from "next/image";
import PaginationControls from "@/components/doctor/pagination-controls";
import { Suspense } from "react";
import { getSafeImageSrc } from "@/lib/images";

export default async function AllDoctorPage({ searchParams }) {
  try {
    await connectDB();

    const params = await searchParams;
    const search = params?.search || "";
    const category = params?.category || "";

    const page = Number(params?.page) || 1;
    const limit = 8;
    const skip = (page - 1) * limit;

    let query = {};
    if (search.trim() !== "") {
      query.name = { $regex: search, $options: "i" };
    }
    if (category && category !== "all" && category.trim() !== "") {
      query.specialty = { $regex: `^${category}$`, $options: "i" };
    }

    const [rawDoctors, totalDoctors] = await Promise.all([
      Doctor.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Doctor.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalDoctors / limit);
    const doctors = JSON.parse(JSON.stringify(rawDoctors));

    return (
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-28 md:px-6">
        <div className="mb-8">
          <h1 className="mb-2">Find a doctor</h1>
          <p className="max-w-[52ch] text-muted-foreground">
            Compare specialties, fees, and early time slots, then open a profile to book.
          </p>
        </div>

        <Suspense fallback={<div className="mb-8 h-24 rounded-xl bg-muted" />}>
          <DoctorFilter />
        </Suspense>

        {doctors && doctors.length > 0 ? (
          <>
            <div className="space-y-4">
              {doctors.map((doc) => {
                const slots = (doc.time_slots || []).slice(0, 3);
                return (
                  <article
                    key={doc._id}
                    className="hover-lift flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-center md:p-5"
                  >
                    <div className="relative h-28 w-full overflow-hidden rounded-xl bg-muted md:h-28 md:w-28 md:shrink-0">
                      <Image
                        src={getSafeImageSrc(doc.image)}
                        alt={doc.name || "Doctor"}
                        fill
                        className="object-cover object-top"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="font-heading text-xl font-semibold tracking-tight">{doc.name}</h2>
                      <p className="text-sm font-medium text-primary">{doc.specialty}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {[doc.designation, doc.hospital, doc.experience].filter(Boolean).join(" · ")}
                      </p>
                      {slots.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {slots.map((slot) => (
                            <span key={slot} className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium tabular text-foreground">
                              {slot}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 md:flex-col md:items-end">
                      <p className="font-heading text-xl font-semibold tabular">৳ {doc.fee}</p>
                      <Link href={`/all-doctors/${doc._id}`}>
                        <Button>View profile</Button>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-8">
              <Suspense fallback={null}>
                <PaginationControls
                  currentPage={page}
                  totalPages={totalPages}
                />
              </Suspense>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <h2 className="mb-2 font-heading text-2xl font-semibold">No doctors found</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Try another name or specialty, or clear the current filters.
            </p>
            <Link href="/all-doctors">
              <Button variant="outline">Clear filters</Button>
            </Link>
          </div>
        )}
      </div>
    );
  } catch (error) {
    if (error?.digest === "DYNAMIC_SERVER_USAGE") {
      throw error;
    }
    console.error("Fetch Error:", error.message);
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="mb-3 font-heading text-2xl font-semibold">Doctors could not be loaded</h1>
          <p className="mb-6 text-muted-foreground">
            Please try again in a moment. If this continues, refresh the page.
          </p>
          <Link href="/all-doctors">
            <Button>Retry</Button>
          </Link>
        </div>
      </div>
    );
  }
}
