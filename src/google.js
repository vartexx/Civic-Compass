function pad(value) {
  return String(value).padStart(2, "0");
}

function formatCalendarDate(date) {
  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    "T",
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
    "Z"
  ].join("");
}

export function buildMapsSearchUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildGoogleSearchUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function buildCalendarTemplateUrl({ title, details, location, start, end }) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    details,
    location,
    dates: `${formatCalendarDate(start)}/${formatCalendarDate(end)}`
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildGmailComposeUrl({ to, subject, body }) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to,
    su: subject,
    body
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}
