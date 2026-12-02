import React, { useState, type CSSProperties } from "react";
import { useDrop } from "react-dnd";
import { Button } from "@ya.praktikum/react-developer-burger-ui-components";
import { nanoid } from "@reduxjs/toolkit";

import styles from "./burger-constructor.module.css";
import BurgerConstructorBuns from "./components/burger-constructor-buns";
import { DragType } from "../../utils/types";
import { useAppDispatch, useAppSelector } from "../../hooks";
import BurgerConstructorToppings from "./components/burger-constructor-toppings";
import { addBurgerIngredient } from "../../features/burger-constructor/burger-constructor-slice";
import BurgerConstructorPrice from "./components/burger-constructor-price";
import BurgerConstructorEmptyState from "./components/burger-constructor-empty-state";
import { ROUTES } from "../../utils/contants";
import type { IngredientDragItem } from "../burger-ingredients/components/draggable";
import useCheckout from "./use-checkout";

function BurgerConstructor() {
  const dispatch = useAppDispatch();
  const [scrollbarWidth, setScrollbarWidth] = useState(0);
  const { checkout, disabled, pending } = useCheckout();
  const hasIngredients = useAppSelector(({ burgerConstructor }) =>
    !!burgerConstructor.bun || burgerConstructor.toppings.length > 0
  );

  const [{ dropActive }, dropRef] = useDrop({
    accept: DragType.Ingredient,
    canDrop: () => !pending,
    collect: (monitor) => ({
      dropActive: monitor.isOver() && monitor.canDrop(),
    }),
    drop: ({ ingredient }: IngredientDragItem) =>
      dispatch(
        addBurgerIngredient({
          ingredient: {
            ...ingredient,
            uid: nanoid(),
          },
        })
      ),
  });

  return (
    <div
      className={styles.wrapper}
      style={{ "--toppings-native-gutter": `${scrollbarWidth}px` } as CSSProperties}
      data-cy="constructor-drop-zone"
      data-empty={hasIngredients ? undefined : "true"}
      data-drag-over={dropActive ? "true" : undefined}
      ref={dropRef}
      onDragOver={(event) => event.preventDefault()}
    >
      {hasIngredients ? (
        <>
          <div className={styles.layers}>
            <BurgerConstructorBuns>
              <BurgerConstructorToppings onScrollbarWidthChange={setScrollbarWidth} />
            </BurgerConstructorBuns>
          </div>
          <div className={styles.pricing}>
            <div className={styles.total}>
              <span>Итого</span>
              <span className={styles.totalPrice}><BurgerConstructorPrice /></span>
            </div>
            <Button
              htmlType="button"
              type="primary"
              size="medium"
              extraClass={styles.checkoutButton}
              onClick={() => void checkout(ROUTES.HOME)}
              disabled={disabled}
            >
              Оформить заказ
            </Button>
          </div>
        </>
      ) : (
        <BurgerConstructorEmptyState />
      )}
    </div>
  );
}

export default React.memo(BurgerConstructor);
