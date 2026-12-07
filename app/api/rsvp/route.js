const productionRsvpHosts = new Set(["akashwedsshivangi.in", "www.akashwedsshivangi.in"]);
const productionRsvpOrigin = "https://web-production-fb331.up.railway.app";

export async function POST(request) {
  // The public Netlify alias uses the same RSVP service as the Railway invite.
  // Leave local and other preview deployments opt-in.
  const requestHost = new URL(request.url).hostname;
  const origin = process.env.MARRIAGE_MANAGER_URL ||
    (productionRsvpHosts.has(requestHost) ? productionRsvpOrigin : undefined);
  if (!origin) {
    return Response.json({ error: "Online RSVP is unavailable. Please contact your host." }, { status: 503 });
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: "Check your RSVP details." }, { status: 400 });
  }

  try {
    const response = await fetch(new URL("/api/public/wedding-site/rsvps", origin), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (response.ok && (await response.json()).success === true) return Response.json({ success: true });
    if (response.status === 400) {
      const details = await response.json();
      return Response.json({ error: details.error || "Check your name and mobile number." }, { status: 400 });
    }
  } catch (error) {
    console.error("Could not submit wedding RSVP:", error.message);
  }
  return Response.json({ error: "Your RSVP could not be confirmed. Please try again." }, { status: 502 });
}
