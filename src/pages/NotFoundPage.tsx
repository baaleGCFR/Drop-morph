import { Link } from 'react-router-dom';
import { Container } from '../components/ui';

export default function NotFoundPage() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-semibold text-brand-700 dark:text-brand-400">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">This page doesn’t exist</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">The link may be old, or the tool may have moved.</p>
      <Link to="/" className="mt-6 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
        See all tools
      </Link>
    </Container>
  );
}
