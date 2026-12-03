import React from "react";

import styles from "../burger-ingredients.module.css";
import type { IngredientType } from "../../../utils/types";
import type { IngredientTypeProps } from "../burger-ingredients";

interface BurgerIngredientsTabsProps {
  ingredientTypes: IngredientTypeProps[];
  current: IngredientType;
  onSelect: (tab: IngredientType) => void;
}

function BurgerIngredientsTabs({ ingredientTypes, current, onSelect }: BurgerIngredientsTabsProps) {
  return (
    <div className={styles.tabs} role="group" aria-label="Категории ингредиентов">
      {ingredientTypes.map((tab) => (
        <button
          key={tab.value}
          type="button"
          className={styles.tab}
          aria-controls={tab.value}
          aria-current={current === tab.value ? "true" : undefined}
          onClick={() => onSelect(tab.value)}
        >
          {tab.name}
        </button>
      ))}
    </div>
  );
}

export default BurgerIngredientsTabs;
