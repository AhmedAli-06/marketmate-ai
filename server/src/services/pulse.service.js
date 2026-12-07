import fs from 'node:fs';

const catalog = JSON.parse(fs.readFileSync(new URL('../seed/pulse.json', import.meta.url), 'utf8'));

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};
const isoDate = (date) => date.toISOString().slice(0, 10);

export function upcomingEvents(businessType, days = 45, from = new Date()) {
  const start = startOfDay(from);
  const end = new Date(start);
  end.setDate(end.getDate() + days);
  const results = [];
  for (const event of catalog) {
    if (!event.tags.includes(businessType) && !event.tags.includes('all')) continue;
    for (const dateString of event.dates) {
      const date = new Date(`${dateString}T00:00:00`);
      if (date < start || date > end) continue;
      results.push({
        id: `${event.id}-${dateString}`,
        name: event.name,
        emoji: event.emoji,
        note: event.note,
        date: isoDate(date),
        daysAway: Math.round((date - start) / 86400000),
        tags: event.tags,
      });
    }
  }
  return results.sort((a, b) => a.daysAway - b.daysAway || a.name.localeCompare(b.name));
}
