const allowedSeries = new Set([
  "GFDEBTN",
  "GFDEGDQ188S",
  "FYFSGDA188S",
  "DFF",
  "DFEDTARL",
  "DFEDTARU",
  "DGS2",
  "DGS10",
  "CPIAUCSL",
  "CPILFESL",
]);

const textResponse = (status, text, extraHeaders = {}) =>
  new Response(text, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", ...extraHeaders },
  });

export default async (request) => {
  if (request.method !== "GET") {
    return textResponse(405, "Method not allowed", { Allow: "GET" });
  }

  const seriesId = new URL(request.url).searchParams.get("id");
  if (!seriesId || !allowedSeries.has(seriesId)) {
    return textResponse(400, "Unknown or disallowed FRED series ID");
  }

  //const apiKey = process.env.FRED_API_KEY;
  //if (!apiKey) {
  //  return textResponse(503, "FRED_API_KEY is not set in Netlify environment variables");
  //}

  const rawApiKey = process.env.FRED_API_KEY ?? "";
  const apiKey = rawApiKey.trim();

  if (!/^[a-z0-9]{32}$/.test(apiKey)) {
    return textResponse(
      500,
      `FRED_API_KEY format check failed (length=${apiKey.length}, surrounding whitespace=${rawApiKey !== apiKey})`
    );
  }

  try {
    const endpoint = new URL("https://api.stlouisfed.org/fred/series/observations");
    endpoint.search = new URLSearchParams({
      series_id: seriesId,
      api_key: apiKey,
      file_type: "json",
      observation_start: "1947-01-01",
      sort_order: "asc",
      limit: "100000",
    }).toString();

    const upstream = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
    const payload = await upstream.json();

    if (!upstream.ok || payload.error_code || !Array.isArray(payload.observations)) {
      const message = payload.error_message || `FRED returned HTTP ${upstream.status}`;
      return textResponse(502, `FRED API request failed: ${message}`, { "Cache-Control": "no-store" });
    }

    // Return the compact CSV shape already consumed by the dashboard charts.
    const rows = payload.observations.map(({ date, value }) => `${date},${value === "." ? "" : value}`);
    const csv = [`observation_date,${seriesId}`, ...rows].join("\n");

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    return textResponse(502, `Could not retrieve FRED data: ${error.message}`, { "Cache-Control": "no-store" });
  }
};
