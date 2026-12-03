import DrinkListLayout from "@/components/shared/drink-layout/drink-list-layout";

// Every page in this group uses the drink list look. The header and footer
// follow it through the `data-drink-list` element that `DrinkListLayout` renders.
export default function DrinkListGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DrinkListLayout>{children}</DrinkListLayout>;
}
