import { Badge } from "./Badge";

/** Wrapping list of neutral tag pills. */
export function TagList({ tags, label }: { tags: string[]; label: string }) {
  return (
    <ul className="os-tags" aria-label={label}>
      {tags.map((tag) => (
        <li key={tag}>
          <Badge>{tag}</Badge>
        </li>
      ))}
    </ul>
  );
}
