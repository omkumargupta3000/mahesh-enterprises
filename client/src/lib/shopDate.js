// Local business date is IST even if the administrator is travelling.
export function shopToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const part = type => parts.find(p=>p.type===type).value;
  return [part("year"),part("month"),part("day")].join("-");
}
