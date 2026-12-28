import Link from 'next/link';
const MENU = [
  ['Home Dashboard','/'],['Box Tracker','/box-office'],['Day Wise Collection','/day-wise'],['Clash Comparator','/clash'],['Reviews and Articles','/reviews'],['YouTube Videos','/youtube']
];
const INDUSTRIES = [
  ['Bollywood Cinema','/category/bollywood'],['South Indian','/category/south-indian'],['Pan India Films','/category/pan-india'],['Hollywood','/category/hollywood']
];
const QUICK = [
  ['All Time Blockbuster','/all-time-blockbuster'],['Upcoming','/upcoming'],['Advance Tracking','/advance-tracking'],['Ask AB AI Assistant','/ask-ab'],['Open Admin Desk','/admin/dashboard']
];
function Group({ title, links }) {
  return <div><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold/80">{title}</p><nav className="space-y-1">{links.map(([label,href])=><Link key={label} href={href} className="block border border-transparent px-3 py-2 text-sm text-muted transition hover:border-gold/40 hover:bg-white/[0.04] hover:text-ivory">{label}</Link>)}</nav></div>;
}
export default function SideMenu() {
  return <aside className="hidden lg:block"><div className="sticky top-32 space-y-7 border border-white/10 bg-raised/40 p-4"><Group title="Menu" links={MENU}/><Group title="Industries" links={INDUSTRIES}/><Group title="Quick Actions" links={QUICK}/></div></aside>;
}
export { MENU, INDUSTRIES, QUICK };
