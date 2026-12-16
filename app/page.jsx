import RsvpForm from "./rsvp-form";
import LanternSky from "./lantern-sky";
import MandapPoster from "./mandap-poster";
import WeddingMonogram from "./wedding-monogram";
import CeremonyArt, { CeremonyOrnament } from "./ceremony-art";
import { Fragment } from "react";
import Script from "next/script";
import { getWeddingContent } from "./content";

export const dynamic = "force-dynamic";

const timezone = { timeZone: "Asia/Kolkata" };
const shortDate = new Intl.DateTimeFormat("en-GB", { ...timezone, dateStyle: "long" });
const longDate = new Intl.DateTimeFormat("en-GB", { ...timezone, dateStyle: "full" });
const clock = new Intl.DateTimeFormat("en-IN", { ...timezone, hour: "numeric", minute: "2-digit", hour12: true });

export async function generateMetadata() {
  const content = await getWeddingContent();
  const canonicalUrl = "https://akashwedsshivangi.in/";
  const title = `${content.firstName} & ${content.secondName} | Wedding Invitation`;
  const weddingDate = shortDate.format(new Date(content.weddingAt + ":00+05:30"));
  const description = `Join us for our wedding on ${weddingDate} in ${content.city}. Explore the celebrations and confirm your attendance.`;
  const image = {
    url: new URL("/assets/akash-shivangi-wedding-share.jpg", canonicalUrl).href,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: "Akash and Shivangi’s wedding invitation: 25 January 2027, Kanpur, over a pink flower meadow",
  };
  return {
    title: content.siteTitle,
    description: content.siteDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: { type: "website", url: canonicalUrl, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function WeddingPage() {
  const content = await getWeddingContent();
  const eventDate = (event) => content[event + "At"] + ":00+05:30";
  const eventTime = (event) => clock.format(new Date(eventDate(event)))
    .replace(/:00(?=\s)/, "").replace(/\s+/g, " ").toUpperCase();
  const weddingRemaining = Date.parse(eventDate("wedding")) - Date.now();
  const weddingDays = Math.floor(Math.max(0, weddingRemaining) / 86_400_000);

  return (
    <>
      <a className="skip-link" href="#details">Skip to wedding details</a>
      <header className="masthead">
        <a className="monogram" href="/" data-invitation-home aria-label="Akash and Shivangi, back to the invitation">
          <WeddingMonogram className="masthead-monogram" />
        </a>
        <span className="masthead-ganesh" role="img" aria-label="Ganesh Ji" />
        <a className="header-rsvp" href="#rsvp">Confirm Attendance</a>
      </header>
      <main id="top">
        <section className="journey" aria-labelledby="couple">
          <span id="flight" className="flight-marker" aria-hidden="true"></span>
          <div className="stage">
            <div className="scenery">
              <MandapPoster />
              <MandapLayers />
              <video className="mandap-film" preload="none" muted playsInline aria-hidden="true"></video>
              <div className="clouds" aria-hidden="true">
                <div className="cloud cloud-near"></div>
                <div className="cloud cloud-far"></div>
              </div>
              <div className="sky-wash"></div>
              <div className="arrival-shade"></div>
              <LanternSky />
            </div>

            <div className="invitation">
              <span className="invitation-rule" aria-hidden="true">✦</span>
              <p className="eyebrow invocation" lang="hi"><span aria-hidden="true">॥</span>{" "}{content.invocation}{" "}<span aria-hidden="true">॥</span></p>
              <h1 id="couple">{content.firstName}{" "}<i className="names-joiner">&amp;</i>{" "}{content.secondName}</h1>
              <p className="hero-date"><time dateTime={content.weddingAt.slice(0, 10)}>{shortDate.format(new Date(eventDate("wedding")))}</time></p>
              <p className="hero-city">{content.city}</p>
            </div>

            <p className="invitation-message">
              {content.invitation.split(/\r?\n/).map((line, lineIndex) => (
                <Fragment key={lineIndex}>
                  {lineIndex > 0 && <br />}
                  {line.trim().split(/\s+/).map((word, wordIndex) => (
                    <Fragment key={wordIndex}>
                      {wordIndex > 0 && " "}
                      <span className="invitation-word">{word}</span>
                    </Fragment>
                  ))}
                </Fragment>
              ))}
            </p>

            <a className="scroll-cue animated-label" href="#flight">
              <span className="scroll-icon" aria-hidden="true"></span>
              Scroll to explore
            </a>
          </div>
        </section>


        <section className="photo-scene story-scene" id="story" aria-label="The couple and their families">
          <span className="story-date-stop" aria-hidden="true" />
          <div className="photo-stage">
            <div className="story-landscape">
              <div className="story-image-plane">
                <img src="/assets/meadow/couple.webp" width="1200" height="1200" alt="A bride and groom walking through a flower meadow toward a mandap" loading="lazy" decoding="async" />
                <div className="story-copy">
                  <div>
                    <h2>{content.firstFullName}</h2>
                    <p className="family-caption">
                      <span className="family-role">Son of</span>{" "}
                      <span className="family-names">{content.firstParentOne}<br />and {content.firstParentTwo}</span>
                    </p>
                  </div>
                  <i className="story-joiner">and</i>
                  <div>
                    <h2>{content.secondFullName}</h2>
                    <p className="family-caption">
                      <span className="family-role">Daughter of</span>{" "}
                      <span className="family-names">{content.secondParentOne}<br />and {content.secondParentTwo}</span>
                    </p>
                  </div>
                </div>
                <canvas className="story-fireworks" aria-hidden="true" />
                <div className="story-date">
                  <span className="story-date-kicker">Save the date</span>
                  <time dateTime={content.weddingAt.slice(0, 10)}>{shortDate.format(new Date(eventDate("wedding")))}</time>
                  <span className="story-date-rule" aria-hidden="true">✦</span>
                </div>
                <img className="story-foreground" src="/assets/meadow/couple.webp" width="1200" height="1200" alt="" loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
        </section>

        <section id="details" aria-labelledby="schedule-heading">
          <header className="schedule-intro">
            <picture className="schedule-clouds" aria-hidden="true">
              <source media="(max-aspect-ratio: 1/1)" srcSet="/assets/schedule-sky-portrait.webp" />
              <img src="/assets/schedule-sky-wide.webp" width="1130" height="607" alt="" loading="lazy" decoding="async" />
            </picture>
            <div className="schedule-itinerary">
              <p className="chapter-kicker">Wedding itinerary</p>
              <h2 id="schedule-heading">The Celebrations</h2>
              <CeremonyOrnament kind="tilak" />
              <nav aria-label="Ceremonies">
                <ol className="schedule-list">
                  {["tilak", "haldi", "mehndi", "wedding"].map((kind) => (
                    <li key={kind} className={`${kind}-scene`}>
                      <a className="schedule-link" href={`#${kind}`}>
                        <span className="schedule-event-name">{content[kind + "Name"]}</span>
                        <time className="schedule-event-date" dateTime={content[kind + "At"].slice(0, 10)}>{shortDate.format(new Date(eventDate(kind)))}</time>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </header>
          <article className="photo-scene event-scene tilak-scene" id="tilak" aria-labelledby="tilak-heading">
            <div className="photo-stage">
              <CeremonyArt kind="tilak" />
              <div className="scene-copy content-width">
                <div className="event-body">
                  <h2 id="tilak-heading" tabIndex={-1}>{content.tilakName}</h2>
                  <CeremonyOrnament kind="tilak" />
                  <p className="event-date"><time dateTime={eventDate("tilak")}>{longDate.format(new Date(eventDate("tilak")))}</time> · {eventTime("tilak")} onwards</p>
                  <p className="event-venue">{content.tilakVenue}</p>
                  <p>{content.tilakDetails}</p>
                </div>
              </div>
            </div>
          </article>
          <article className="photo-scene event-scene haldi-scene" id="haldi" aria-labelledby="haldi-heading">
            <div className="photo-stage">
              <CeremonyArt kind="haldi" />
              <div className="scene-copy content-width">
                <div className="event-body">
                  <h2 id="haldi-heading" tabIndex={-1}>{content.haldiName}</h2>
                  <CeremonyOrnament kind="haldi" />
                  <p className="event-date"><time dateTime={eventDate("haldi")}>{longDate.format(new Date(eventDate("haldi")))}</time> · {eventTime("haldi")} onwards</p>
                  <p className="event-venue">{content.haldiVenue}</p>
                  <p>{content.haldiDetails}</p>
                </div>
              </div>
            </div>
          </article>
          <article className="photo-scene event-scene mehndi-scene" id="mehndi" aria-labelledby="mehndi-heading">
            <div className="photo-stage">
              <CeremonyArt kind="mehndi" />
              <div className="scene-copy content-width">
                <div className="event-body">
                  <h2 id="mehndi-heading" tabIndex={-1}>{content.mehndiName}</h2>
                  <CeremonyOrnament kind="mehndi" />
                  <p className="event-date"><time dateTime={eventDate("mehndi")}>{longDate.format(new Date(eventDate("mehndi")))}</time> · {eventTime("mehndi")} onwards</p>
                  <p className="event-venue">{content.mehndiVenue}</p>
                  <p>{content.mehndiDetails}</p>
                </div>
              </div>
            </div>
          </article>
          <article className="photo-scene event-scene wedding-scene" id="wedding" aria-labelledby="wedding-heading">
            <div className="photo-stage">
              <CeremonyArt kind="wedding" />
              <div className="scene-copy content-width">
                <div className="event-body">
                  <h2 id="wedding-heading" tabIndex={-1}>{content.weddingName}</h2>
                  <CeremonyOrnament kind="wedding" />
                  <p className="event-date"><time id="wedding-date" dateTime={eventDate("wedding")}>{longDate.format(new Date(eventDate("wedding")))}</time> · {eventTime("wedding")} onwards</p>
                  <p className="event-venue">{content.weddingVenue}</p>
                  <p>{content.weddingDetails}</p>
                </div>
              </div>
            </div>
          </article>
        </section>

        <section className="travel section-space" id="travel" aria-labelledby="travel-heading">
          <div className="travel-layout content-width">
            <header className="travel-destination">
              <img src="/assets/meadow/kanpur-riverfront.webp" width="1200" height="800" alt="Illustration of the Ganga riverfront at sunrise" loading="lazy" decoding="async" />
              <p className="chapter-kicker">The guest guide</p>
              <h2 id="travel-heading">Getting to <span>{content.city}</span></h2>
            </header>
            <div className="travel-guide">
              <dl className="travel-options">
                <div>
                  <dt>By train</dt>
                  <dd><strong>{content.trainName}</strong><span>{content.trainDetails}</span></dd>
                </div>
                <div>
                  <dt>By air</dt>
                  <dd><strong>{content.airportName}</strong><span>{content.airportDetails}</span></dd>
                </div>
                <div>
                  <dt>By road</dt>
                  <dd><strong>{content.roadName}</strong><span>{content.roadDetails}</span></dd>
                </div>
              </dl>
              <aside className="travel-note">
                <h3>{content.travelNoteTitle}</h3>
                <p>{content.travelNote}</p>
              </aside>
            </div>
          </div>
        </section>

        <section className="countdown" id="countdown" aria-labelledby="countdown-heading">
          <picture className="countdown-landscape" aria-hidden="true">
            <source media="(max-aspect-ratio: 1/1)" srcSet="/assets/mandap-portrait.webp" />
            <img src="/assets/mandap-wide.webp" width="1600" height="900" alt="" loading="lazy" decoding="async" />
          </picture>
          <div className="countdown-content">
            <h2 id="countdown-heading">Counting the days</h2>
            <p className="countdown-time" hidden={weddingRemaining <= 0}>
              <strong className="countdown-number">{weddingDays || "<1"}</strong>
              <span className="countdown-unit">{weddingDays > 1 ? "days to go" : "day to go"}</span>
            </p>
            <p className="countdown-celebrate" hidden={weddingRemaining > 0}>Our wedding day is here</p>
            <CeremonyOrnament kind="tilak" />
            <p className="countdown-date"><time dateTime={content.weddingAt.slice(0, 10)}>{shortDate.format(new Date(eventDate("wedding")))}</time></p>
            <a className="countdown-calendar" href="/wedding.ics">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3.5" y="5.5" width="17" height="15" rx="3" />
                <path d="M7.5 3.5v4m9-4v4M3.5 10.5h17M12 13.5v4m-2-2h4" />
              </svg>
              Add to Calendar
            </a>
            <span className="countdown-glints" aria-hidden="true"><i /><i /><i /></span>
          </div>
        </section>

        <section className="rsvp" id="rsvp" aria-labelledby="rsvp-heading">
          <img className="rsvp-background" src="/assets/meadow/rsvp-namaste.webp" width="1600" height="1600" alt="Illustration of the couple and their parents greeting guests with namaste in a flower meadow" loading="lazy" decoding="async" />
          <div className="rsvp-intro">
            <p className="chapter-kicker">Kindly reply</p>
            <h2 id="rsvp-heading">Will you be joining us?</h2>
            <noscript><p>Please reply to your wedding invitation contact with your name and mobile number to confirm you’ll be there.</p></noscript>
          </div>
          <RsvpForm firstName={content.firstName} secondName={content.secondName} />
          <div className="rsvp-end">
            <a className="back-to-top" href="/" data-invitation-home aria-label="Back to top">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6.5 12 5.5-5.5 5.5 5.5M12 7v11" />
              </svg>
            </a>
          </div>
        </section>
      </main>
      <audio id="wedding-music" src="https://akashsonali.vercel.app/music.mp3" preload="none" loop></audio>
      <button className="music-toggle" type="button" aria-label="Play music" hidden>
        <span className="music-icon" aria-hidden="true">♪</span>
        <span className="music-label" aria-hidden="true">Play music</span>
      </button>
      <Script src="/wedding.js?v=37" strategy="afterInteractive" />
      <Script src="/guest-guide.js?v=3" strategy="afterInteractive" />
    </>
  );
}

function MandapLayers() {
  return <div className="mandap-layers" aria-hidden="true"><i /><i /><i /></div>;
}
