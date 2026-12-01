import React from "react";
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
  const { checkout, disabled, pending } = useCheckout();
  const hasIngredients = useAppSelector(({ burgerConstructor }) =>
    !!burgerConstructor.bun || burgerConstructor.toppings.length > 0
  );

  const [{ isDragging }, dropRef] = useDrop({
    accept: DragType.Ingredient,
    canDrop: () => !pending,
    collect: (monitor) => ({
      isDragging: monitor.canDrop(),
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
    <>
      <div
        className={`${styles.wrapper} mt-25`}
        data-cy="constructor-drop-zone"
        ref={dropRef}
        onDragOver={(e) => e.preventDefault()}
      >
        <div className={styles.layers}>
          <BurgerConstructorBuns>
            <BurgerConstructorToppings />
          </BurgerConstructorBuns>
          {hasIngredients && (
            <div className={`${styles.pricing} mt-10 mr-8`}>
              <BurgerConstructorPrice />
              <Button
                htmlType="button"
                type="primary"
                size="large"
                extraClass="ml-10"
                onClick={() => void checkout(ROUTES.HOME)}
                disabled={disabled}
              >
                Оформить заказ
              </Button>
            </div>
          )}
        </div>
        <BurgerConstructorEmptyState isDragging={isDragging} />
      </div>
    </>
  );
}

export default React.memo(BurgerConstructor);
