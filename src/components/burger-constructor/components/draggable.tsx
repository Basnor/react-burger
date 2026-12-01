import React, { useEffect, useRef } from "react";
import { useDrag, useDrop, XYCoord } from "react-dnd";
import { getEmptyImage } from "react-dnd-html5-backend";

import { useAppDispatch, useAppSelector } from "../../../hooks";
import { moveBurgerIngredient } from "../../../features/burger-constructor/burger-constructor-slice";
import { DragType } from "../../../utils/types";
import { ToppingItemProps } from "./topping-item";

export type ToppingDragItem = ToppingItemProps & { previewWidth?: number };

function draggable(WrappedComponent: React.ElementType<ToppingItemProps>) {
  function DraggableItem(props: ToppingItemProps) {
    const { ingredient, index } = props;

    const dispatch = useAppDispatch();
    const pending = useAppSelector((store) => store.createOrder.request);
    const ref = useRef<HTMLDivElement>(null);
  
    const [, drop] = useDrop<ToppingDragItem>({
      accept: DragType.Topping,
      hover(item, monitor) {
        if (pending || !ref.current) {
          return;
        }
  
        const dragIndex = item.index;
        const hoverIndex = index;
  
        if (dragIndex === hoverIndex) {
          return;
        }
  
        // Определяем границы карточки ингредиента
        const hoverBoundingRect = ref.current?.getBoundingClientRect();
  
        // Определяем середину карточки по оси Y нашего ингредиента
        const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
  
        // Получаем текущую позицию курсора, относительно текущего контейнера
        const clientOffset = monitor.getClientOffset();
  
        // Вычисляем координаты курсора и координаты середины карточки на которую мы навели наш перетаскиваемый ингредиент
        const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;
  
        // Условие для перетаскивании элементов сверху вниз
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
          return;
        }
  
        // Условие для перетаскивании элементов снизу вверх
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
          return;
        }
  
        dispatch(
          moveBurgerIngredient({
            dragIndex,
            hoverIndex,
          })
        );
  
        item.index = hoverIndex;
      },
    });
  
    const [{ isDragging }, drag, preview] = useDrag({
      type: DragType.Topping,
      canDrag: !pending,
      item: (): ToppingDragItem => ({
        ingredient,
        index,
        previewWidth: ref.current?.getBoundingClientRect().width,
      }),
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    });
  
    useEffect(() => {
      preview(getEmptyImage(), { captureDraggingState: true });
    }, [preview]);
  
    drag(drop(ref));
  
    return (
      <div ref={ref} style={{ opacity: isDragging ? 0 : 1 }}>
        <WrappedComponent {...props} />
      </div>
    );
  }

  return DraggableItem;
}

export default draggable;
