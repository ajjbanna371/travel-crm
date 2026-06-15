import type { PackageCardProps } from "@/components/cards/package-card";
import type { ItineraryCardProps } from "@/components/itinerary/itinerary-card";

export async function getPublicTravelMock() {
  const destinations = [
    {
      name: "Santorini",
      country: "Greece",
      image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=1200&auto=format&fit=crop"
    },
    {
      name: "Kyoto",
      country: "Japan",
      image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop"
    },
    {
      name: "Udaipur",
      country: "India",
      image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=1200&auto=format&fit=crop"
    }
  ];

  const packages: PackageCardProps[] = [
    {
      title: "Bali Luxe Escape",
      location: "Ubud and Nusa Dua",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1200&auto=format&fit=crop",
      duration: "6D / 5N",
      price: "₹84,999",
      rating: 4.9,
      tags: ["Couples", "Beach"]
    },
    {
      title: "Swiss Alpine Trail",
      location: "Lucerne and Interlaken",
      image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?q=80&w=1200&auto=format&fit=crop",
      duration: "8D / 7N",
      price: "₹2,18,000",
      rating: 4.8,
      tags: ["Luxury", "Rail"]
    },
    {
      title: "Rajasthan Heritage",
      location: "Jaipur, Jodhpur, Udaipur",
      image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1200&auto=format&fit=crop",
      duration: "7D / 6N",
      price: "₹58,500",
      rating: 4.7,
      tags: ["Culture", "Family"]
    }
  ];

  const itinerary: ItineraryCardProps[] = [
    { day: "Day 01", title: "Arrival and private transfer", location: "Denpasar", summary: "Guest reception, villa check-in, welcome dinner, and local SIM handover." },
    { day: "Day 02", title: "Curated island experience", location: "Ubud", summary: "Temple visit, rice terrace walk, coffee tasting, and sunset table reservation." },
    { day: "Day 03", title: "Beach club and leisure", location: "Nusa Dua", summary: "Flexible beach day with optional water sports and concierge support." }
  ];

  return { destinations, packages, itinerary };
}
