import { ContentCard } from "@/components/shared/content-card";
import { getFeaturedRecipes } from "@/lib/api/recipes/get-recipes";

export default async function Highlights() {
  const featured = await getFeaturedRecipes();

  return (
    <div>
      <div className="layout contain bg-white">
        <h2 className="py-5">{featured?.heading}</h2>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {featured?.recipes.map((recipe) => (
            <ContentCard
              key={recipe?.id}
              href={`/recept/${recipe?.slug}`}
              title={recipe?.title ?? ""}
              label={recipe?.acf_recipe?.skrivetAv?.[0]?.name ?? "DinVinguide"}
              image={recipe?.featuredImage?.node}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
