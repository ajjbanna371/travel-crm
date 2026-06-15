import Image from "next/image";
import type { PublicPackage } from "../public.types";

export function PackageGalleryPublic({ pkg }: { pkg: PublicPackage }) {
  const images = pkg.gallery.length ? pkg.gallery.map((image) => image.imageUrl) : [pkg.imageUrl].filter(Boolean) as string[];
  if (!images.length) return null;
  return <div className="grid gap-3 md:grid-cols-4">{images.slice(0, 5).map((image, index) => <div key={image} className={`relative overflow-hidden rounded-2xl bg-muted ${index === 0 ? "aspect-[16/9] md:col-span-2 md:row-span-2 md:aspect-auto" : "aspect-[4/3]"}`}><Image src={image} alt={`${pkg.title} gallery`} fill className="object-cover transition duration-500 hover:scale-105" /></div>)}</div>;
}
