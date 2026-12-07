const images = {
  tilak: ["tilak-hero-ceremony", "tilak-viewport-portrait", 1440, 960, "A family member applies tilak to the groom beside the bride in a pink cosmos meadow"],
  haldi: ["haldi-yellow", "haldi-viewport-portrait", 1600, 900, "A brass turmeric bowl and golden marigolds beside a seat in a sunlit meadow"],
  mehndi: ["mehndi-green-wide", "mehndi-green-portrait", 1600, 900, "An emerald-draped seat, green hydrangeas, a brass henna bowl and a dholak in a sunlit meadow"],
  wedding: ["wedding-roses", "wedding-viewport-portrait", 1600, 900, "The couple walk under a rose-covered mandap in a flower meadow"],
};

const layers = [
  { name: "far", pieces: [[10,17,14,14,-5], [90,17,13,16,-9], [30,40,12,15,-10], [70,31,13,13,-6], [95,51,15,16,-7]] },
  { name: "mid", pieces: [[12,37,29,11,-4], [88,39,28,12,-7], [17,73,22,11,-5], [84,67,25,11,-7]] },
  { name: "near", pieces: [[7,66,55,9,-4], [93,70,52,10,-5], [13,91,39,11,-6]] },
];

export function CeremonyOrnament({ kind }) {
  return (
    <span className="ceremony-ornament" aria-hidden="true">
      <span className="ornament-sprig" />
      <Flower kind={kind} />
      <span className="ornament-sprig" />
    </span>
  );
}

export default function CeremonyArt({ kind }) {
  const [wide, portrait, width, height, alt] = images[kind];
  return (
    <div className="ceremony-art">
      <picture className="ceremony-photo">
        <source media="(max-width: 600px) and (max-aspect-ratio: 1/1)" srcSet={`/assets/meadow/${portrait}-mobile.webp`} />
        <source media="(max-aspect-ratio: 1/1)" srcSet={`/assets/meadow/${portrait}.webp`} />
        <img src={`/assets/meadow/${wide}.webp`} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      </picture>
      <div className="ceremony-florals" aria-hidden="true">
        {layers.map(({name, pieces}) => (
          <div key={name} className={`floral-depth floral-depth--${name}`}>
            {pieces.map(([x,y,size,duration,delay], index) => (
              <span key={index} className="floral-piece" style={{
                "--x": x + "%", "--y": y + "%", "--size": size + "px",
                "--time": duration + "s", "--delay": delay + "s",
                "--sway": (index % 2 ? -1 : 1) * (18 + index * 7) + "px",
              }}>
                <Flower kind={kind} petal={index % 2 === 1} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Flower({ kind, petal }) {
  return (
    <svg viewBox="0 0 48 48" focusable="false">
      {petal ? <>
        <path fill="var(--bloom)" d="M23 41C6 36 6 12 20 6c6-3 16-2 18 3 5 12-3 28-15 32Z" />
        <path fill="none" stroke="var(--bloom-shadow)" strokeWidth="1.2" d="M23 39q-7-14 3-29m-3 29q5-12 9-18" />
      </> : kind === "wedding" ? <>
        <path fill="var(--bloom)" d="M24 44C8 45 1 31 7 20c-2-9 7-15 17-15 8-4 21 2 20 13 7 12-4 26-20 26Z" />
        <path fill="none" stroke="var(--bloom-shadow)" strokeLinecap="round" strokeWidth="2.1" d="M10 22c9 5 12 17 20 16 9-2 12-10 9-17M23 8c-9 3-11 11-5 15 6 5 13 3 14-2 1-5-5-9-9-5-2 2 1 4 4 3m-10 8c1 5 9 7 15 3 7-3 9-13 2-18" />
      </> : <>
        {Array.from({length: kind === "haldi" ? 10 : kind === "mehndi" ? 5 : 8},(_,i) => {
          const count = kind === "haldi" ? 10 : kind === "mehndi" ? 5 : 8;
          return <path key={i} transform={`rotate(${i*360/count} 24 24)`} fill={i%3 ? "var(--bloom)" : "var(--bloom-light)"} d={kind === "haldi" ? "M24 25C14 18 13 10 18 7c0-5 11-5 12 0 6 4 3 12-6 18Z" : "M24 26C14 21 11 11 16 5c2-4 6-2 8-2 3 0 7-2 9 2 4 6 0 16-9 21Z"} />;
        })}
        <circle cx="24" cy="24" r={kind === "haldi" ? 7 : 5} fill="var(--bloom-center)" />
        <path d="M20 25h.1m3-4h.1m3 4h.1m-2 3h.1" stroke="var(--bloom-shadow)" strokeWidth="1.6" strokeLinecap="round" />
      </>}
    </svg>
  );
}
