export default function EmptyState({ message }) {
  return (
    <div className="glass rounded-2xl border-dashed p-10 text-center text-sm text-ink-dim">
      {message}
    </div>
  );
}
