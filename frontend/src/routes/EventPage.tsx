import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, endpoints } from "../lib/api";
import type { TMEvent } from "../lib/types";
import { useFavorites } from "../lib/useFavorites";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";

type SpotifyArtist = {
  id?: string;
  name?: string;
  images?: { url?: string }[];
  followers?: { total?: number };
  popularity?: number;
  genres?: string[];
  external_urls?: { spotify?: string };
};

type SpotifyAlbum = {
  id: string;
  name?: string;
  images?: { url?: string }[];
  release_date?: string;
  external_urls?: { spotify?: string };
};

function StatusPill({ code }: { code?: string }) {
  const label = (code || "").replace(/_/g, " ").toLowerCase();
  const color =
    code === "onsale"
      ? "bg-green-600"
      : code === "offsale"
      ? "bg-red-600"
      : "bg-gray-600";
  return (
    <span
      className={`inline-block rounded-full px-2 py-[2px] text-xs text-white ${color}`}
    >
      {label || "—"}
    </span>
  );
}

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { ids, toggle } = useFavorites();

  const [event, setEvent] = useState<TMEvent | null>(null);
  const [artist, setArtist] = useState<SpotifyArtist | null>(null);
  const [albums, setAlbums] = useState<SpotifyAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [artistLoading, setArtistLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await api<TMEvent>(endpoints.eventById(id!));
        setEvent(data);
      } catch (e: any) {
        if (String(e.message).includes("429")) {
          console.warn("Rate-limited by Ticketmaster, retrying...");
          setTimeout(async () => {
            try {
              const data = await api<TMEvent>(endpoints.eventById(id!));
              setEvent(data);
              setErr(null);
            } catch {
              setErr("Ticketmaster rate limit hit — please wait a few seconds and try again.");
            }
          }, 2000);
        } else {
          setErr(e.message || "Failed to load event");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleArtistTab = async () => {
    if (artist || artistLoading) return;
    try {
      setArtistLoading(true);
      if (event?.classifications?.[0]?.segment?.name !== "Music") return;

      const artistName = event?._embedded?.attractions?.[0]?.name;
      if (!artistName) return;

      const a = await api<any>(endpoints.spotifyArtist(artistName));
      if (a?.artist) {
        setArtist({
          id: a.artist.id,
          name: a.artist.name,
          images: a.artist.image ? [{ url: a.artist.image }] : [],
          followers: { total: a.artist.followers },
          popularity: a.artist.popularity,
          external_urls: { spotify: a.artist.spotify_url },
        });
      }
      const validAlbums =
        Array.isArray(a?.albums) && a.albums.length > 0
          ? a.albums.map((al: any) => ({
              id: al.id,
              name: al.name,
              images: al.image ? [{ url: al.image }] : [],
              release_date: al.release_date,
              external_urls: { spotify: al.spotify_url },
            }))
          : [];
      setAlbums(validAlbums);
    } catch (err) {
      console.error("Error fetching Spotify data:", err);
      setArtist(null);
      setAlbums([]);
    } finally {
      setArtistLoading(false);
    }
  };

  const when = useMemo(() => {
    const d = event?.dates?.start?.localDate || "";
    const t = event?.dates?.start?.localTime || "";
    return [d, t && t.slice(0, 5)].filter(Boolean).join(", ") || "—";
  }, [event]);

  const venue = event?._embedded?.venues?.[0];
  const seatUrl = event?.seatmap?.staticUrl;
  const isFav = event?.id ? ids.has(event.id) : false;

  if (loading) return <div className="p-6 text-black">Loading event...</div>;
  if (err || !event)
    return (
      <div className="p-6 text-black">
  <div className="text-red-600 mb-2">Error loading event.</div>
  <div className="text-sm text-gray-600">{err}</div>
</div>
    );

  return (
    <div className="px-6 py-8 bg-white text-black min-h-screen">
      {/* Back */}
      <div className="mb-4">
        <button
          onClick={() =>
            window.history.length > 1 ? navigate(-1) : navigate("/")
          }
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Search
        </button>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header row with title and buttons */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
          <h2 className="text-2xl sm:text-3xl font-semibold mb-2 sm:mb-0">
            {event.name}
          </h2>
          <div className="flex items-center gap-3">
            {/* Favorite */}
            <button
              aria-label={isFav ? "Remove favorite" : "Add favorite"}
              onClick={() => toggle(event)}
              className={`flex items-center justify-center h-10 w-10 rounded-full border transition ${
  isFav
    ? "border-red-400 bg-red-100 text-red-500"
    : "border-gray-300 bg-white hover:bg-gray-100"
}`}
            >
              {isFav ? "❤️" : "🤍"}
            </button>
            {/* Buy Tickets */}
            {event.url && (
              <a
  href={event.url}
  target="_blank"
  rel="noreferrer"
  className="rounded-full bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 transition"
>
  Buy Tickets ↗
</a>

            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="info">
          <TabsList className="flex bg-gray-400 rounded-lg overflow-hidden mb-5 border border-gray-500">
  <TabsTrigger
    value="info"
    className="flex-1 py-2 text-sm font-medium !text-black hover:bg-gray-500 data-[state=active]:bg-gray-600 data-[state=active]:!text-black transition-colors"
  >
    Info
  </TabsTrigger>

  <div onClick={handleArtistTab} className="flex-1">
    <TabsTrigger
      value="artist"
      disabled={event?.classifications?.[0]?.segment?.name !== 'Music'}
      className="w-full py-2 text-sm font-medium !text-black hover:bg-gray-500 data-[state=active]:bg-gray-600 data-[state=active]:!text-black transition-colors"
    >
      Artist
    </TabsTrigger>
  </div>

  <TabsTrigger
    value="venue"
    className="flex-1 py-2 text-sm font-medium !text-black hover:bg-gray-500 data-[state=active]:bg-gray-600 data-[state=active]:!text-black transition-colors"
  >
    Venue
  </TabsTrigger>
</TabsList>


          {/* Info Tab */}
          <TabsContent value="info">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 flex flex-col lg:flex-row gap-6 shadow-sm">
              <div className="flex-1 space-y-2">
                <p>
                  <span className="font-semibold">Date:</span>{" "}
                  <span className="opacity-90">{when}</span>
                </p>
                {event?._embedded?.attractions && (
                  <p>
                    <span className="font-semibold">Artist/Team:</span>{" "}
                    {event._embedded.attractions.map((a) => a.name).join(", ")}
                  </p>
                )}
                {venue?.name && (
                  <p>
                    <span className="font-semibold">Venue:</span>{" "}
                    {venue.name}
                  </p>
                )}
                {event.classifications?.[0]?.genre?.name && (
                  <p>
                    <span className="font-semibold">Genres:</span>{" "}
                    {[
                      event.classifications?.[0]?.segment?.name,
                      event.classifications?.[0]?.genre?.name,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-semibold">Ticket Status:</span>
                  <StatusPill code={event?.dates?.status?.code} />
                </div>

                {/* Share */}
                {event.url && (
                  <div className="pt-5">
                    <div className="font-semibold mb-1">Share</div>
                    <div className="flex gap-2">
                      <a
                        className="h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                        target="_blank"
                        rel="noreferrer"
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                          event.url
                        )}`}
                      >
                        <span className="text-sm text-black">f</span>
                      </a>
                      <a
                        className="h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                        target="_blank"
                        rel="noreferrer"
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                          event.url
                        )}&text=${encodeURIComponent(event.name || "")}`}
                      >
                        <span className="text-sm text-black">x</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Seatmap */}
              {seatUrl && (
                <div className="flex justify-center lg:w-[45%]">
                  <img
                    src={seatUrl}
                    alt="Seatmap"
                    className="rounded-xl border border-gray-200 object-contain"
                  />
                </div>
              )}
            </div>
          </TabsContent>

          {/* Artist Tab */}
          <TabsContent value="artist">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              {artistLoading ? (
                <div className="flex flex-col items-center text-gray-400">
                  <div className="h-10 w-10 animate-spin border-4 border-gray-600 border-t-transparent rounded-full mb-3"></div>
                  <p>Loading artist info...</p>
                </div>
              ) : !artist ? (
                <p className="opacity-80">No artist information available.</p>
              ) : (
                <>
                  <div className="flex gap-4 mb-4">
                    {artist.images?.[0]?.url && (
                      <img
                        src={artist.images[0].url}
                        alt={artist.name}
                        className="h-24 w-24 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <h3 className="text-lg font-semibold">{artist.name}</h3>
                      <p className="text-sm opacity-80">
                        Followers:{" "}
                        {artist.followers?.total?.toLocaleString() ?? "—"} | Popularity:{" "}
                        {artist.popularity ?? "—"}%
                      </p>
                      {artist.external_urls?.spotify && (
                        <a
                          href={artist.external_urls.spotify}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block mt-2 text-sm text-blue-600 hover:underline"
                        >
                          Open on Spotify ↗
                        </a>
                      )}
                    </div>
                  </div>

                  {albums.length > 0 ? (
                    <>
                      <h4 className="text-base font-semibold mb-3">Albums</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {albums.map((album) => (
                          <a
                            key={album.id}
                            href={album.external_urls?.spotify}
                            target="_blank"
                            rel="noreferrer"
                           className="group rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition overflow-hidden"
                          >
                            {album.images?.[0]?.url && (
                              <img
                                src={album.images[0].url}
                                alt={album.name}
                                className="h-36 w-full object-cover"
                              />
                            )}
                            <div className="p-3">
                              <div className="text-sm font-medium">
                                {album.name}
                              </div>
                              <div className="text-xs opacity-70">
                                {album.release_date}
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="opacity-80 mt-3">
                      No albums found with Spotify links.
                    </p>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="venue">
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    {!venue ? (
      <p className="opacity-80">No venue data.</p>
    ) : (
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* LEFT COLUMN — Venue Image */}
        {venue.images?.[0]?.url && (
          <div className="lg:w-[40%] flex justify-center">
            <img
              src={venue.images[0].url}
              alt={venue.name}
              className="rounded-xl border border-white/10 object-cover max-h-64 w-full"
            />
          </div>
        )}

        {/* RIGHT COLUMN — Venue Info */}
        <div className="flex-1 space-y-3">
          {/* Venue Name */}
          <h3 className="text-xl font-semibold">{venue.name}</h3>

          {/* Address + Google Maps link */}
          {venue.address?.line1 && (
            <p className="text-sm opacity-90 leading-snug">
              {venue.address.line1},{" "}
              {[venue.city?.name, venue.state?.stateCode]
                .filter(Boolean)
                .join(", ")}{" "}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  [venue.name, venue.address.line1, venue.city?.name]
                    .filter(Boolean)
                    .join(", ")
                )}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-300 hover:underline ml-1"
              >
                (View on Google Maps)
              </a>
            </p>
          )}

          {/* “See Events” button */}
          {venue.url && (
            <a
              href={venue.url}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-2 rounded-md border border-white/10 bg-white/10 hover:bg-white/20 px-3 py-1 text-sm font-medium"
            >
              View All Events ↗
            </a>
          )}

          {/* Parking Info */}
          {venue.parkingDetail && (
            <div className="mt-4">
              <h4 className="font-semibold text-sm mb-1">Parking</h4>
              <p className="text-xs opacity-80 whitespace-pre-wrap break-words break-all overflow-hidden leading-relaxed">
  {venue.parkingDetail}
</p>

            </div>
          )}

          {/* General Rule */}
          {venue.generalInfo?.generalRule && (
            <div className="mt-4">
              <h4 className="font-semibold text-sm mb-1">General Rule</h4>
              <p className="text-xs opacity-80 whitespace-pre-wrap break-words break-all overflow-hidden leading-relaxed">
                {venue.generalInfo.generalRule}
              </p>
            </div>
          )}

          {/* Child Rule */}
          {venue.generalInfo?.childRule && (
            <div className="mt-4">
              <h4 className="font-semibold text-sm mb-1">Child Rule</h4>
              <p className="text-xs opacity-80 whitespace-pre-wrap break-words break-all overflow-hidden leading-relaxed">
                {venue.generalInfo.childRule}
              </p>
            </div>
          )}
        </div>
      </div>
    )}
  </div>
</TabsContent>

        </Tabs>
      </div>
    </div>
  );
}
