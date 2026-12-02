import React from "react";

import type { IIngredient } from "../../../utils/types";
import { useAppDispatch, useAppSelector } from "../../../hooks";
import { removeBurgerIngredient } from "../../../features/burger-constructor/burger-constructor-slice";
import ConstructorIngredientRow from "./constructor-ingredient-row";

export interface ToppingItemProps {
  ingredient: IIngredient & { uid: string };
  index: number;
  preview?: boolean;
}

function ToppingItem({ ingredient, preview }: ToppingItemProps) {
  const dispatch = useAppDispatch();
  const pending = useAppSelector((store) => store.createOrder.request);

  return (
    <ConstructorIngredientRow
      ingredient={ingredient}
      preview={preview}
      onRemove={pending ? undefined : () => dispatch(removeBurgerIngredient({ ingredient }))}
    />
  );
}

export default ToppingItem;
