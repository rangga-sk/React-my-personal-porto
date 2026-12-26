import { ExternalLink } from '../ui/Icons';
import StackList from '../ui/StackList';

export default function ProjectInfo({ project }) {
  const rows = [
    ['Role', project.role],
    ['Client', project.client],
    ['Category', project.category],
    ['Year', project.year],
  ].filter(([, value]) => value);

  if (rows.length === 0 && project.stack.length === 0 && project.links.length === 0) return null;

  return (
    <div className="label">
      {rows.length > 0 && (
        <dl className="cells cells--stacked">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {project.stack.length > 0 && (
        <div className="label__row">
          <StackList items={project.stack} />
        </div>
      )}
      {project.links.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="label__action">
          {link.label || 'Visit'} <ExternalLink />
        </a>
      ))}
    </div>
  );
}
