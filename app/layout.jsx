import InvitationIntro from "./invitation-intro";
import "./styles.css";

export const viewport = { themeColor: "#faf1e8" };

// Run before the body is parsed so the browser cannot restore a section on reload.
const refreshToHero = `if (location.pathname === "/" &&
  (performance.getEntriesByType("navigation")[0]?.type === "reload" ||
    performance.navigation?.type === 1)) {
  history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head><script dangerouslySetInnerHTML={{ __html: refreshToHero }} /></head>
      <body>
        <noscript><style>{`
          .invitation-intro, .invitation-placeholder { display: none !important; }
          html:has(.invitation-intro) { overflow: auto; }
          div[hidden]:has(main#top) { display: block !important; }
        `}</style></noscript>
        <InvitationIntro />
        <div id="invitation-page">{children}</div>
      </body>
    </html>
  );
}
