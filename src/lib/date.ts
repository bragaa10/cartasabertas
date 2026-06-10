/**
 * Formats an ISO date string or Date object into Portuguese (pt-PT) long format
 * (e.g. "15 de janeiro de 2024"). This is timezone-agnostic (uses UTC values)
 * to prevent hydration mismatches between server and client.
 */
export function formatDateLong(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    // Check if it's YYYY-MM-DD
    const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
    let year = 2024;
    let monthIndex = 0;
    let day = 1;

    if (match) {
      year = parseInt(match[1], 10);
      monthIndex = parseInt(match[2], 10) - 1;
      day = parseInt(match[3], 10);
    } else {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      year = d.getUTCFullYear();
      monthIndex = d.getUTCMonth();
      day = d.getUTCDate();
    }

    const months = [
      "janeiro",
      "fevereiro",
      "março",
      "abril",
      "maio",
      "junho",
      "julho",
      "agosto",
      "setembro",
      "outubro",
      "novembro",
      "dezembro",
    ];

    return `${day} de ${months[monthIndex]} de ${year}`;
  } catch {
    return iso;
  }
}

/**
 * Formats an ISO date string or Date object into Portuguese short format "DD/MM/YYYY".
 * This is timezone-agnostic (uses UTC values) to prevent hydration mismatches.
 */
export function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      return `${match[3]}/${match[2]}/${match[1]}`;
    }
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    const day = String(d.getUTCDate()).padStart(2, "0");
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    const year = d.getUTCFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return iso;
  }
}
