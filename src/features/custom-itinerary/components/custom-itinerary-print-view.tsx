/* eslint-disable @next/next/no-img-element */

import type { CustomItinerary } from "../custom-itinerary.types";

export function CustomItineraryPrintView({ itinerary }: { itinerary: CustomItinerary }) {
  const data = itinerary.data;
  const heroImage = itinerary.coverImageUrl || data.detailedItinerary.bannerImage;
  const hotelRows = data.hotelsOffered.rows.filter((row) => row.city || row.basic3Star || row.threeStar || row.basic4Star || row.fourStar);
  const contentSections = data.contentSections.filter((section) => section.title.trim() || section.contentHtml.trim());

  return (
    <article className="client-itinerary mx-auto max-w-5xl bg-white text-slate-900">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {heroImage ? <img src={heroImage} alt="" className="h-[320px] w-full object-cover" /> : null}
        <div className="p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">Custom Itinerary</p>
          <h1 className="mt-3 break-words text-4xl font-semibold leading-tight text-slate-950">{itinerary.title}</h1>
          <div className="mt-5 grid gap-3 text-sm text-slate-700 md:grid-cols-3">
            <Info label="Duration" value={itinerary.duration || "-"} />
            <Info label="Destination" value={itinerary.destinationCovered || "-"} />
            <Info label="Category" value={itinerary.category || "-"} />
          </div>
        </div>
      </section>

      <PrintSection title="Trip Overview">
        <p className="whitespace-pre-wrap leading-7 text-slate-700">{data.overview || itinerary.destinationCovered || "Overview details will be shared soon."}</p>
      </PrintSection>

      {data.tourHighlights.length ? (
        <PrintSection title="Tour Highlights">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="w-1/3 border-r border-slate-200 px-4 py-3">City</th>
                  <th className="px-4 py-3">Places to Visit</th>
                </tr>
              </thead>
              <tbody>
                {data.tourHighlights.map((highlight) => (
                  <tr key={highlight.id} className="border-t border-slate-200">
                    <td className="border-r border-slate-200 px-4 py-3 font-semibold">{highlight.city || "-"}</td>
                    <td className="px-4 py-3 text-slate-700">{highlight.placesToVisit || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PrintSection>
      ) : null}

      {data.detailedItinerary.days.length ? (
        <PrintSection title={data.detailedItinerary.heading || "Detailed Itinerary"}>
          <div className="space-y-6">
            {data.detailedItinerary.days.map((day) => (
              <section key={day.id} className="itinerary-day rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <div className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">{day.label || `DAY ${day.dayNumber}`}</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-2xl font-semibold text-slate-950">{day.title || `Day ${day.dayNumber}`}</h3>
                    {day.descriptionHtml ? <RichPrintContent html={day.descriptionHtml} /> : null}
                  </div>
                </div>
                {day.images.length ? (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {day.images.slice(0, 6).map((image, index) => (
                      <img key={`${day.id}-${index}`} src={image} alt="" className="h-52 w-full rounded-xl border border-slate-200 object-cover" />
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        </PrintSection>
      ) : null}

      {hotelRows.length ? (
        <PrintSection title={data.hotelsOffered.heading || "Hotels Offered"}>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="border-r border-slate-200 px-3 py-3">City</th>
                  <th className="border-r border-slate-200 px-3 py-3">Basic 3 Star</th>
                  <th className="border-r border-slate-200 px-3 py-3">3 Star</th>
                  <th className="border-r border-slate-200 px-3 py-3">Basic 4 Star</th>
                  <th className="px-3 py-3">4 Star</th>
                </tr>
              </thead>
              <tbody>
                {hotelRows.map((row) => (
                  <tr key={row.id} className="border-t border-slate-200">
                    <td className="border-r border-slate-200 px-3 py-3 font-semibold">{row.city || "-"}</td>
                    <td className="border-r border-slate-200 px-3 py-3">{row.basic3Star || "-"}</td>
                    <td className="border-r border-slate-200 px-3 py-3">{row.threeStar || "-"}</td>
                    <td className="border-r border-slate-200 px-3 py-3">{row.basic4Star || "-"}</td>
                    <td className="px-3 py-3">{row.fourStar || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PrintSection>
      ) : null}

      {contentSections.map((section) => (
        <PrintSection key={section.id} title={section.title}>
          {section.contentHtml ? <RichPrintContent html={section.contentHtml} /> : <p className="text-slate-600">No details added.</p>}
        </PrintSection>
      ))}

      <div className="grid gap-6 md:grid-cols-3">
        {data.inclusions.length ? <ListSection title="Inclusions" rows={data.inclusions} /> : null}
        {data.exclusions.length ? <ListSection title="Exclusions" rows={data.exclusions} /> : null}
        {data.terms.length ? <ListSection title="Terms" rows={data.terms} /> : null}
      </div>
    </article>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-xs uppercase tracking-[0.12em] text-slate-500">{label}</p><p className="mt-1 break-words font-semibold text-slate-900">{value}</p></div>;
}

function PrintSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="print-section mt-8 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="mb-4 text-2xl font-semibold text-slate-950">{title}</h2>{children}</section>;
}

function ListSection({ title, rows }: { title: string; rows: string[] }) {
  return <PrintSection title={title}><ul className="space-y-2 text-sm leading-6 text-slate-700">{rows.map((row) => <li key={row}>- {row}</li>)}</ul></PrintSection>;
}

function RichPrintContent({ html }: { html: string }) {
  return <div className="print-rich-content mt-3 max-w-none break-words text-[15px] leading-8 text-slate-800" dangerouslySetInnerHTML={{ __html: html }} />;
}
