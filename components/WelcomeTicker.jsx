export default function WelcomeTicker({ message, visible = true }) {
  if (!visible || !message) return null;
  return <div className="overflow-hidden border-b border-gold/25 bg-gold/10" aria-label="Welcome message"><div className="welcome-marquee whitespace-nowrap py-2 text-sm font-semibold text-gold"><span className="mx-8">{message}</span><span className="mx-8" aria-hidden="true">{message}</span><span className="mx-8" aria-hidden="true">{message}</span></div></div>;
}
