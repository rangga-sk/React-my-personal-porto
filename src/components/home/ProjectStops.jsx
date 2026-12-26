import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { FlatBuilding } from '../flat/FlatScenes';
import { ArrowRight } from '../ui/Icons';
import StackList from '../ui/StackList';
import Stop from './Stop';

export default function ProjectStops({ is3d }) {
  const { projects } = usePortfolio();
  if (projects.length === 0) return null;

  return (
    <div id="projects" className="project-stops">
      <h2 className="sr-only">Projects</h2>
      {projects.map((project, index) => (
        <Stop
          key={project.slug}
          id={`project-${project.slug}`}
          stop={`project-${index}`}
          ground="project"
          side={index % 2 ? 'left' : 'right'}
          art={!is3d && <FlatBuilding project={project} index={index} />}
        >
          <article className="label label--night">
            <dl className="cells">
              {project.category && (
                <div>
                  <dt>Project</dt>
                  <dd>{project.category}</dd>
                </div>
              )}
              {project.role && (
                <div>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </div>
              )}
            </dl>
            <div className="label__row">
              <h3 className="project__title">{project.title}</h3>
              {project.summary && <p>{project.summary}</p>}
              <StackList items={project.stack} />
            </div>
            <Link to={`/projects/${project.slug}`} className="label__action">
              View project <ArrowRight />
            </Link>
          </article>
        </Stop>
      ))}
    </div>
  );
}
