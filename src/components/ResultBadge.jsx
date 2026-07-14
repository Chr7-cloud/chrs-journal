import { RESULT_BG } from "../data/constants";

export default function ResultBadge({ result }) {
  const cls = RESULT_BG[result] || RESULT_BG.Missed;
  return (
    <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {result}
    </span>
  );
}
