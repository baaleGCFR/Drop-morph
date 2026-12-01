import { Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { getPost } from './config/blog';
import { CATEGORIES } from './config/categories';
import { getConverter } from './config/converters';
import { LEGAL_PAGES } from './config/legal';
import { BlogIndexPage, BlogPostPage } from './pages/BlogPages';
import CategoryPage from './pages/CategoryPage';
import ConverterPage from './pages/ConverterPage';
import HomePage from './pages/HomePage';
import LegalPageView from './pages/LegalPageView';
import NotFoundPage from './pages/NotFoundPage';

function SlugRoute() {
  const { slug = '' } = useParams();
  const conv = getConverter(slug);
  if (conv) return <ConverterPage key={conv.slug} converter={conv} />;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (cat) return <CategoryPage category={cat} />;
  const legal = LEGAL_PAGES.find((l) => l.path === `/${slug}`);
  if (legal) return <LegalPageView page={legal} />;
  return <NotFoundPage />;
}

function PostRoute() {
  const { slug = '' } = useParams();
  const post = getPost(slug);
  return post ? <BlogPostPage post={post} /> : <NotFoundPage />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="blog" element={<BlogIndexPage />} />
        <Route path="blog/:slug" element={<PostRoute />} />
        <Route path=":slug" element={<SlugRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
