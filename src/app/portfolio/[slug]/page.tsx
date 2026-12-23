import { notFound } from "next/navigation";
import SubPage from "@/components/SubPage";
import ProjectList from "@/components/ProjectList";
import { categories } from "@/data/portfolio";

export const instant = false;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({ params }: PageProps<"/portfolio/[slug]">) {
  const { slug } = await params;
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const hasProjects = cat.projects.length > 0;

  return (
    <SubPage
      title={cat.title}
      extra={hasProjects ? <ProjectList projects={cat.projects} /> : undefined}
    >
      {cat.description ??
        (hasProjects
          ? "Wybrane realizacje z tej kategorii."
          : "Realizacje pojawią się tutaj wkrótce. Chcesz zobaczyć wcześniej? Napisz na Discordzie.")}
    </SubPage>
  );
}
