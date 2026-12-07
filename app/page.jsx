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
  return { title: content.siteTitle, description: content.siteDescription };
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
        <a className="monogram" href="#top" aria-label="Akash and Shivangi, back to the invitation">
          <WeddingMonogram className="masthead-monogram" />
        </a>
        <span className="masthead-ganesh" role="img" aria-label="Ganesh Ji" />
        <a className="header-rsvp" href="#rsvp">RSVP</a>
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
                <StoryDateSparkles />
                <time className="story-date" dateTime={content.weddingAt.slice(0, 10)}>{shortDate.format(new Date(eventDate("wedding")))}</time>
                <img className="story-foreground" src="/assets/meadow/couple.webp" width="1200" height="1200" alt="" loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
        </section>

        <section id="details" aria-labelledby="schedule-heading">
          <header className="schedule-intro">
            <p className="chapter-kicker">The celebrations</p>
            <h2 id="schedule-heading">Wedding schedule</h2>
            <nav aria-label="Ceremonies">
              <a href="#tilak">{content.tilakName}</a>
              <a href="#haldi">{content.haldiName}</a>
              <a href="#mehndi">{content.mehndiName}</a>
              <a href="#wedding">{content.weddingName}</a>
            </nav>
          </header>
          <article className="photo-scene event-scene tilak-scene" id="tilak" aria-labelledby="tilak-heading">
            <div className="photo-stage">
              <CeremonyArt kind="tilak" />
              <div className="scene-copy content-width">
                <div className="event-body">
                  <h2 id="tilak-heading">{content.tilakName}</h2>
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
                  <h2 id="haldi-heading">{content.haldiName}</h2>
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
                  <h2 id="mehndi-heading">{content.mehndiName}</h2>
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
                  <h2 id="wedding-heading">{content.weddingName}</h2>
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
            <span className="countdown-glints" aria-hidden="true"><i /><i /><i /></span>
          </div>
        </section>

        <section className="rsvp" id="rsvp" aria-labelledby="rsvp-heading">
          <img className="rsvp-background" src="/assets/meadow/rsvp-namaste.webp" width="1600" height="1600" alt="Illustration of the couple and their parents greeting guests with namaste in a flower meadow" loading="lazy" decoding="async" />
          <div className="rsvp-intro">
            <p className="chapter-kicker">Kindly reply</p>
            <h2 id="rsvp-heading">RSVP</h2>
            <noscript><p>Please reply to your wedding invitation contact with your name and mobile number to confirm you’ll be there.</p></noscript>
          </div>
          <RsvpForm firstName={content.firstName} secondName={content.secondName} />
        </section>
      </main>
      <footer className="footer">
        <p>{content.firstFullName} and {content.secondFullName}</p>
        <a href="#top">Back to the invitation</a>
      </footer>
      <audio id="wedding-music" src="https://akashsonali.vercel.app/music.mp3" preload="none" loop></audio>
      <button className="music-toggle" type="button" aria-label="Play music" hidden>
        <span className="music-icon" aria-hidden="true">♪</span>
        <span className="music-label" aria-hidden="true">Play music</span>
      </button>
      <Script src="/wedding.js?v=23" strategy="afterInteractive" />
      <Script src="/guest-guide.js?v=3" strategy="afterInteractive" />
    </>
  );
}

function MandapLayers() {
  return <div className="mandap-layers" aria-hidden="true"><i /><i /><i /></div>;
}


function StoryDateSparkles() {
  return (
    <div className="story-sparkles" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <svg key={index} className="story-spark" viewBox="0 0 120 120" fill="none" focusable="false">
          <g className="story-spark-burst" stroke="currentColor" strokeLinecap="round" strokeWidth="1.35">
            <path d="M60 24v13M60 83v13M24 60h13m46 0h13M35 35l9 9m32 32 9 9m0-50-9 9M44 76l-9 9" />
            <path d="M19 46h.2m80 22h.2M48 18h.2m23 82h.2M28 91h.2m64-62h.2" strokeWidth="2.9" />
          </g>
          <g fill="currentColor">
            <path d="M60 48q2.3 10 12 12-9.7 2-12 12-2.3-10-12-12 9.7-2 12-12ZM22 18q1.3 5.7 7 7-5.7 1.3-7 7-1.3-5.7-7-7 5.7-1.3 7-7Zm72 65q1 4.7 6 6-5 1.3-6 6-1-4.7-6-6 5-1.3 6-6Z" />
            <circle cx="34" cy="53" r="1.4" /><circle cx="66" cy="36" r="1.6" /><circle cx="81" cy="71" r="1.65" /><circle cx="46" cy="76" r="1.6" />
          </g>
        </svg>
      ))}
    </div>
  );
}
