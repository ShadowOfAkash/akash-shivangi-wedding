import { getWeddingContent } from "../content";

export const dynamic = "force-dynamic";

const encoder = new TextEncoder();
const escapeText = (text) => text.replace(/\\/g, "\\\\").replace(/\r\n|[\n\r]/g, "\\n").replace(/[;,]/g, "\\$&");
const compactDate = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

function foldLine(line) {
  let folded = "";
  let width = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (width + size > 75) {
      folded += "\r\n ";
      width = 1;
    }
    folded += character;
    width += size;
  }
  return folded;
}

export async function GET() {
  const content = await getWeddingContent();
  const invitation = "https://akashwedsshivangi.in/";
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Akash and Shivangi//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:wedding@akashwedsshivangi.in",
    "DTSTAMP:" + compactDate(new Date()),
    "DTSTART:" + compactDate(new Date(content.weddingAt + ":00+05:30")),
    "SUMMARY:" + escapeText(`${content.firstName} & ${content.secondName} · ${content.weddingName}`),
    "LOCATION:" + escapeText(content.weddingVenue),
    "DESCRIPTION:" + escapeText(`${content.weddingDetails}\n\nInvitation: ${invitation}`),
    "URL:" + invitation,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].map(foldLine).join("\r\n");

  return new Response(calendar, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="akash-and-shivangi-wedding.ics"',
      "Cache-Control": "no-store",
    },
  });
}
