import { useQuery } from "@tanstack/react-query";
import AdvertisementCard from "../components/advertisements/AdvertisementCard";
import { advertisementService } from "../services/advertisementService";
import { useAuthStore } from "../store/authStore";

export default function SavedAdvertisementsPage() {
  const user = useAuthStore((state) => state.user);

  const {
    data: advertisements = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["savedAdvertisements"],
    queryFn: advertisementService.getSavedEntries,
    select: (entries) =>
      entries
        .map((entry) => (
          entry.advertisement
            ? {
                ...entry.advertisement,
                savedAdvertisementId: entry.savedAdvertisementId,
              }
            : null
        ))
        .filter(Boolean),
    enabled: !!user?.accountId,
  });

  if (isLoading) {
    return <section className="page">Laddar sparade annonser...</section>;
  }

  if (isError) {
    return (
      <section className="page">
        Kunde inte hämta sparade annonser.
      </section>
    );
  }

  return (
    <section className="page" style={{ display: "grid", gap: 24 }}>
      <h1 style={{ margin: 0 }}>Sparade annonser</h1>

      {advertisements.length === 0 ? (
        <p style={{ color: "#9ca3af" }}>
          Inga sparade annonser existerar!
        </p>
      ) : (
        <div className="grid">
          {advertisements.map((advertisement) => (
            <AdvertisementCard
              key={advertisement.advertisementId}
              advertisement={advertisement}
              isSaved
            />
          ))}
        </div>
      )}
    </section>
  );
}
