import { Link, useParams } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { toParagraphs } from '../lib/portfolio';
import Footer from '../components/layout/Footer';
import ProjectGallery from '../components/projects/ProjectGallery';
import ProjectInfo from '../components/projects/ProjectInfo';
import ProjectPager from '../components/projects/ProjectPager';
import { ArrowLeft, Check, ExternalLink } from '../components/ui/Icons';
import NotFoundPage from './NotFoundPage';
import '../styles/project-detail.css';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { projects, profile } = usePortfolio();
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];

  useDocumentTitle(project ? `${project.title} · ${profile.name}` : null);

  if (!project) {
    return (
      <NotFoundPage
        title="Project not found"
        message="This project doesn’t exist or may have been renamed."
        backTo="/#projects"
        backLabel="All projects"
      />
    );
  }

  const paragraphs = toParagraphs(project.description);
  const primaryLink = project.links[0];

  return (
    <>
      <main className="detail" key={project.slug}>
        <header className="detail__hero" data-tone={index % 2 ? 'yellow' : 'blue'}>
          <div className="container">
            <Link to={`/#project-${project.slug}`} className="detail__back">
              <ArrowLeft /> All projects
            </Link>
            <h1>{project.title}</h1>
            {project.summary && <p>{project.summary}</p>}
            {primaryLink && (
              <a href={primaryLink.href} target="_blank" rel="noreferrer" className="btn">
                {primaryLink.label || 'Visit project'} <ExternalLink />
              </a>
            )}
          </div>
        </header>

        <div className="container">
          {project.cover && (
            <div className="detail__cover">
              <img src={project.cover} alt={`${project.title} preview`} />
            </div>
          )}

          <div className="detail__grid">
            <div className="detail__main">
              {paragraphs.length > 0 && (
                <section>
                  <h2>Overview</h2>
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                  ))}
                </section>
              )}

              {project.highlights.length > 0 && (
                <section>
                  <h2>Key highlights</h2>
                  <ul className="detail__highlights">
                    {project.highlights.map((item) => (
                      <li key={item}>
                        <Check />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.images.length > 1 && (
                <section>
                  <h2>Gallery</h2>
                  <ProjectGallery images={project.images} title={project.title} />
                </section>
              )}
            </div>

            <aside>
              <ProjectInfo project={project} />
            </aside>
          </div>

          <ProjectPager projects={projects} currentIndex={index} />
        </div>
      </main>
      <Footer />
    </>
  );
}
