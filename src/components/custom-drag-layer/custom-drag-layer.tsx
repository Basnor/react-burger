import React from "react";
import { useDragLayer } from "react-dnd";

import IngredientItem from "../burger-ingredients/components/ingredient-item";
import ToppingItem from "../burger-constructor/components/topping-item";
import type { IngredientDragItem } from "../burger-ingredients/components/draggable";
import type { ToppingDragItem } from "../burger-constructor/components/draggable";

function CustomDragLayer() {
  const { item, offset } = useDragLayer((monitor) => ({
    item: monitor.getItem<IngredientDragItem | ToppingDragItem | null>(),
    offset: monitor.getSourceClientOffset(),
  }));

  if (!item?.previewWidth || !offset) return null;

  return (
    <div
      aria-hidden="true"
      data-cy="drag-preview"
      style={{
        position: "fixed",
        pointerEvents: "none",
        top: 0,
        left: 0,
        zIndex: 3,
        width: item.previewWidth,
        transform: `translate(${offset.x}px, ${offset.y}px)`,
      }}
    >
      {"index" in item ? (
        <ToppingItem ingredient={item.ingredient} index={item.index} preview />
      ) : (
        <IngredientItem ingredient={item.ingredient} preview />
      )}
    </div>
  );
}

export default CustomDragLayer;
