// src/utils.ts
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export const SEGMENTS: Record<string, string> = {
  "Music": "KZFzniwnSyZfZ7v7nJ",
  "Sports": "KZFzniwnSyZfZ7v7nE",
  "Arts_&_Theatre": "KZFzniwnSyZfZ7v7na",
  "Film": "KZFzniwnSyZfZ7v7nn",
  "Miscellaneous": "KZFzniwnSyZfZ7v7n1",
};




export function formatDateTime(dateStr?: string, timeStr?: string) {
  try {
    if (!dateStr && !timeStr) return "TBA";
    const dt = new Date(`${dateStr || ""}T${timeStr || "00:00:00"}`);
    return dt.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: timeStr ? "short" : undefined,
    });
  } catch {
    return "TBA";
  }
}
