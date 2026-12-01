import { AdSlot } from '../components/AdSlot';
import { ToolCard } from '../components/ToolCard';
import { Breadcrumbs, Container } from '../components/ui';
import type { Category } from '../config/categories';
import { CONVERTERS } from '../config/converters';

export default function CategoryPage({ category }: { category: Category }) {
  const tools = CONVERTERS.filter((c) => c.category === category.id);
  return (
    <Container className="space-y-8 py-8">
      <div>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: category.name }]} />
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{category.name}</h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">{category.description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      <AdSlot placement="in_content" />
    </Container>
  );
}
