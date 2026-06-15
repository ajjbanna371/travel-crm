import Image from "next/image";
import { Clock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";

export type PackageCardProps = {
  title: string;
  location: string;
  image: string;
  duration: string;
  price: string;
  rating: number;
  tags: string[];
};

export function PackageCard({ title, location, image, duration, price, rating, tags }: PackageCardProps) {
  return (
    <article className="group overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={image} alt={title} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(min-width: 1024px) 25vw, 100vw" />
      </div>
      <div className="space-y-4 p-4">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading text-base font-semibold">{title}</h3>
            <span className="inline-flex items-center gap-1 text-sm font-semibold">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {rating}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{location}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <StatusBadge key={tag} tone="info">
              {tag}
            </StatusBadge>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {duration}
          </span>
          <span className="font-heading text-lg font-semibold">{price}</span>
        </div>
        <Button className="w-full">View package</Button>
      </div>
    </article>
  );
}
