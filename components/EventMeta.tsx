export default function EventMeta({ budget, date }: { budget: string; date: string }) {
  if (!budget && !date) return null;
  return (
    <div className="meta">
      {budget && <span className="pill">💰 Budget: {budget}</span>}
      {date && <span className="pill">📅 {date}</span>}
    </div>
  );
}
