import React, { useEffect, useRef } from "react";
import { useDrag } from "react-dnd";
import { getEmptyImage } from "react-dnd-html5-backend";

import { IngredientItemProps } from "./ingredient-item";
import { DragType, IIngredient } from "../../../utils/types";

export type IngredientDragItem = {
  ingredient: IIngredient;
  previewWidth?: number;
};

function draggable(WrappedComponent: React.ElementType<IngredientItemProps>) {
  function DraggableItem(props: IngredientItemProps) {
    const { ingredient } = props;
    const sourceRef = useRef<HTMLDivElement>(null);

    const [{ isDragging }, dragRef, preview] = useDrag(
      () => ({
        type: DragType.Ingredient,
        item: (): IngredientDragItem => ({
          ingredient,
          previewWidth: sourceRef.current?.getBoundingClientRect().width,
        }),
        collect: (monitor) => ({
          isDragging: monitor.isDragging(),
        }),
      }),
      [ingredient]
    );

    useEffect(() => {
      preview(getEmptyImage(), { captureDraggingState: true });
    }, [preview]);

    dragRef(sourceRef);

    return (
      <>
        <div
          ref={sourceRef}
          style={{ opacity: isDragging ? 0.5 : 1 }}
          role="DraggableIngredient"
          onDrag={(e) => {e.preventDefault();  e.stopPropagation()}}
        >
          <WrappedComponent {...props} />
        </div>
      </>
    );
  }

  return DraggableItem;
}

export default draggable;
