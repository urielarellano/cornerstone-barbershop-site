// Netlify runs this once a day after the site is deployed.
export default async function dailySync() {
  const res = await fetch(`${process.env.URL}/api/cron/daily`, {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log("Daily sync:", res.status, await res.text());
}

export const config = { schedule: "@daily" };
