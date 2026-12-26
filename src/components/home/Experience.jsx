import { usePortfolio } from '../../context/PortfolioContext';
import { FlatHighway } from '../flat/FlatScenes';
import Stop from './Stop';

export default function Experience({ is3d }) {
  const { about, experience } = usePortfolio();
  if (experience.length === 0 && about.education.length === 0) return null;

  return (
    <Stop id="experience" stop="experience" ground="experience" side="right" art={!is3d && <FlatHighway />}>
      <div className="label">
        <h2 className="label__title">Experience</h2>
        {experience.map((job) => (
          <article key={`${job.role}-${job.period}`} className="label__row">
            <div className="job__head">
              <h3>{job.role}</h3>
              {job.period && <span>{job.period}</span>}
            </div>
            {job.description && <p>{job.description}</p>}
          </article>
        ))}
        <dl className="cells">
          {about.education.map((edu) => (
            <div key={edu.school}>
              <dt>Education</dt>
              <dd>
                {edu.school}
                <small>{[edu.major, edu.period].filter(Boolean).join(', ')}</small>
              </dd>
            </div>
          ))}
          {about.location && (
            <div className="cells__wide">
              <dt>Based in</dt>
              <dd>{about.location}</dd>
            </div>
          )}
        </dl>
      </div>
    </Stop>
  );
}
