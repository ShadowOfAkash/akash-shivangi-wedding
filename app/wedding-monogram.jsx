export default function WeddingMonogram({ className, priority = false }) {
  return (
    <img
      className={className}
      src="/assets/akash-shivangi-monogram.webp"
      alt=""
      width={440}
      height={440}
      fetchPriority={priority ? "high" : undefined}
    />
  );
}
