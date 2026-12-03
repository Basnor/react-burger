import type { IIngredient } from "./types";

export function getOrderIngredients(ids: string[], ingredients: IIngredient[]) {
  const counts = new Map<string, number>();
  ids.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));

  const byId = new Map(ingredients.map((ingredient) => [ingredient._id, ingredient]));
  const items = Array.from(counts).flatMap(([id, count]) => {
    const ingredient = byId.get(id);
    return ingredient ? [{ ingredient, count }] : [];
  });

  return {
    items,
    price: items.reduce((total, { ingredient, count }) => total + ingredient.price * count, 0),
  };
}
