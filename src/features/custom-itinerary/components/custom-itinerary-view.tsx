/* eslint-disable @next/next/no-img-element */

import { CalendarDays, Clock, MapPin, Pencil, Tags } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomItineraryPdfDownloadButton } from "./custom-itinerary-pdf-download-button";
import type { CustomItinerary, SimilarCustomItinerary } from "../custom-itinerary.types";

export function CustomItineraryView({ itinerary, similarItineraries = [] }: { itinerary: CustomItinerary; similarItineraries?: SimilarCustomItinerary[] }) {
  const data = itinerary.data;
  const heroImage = itinerary.coverImageUrl || data.detailedItinerary.bannerImage;
  const completeHotelRows = data.hotelsOffered.rows.filter((row) => row.city || row.basic3Star || row.threeStar || row.basic4Star || row.fourStar);
  const contentSections = data.contentSections.filter((section) => section.title.trim() || section.contentHtml.trim());

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <section className="relative min-h-[420px] bg-slate-900">
        {heroImage ? <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/20" />
        <div className="relative flex min-h-[420px] flex-col justify-end p-6 text-white md:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <StatusBadge>{itinerary.status}</StatusBadge>
            {itinerary.category ? <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">{itinerary.category}</span> : null}
          </div>
          <h1 className="max-w-5xl break-words font-heading text-3xl font-semibold md:text-5xl">{itinerary.title}</h1>
          <p className="mt-4 max-w-4xl break-words text-sm leading-6 text-white/85 md:text-base">{itinerary.destinationCovered || "Destination details will be added soon."}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/agency/custom-itineraries/${itinerary.id}/edit`}>
              <Button variant="secondary"><Pencil className="h-4 w-4" /> Edit</Button>
            </Link>
            <CustomItineraryPdfDownloadButton id={itinerary.id} />
          </div>
        </div>
      </section>

      <div className="grid min-w-0 gap-8 bg-slate-50 p-4 md:p-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0 space-y-8">
          <section className="rounded-xl border bg-white p-5">
            <h2 className="font-heading text-2xl font-semibold text-slate-800">Trip Overview</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{data.overview || itinerary.destinationCovered || "Overview details will be added in edit mode."}</p>
          </section>

          {data.tourHighlights.length ? (
            <ProposalTable title="Tour Highlights">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="w-1/4 border-r px-4 py-3 font-semibold">City</th>
                  <th className="px-4 py-3 font-semibold">Places to visit</th>
                </tr>
              </thead>
              <tbody>
                {data.tourHighlights.map((highlight) => (
                  <tr key={highlight.id} className="border-b last:border-b-0">
                    <td className="border-r px-4 py-3 align-top font-semibold text-slate-900">{highlight.city || "-"}</td>
                    <td className="px-4 py-3 align-top text-slate-700">{highlight.placesToVisit || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </ProposalTable>
          ) : null}

          {data.detailedItinerary.days.length ? (
            <section className="rounded-xl border bg-white p-5">
              <h2 className="text-center font-heading text-2xl font-semibold text-slate-800">{data.detailedItinerary.heading || "Detailed Itinerary"}</h2>
              <div className="mt-6 space-y-6">
                {data.detailedItinerary.days.map((day) => (
                  <article key={day.id} className="grid min-w-0 gap-4 rounded-xl border bg-white p-4 md:grid-cols-[120px_minmax(0,1fr)]">
                    <div>
                      <div className="rounded-lg bg-orange-500 px-3 py-2 text-center text-sm font-semibold text-white">{day.label || `DAY ${day.dayNumber}`}</div>
                    </div>
                    <div className="min-w-0">
                      <h3 className="break-words font-heading text-xl font-semibold text-slate-900">{day.title || `Day ${day.dayNumber}`}</h3>
                      {day.descriptionHtml ? <RichContent html={day.descriptionHtml} /> : null}
                      {day.images.length ? (
                        <div className="mt-5 flex max-w-full gap-2 overflow-x-auto pb-2">
                          {day.images.map((image, index) => (
                            <img
                              key={`${day.id}-${index}`}
                              src={image}
                              alt=""
                              className="h-36 w-[220px] shrink-0 rounded-lg object-cover md:w-[260px]"
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {completeHotelRows.length ? (
            <ProposalTable title={data.hotelsOffered.heading || "Hotels Offered"} minWidth="920px">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="border-r px-4 py-3 font-semibold">City</th>
                  <th className="border-r px-4 py-3 font-semibold">Basic 3 Star</th>
                  <th className="border-r px-4 py-3 font-semibold">3 Star</th>
                  <th className="border-r px-4 py-3 font-semibold">Basic 4 Star</th>
                  <th className="px-4 py-3 font-semibold">4 Star</th>
                </tr>
              </thead>
              <tbody>
                {completeHotelRows.map((row) => (
                  <tr key={row.id} className="border-b last:border-b-0">
                    <td className="border-r px-4 py-3 font-semibold text-slate-900">{row.city || "-"}</td>
                    <td className="border-r px-4 py-3">{row.basic3Star || "-"}</td>
                    <td className="border-r px-4 py-3">{row.threeStar || "-"}</td>
                    <td className="border-r px-4 py-3">{row.basic4Star || "-"}</td>
                    <td className="px-4 py-3">{row.fourStar || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </ProposalTable>
          ) : null}

          {contentSections.length ? (
            <section className="space-y-6 rounded-xl border bg-white p-5">
              {contentSections.map((section) => (
                <article key={section.id} className="proposal-section">
                  <h2 className="font-heading text-2xl font-semibold text-slate-800">{section.title}</h2>
                  {section.contentHtml ? <RichContent html={section.contentHtml} /> : <p className="mt-3 text-sm text-slate-500">No details added.</p>}
                </article>
              ))}
            </section>
          ) : null}
        </main>

        <aside className="min-w-0 space-y-4 xl:sticky xl:top-20 xl:self-start">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="font-semibold text-slate-900">Itinerary Details</p>
            <dl className="mt-4 space-y-3 text-sm">
              <InfoRow icon={<Clock className="h-4 w-4" />} label="Duration" value={itinerary.duration || "-"} />
              <InfoRow icon={<Tags className="h-4 w-4" />} label="Category" value={itinerary.category || "-"} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Destination" value={itinerary.destinationCovered || "-"} />
              <InfoRow icon={<CalendarDays className="h-4 w-4" />} label="Detailed days" value={data.detailedItinerary.days.length} />
            </dl>
          </div>
          <SimilarTourPackages packages={similarItineraries} category={itinerary.category} />
        </aside>
      </div>
    </div>
  );
}

function ProposalTable({ title, minWidth = "680px", children }: { title: string; minWidth?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm text-slate-700" style={{ minWidth }}>
          <caption className="border-b px-4 py-4 text-center font-heading text-2xl font-semibold text-slate-800">{title}</caption>
          {children}
        </table>
      </div>
    </section>
  );
}

function RichContent({ html }: { html: string }) {
  return (
    <div
      className="prose prose-slate mt-3 max-w-none break-words text-[15px] leading-8 text-slate-800 [&_h1]:font-heading [&_h2]:font-heading [&_h3]:font-heading [&_li]:my-2 [&_ul]:pl-6"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="mt-0.5 text-primary">{icon}</dt>
      <dd className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="break-words font-medium text-slate-800">{value}</p>
      </dd>
    </div>
  );
}

function SimilarTourPackages({ packages, category }: { packages: SimilarCustomItinerary[]; category?: string | null }) {
  const visiblePackages = packages.slice(0, 5);

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="font-heading text-xl font-semibold text-slate-900">Similar Tour Packages</h2>
      <div className="mt-4 border-t border-slate-300" />
      {visiblePackages.length ? (
        <div className="divide-y">
          {visiblePackages.map((item, index) => (
            <Link
              key={item.id}
              href={`/agency/custom-itineraries/${item.id}`}
              className={`grid grid-cols-[82px_1fr] gap-3 px-2 py-4 transition hover:bg-slate-50 ${index === 0 ? "bg-slate-100" : ""}`}
            >
              {item.coverImageUrl ? (
                <img src={item.coverImageUrl} alt="" className="h-20 w-20 rounded-sm object-cover" />
              ) : (
                <div className="h-20 w-20 rounded-sm bg-slate-400" />
              )}
              <div className="min-w-0 self-center">
                <p className="line-clamp-2 font-heading text-base font-semibold leading-snug text-slate-800">{item.title}</p>
                <p className="mt-2 text-sm text-slate-500">{formatDate(item.updatedAt ?? item.createdAt)}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
          {category ? "No similar tour packages found in this category." : "Add a category to show similar tour packages."}
        </p>
      )}
    </section>
  );
}

function formatDate(value: Date | string | null) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date);
}
