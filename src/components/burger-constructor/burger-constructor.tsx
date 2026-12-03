import React, { useEffect } from "react";
import { useDrop } from "react-dnd";
import { Button } from "@ya.praktikum/react-developer-burger-ui-components";
import { nanoid } from "@reduxjs/toolkit";

import styles from "./burger-constructor.module.css";
import BurgerConstructorBuns from "./components/burger-constructor-buns";
import { DragType, IIngredient } from "../../utils/types";
import { useAppDispatch, useAppSelector } from "../../hooks";
import BurgerConstructorToppings from "./components/burger-constructor-toppings";
import { addBurgerIngredient, selectConstructorIngredients } from "../../features/burger-constructor/burger-constructor-slice";
import BurgerConstructorPrice from "./components/burger-constructor-price";
import BurgerConstructorEmptyState from "./components/burger-constructor-empty-state";
import { getCookie } from "../../utils/cookie";
import { getUser } from "../../features/user/user-slice";

import useCheckout from "./use-checkout";

function BurgerConstructor() {
  const dispatch = useAppDispatch();
  const { checkout, disabled } = useCheckout();
  const constructorIngredients = useAppSelector((store) => selectConstructorIngredients(store.burgerConstructor));

  useEffect(() => {
    if (!getCookie("accessToken")) {
      return;
    }

    dispatch(getUser());
  }, [dispatch]);

  const [{ isDragging }, dropRef] = useDrop({
    accept: DragType.Ingredient,
    collect: (monitor) => ({
      isDragging: monitor.canDrop(),
    }),
    drop: (ingredient: IIngredient) =>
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
        className={`${styles.wrapper} ml-4 mr-4 mt-25`}
        data-cy="constructor-drop-zone"
        ref={dropRef}
        onDragOver={(e) => e.preventDefault()}
      >
        <div className={styles.layers}>
          <BurgerConstructorBuns>
            <BurgerConstructorToppings />
          </BurgerConstructorBuns>
          {!!constructorIngredients.length && (
            <div className={`${styles.pricing} mt-10 mr-8`}>
              <BurgerConstructorPrice />
              <Button
                htmlType="button"
                type="primary"
                size="large"
                extraClass="ml-10"
                onClick={checkout}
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
