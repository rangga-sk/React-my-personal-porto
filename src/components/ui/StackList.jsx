import { findIcon } from '../../lib/stack';

export function StackIcon({ icon }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={icon.path} />
    </svg>
  );
}

// Stack tanpa logo tetap tampil sebagai teks.
export default function StackList({ items = [] }) {
  if (items.length === 0) return null;
  return (
    <ul className="stack-list" aria-label="Tech stack">
      {items.map((item) => {
        const icon = findIcon(item);
        return (
          <li key={item}>
            {icon && <StackIcon icon={icon} />}
            {item}
          </li>
        );
      })}
    </ul>
  );
}
