// GET, once a day from Vercel Cron (web/vercel.json): reads the database a few
// times so Supabase doesn't pause the free project for inactivity. Vercel sends
// CRON_SECRET as a bearer token; anyone without it gets a 401.

const READS = 3;

async function read(url: string, key: string) {
  const response = await fetch(`${url}/rest/v1/keepalive?select=id`, {
    headers: { apikey: key },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}: ${await response.text()}`);
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) throw new Error("The keepalive table is empty.");
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    console.error("keepalive: the Supabase URL or publishable key is missing");
    return Response.json({ error: "Supabase is not configured." }, { status: 500 });
  }

  try {
    for (let i = 0; i < READS; i++) await read(url, key);
  } catch (error) {
    console.error("keepalive:", error);
    return Response.json({ error: "Could not read the database." }, { status: 502 });
  }
  console.log(`keepalive: ${READS} reads ok`);
  return Response.json({ ok: true, reads: READS });
}
