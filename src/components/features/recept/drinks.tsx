import { ContentCard } from "@/components/shared/content-card";
import { getDrinkRecipes } from "@/lib/api/recipes/get-recipes";
import { MoveRight } from "lucide-react";
import Link from "next/link";

export default async function Drinks() {
  const recipes = await getDrinkRecipes();

  return (
    <div>
      <div className="layout contain bg-white">
        <div className="flex items-center justify-between py-5">
          <h2>Drycker</h2>
          <Link
            href="/recept/drycker"
            className="flex items-center gap-4 lg:hover:underline"
          >
            <span>Utforska alla våra recept under Drycker</span>{" "}
            <MoveRight className="size-6" strokeWidth={1} aria-hidden />
          </Link>
        </div>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {recipes.map((recipe) => (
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
