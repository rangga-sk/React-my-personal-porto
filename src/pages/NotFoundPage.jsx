import { Link } from 'react-router-dom';
import { ArrowLeft } from '../components/ui/Icons';

export default function NotFoundPage({
  title = 'Page not found',
  message = 'The page you are looking for doesn’t exist or has been moved.',
  backTo = '/',
  backLabel = 'Back to home',
}) {
  return (
    <main className="status-screen">
      <h1>{title}</h1>
      <p>{message}</p>
      <Link to={backTo} className="btn btn--primary">
        <ArrowLeft /> {backLabel}
      </Link>
    </main>
  );
}
