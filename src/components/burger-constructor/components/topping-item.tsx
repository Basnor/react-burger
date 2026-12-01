import React from "react";
import {
  ConstructorElement,
  DragIcon,
} from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "../burger-constructor.module.css";
import { IIngredient } from "../../../utils/types";
import { useAppDispatch, useAppSelector } from "../../../hooks";
import { removeBurgerIngredient } from "../../../features/burger-constructor/burger-constructor-slice";

export interface ToppingItemProps {
  ingredient: IIngredient & { uid: string };
  index: number;
}

function ToppingItem(props: ToppingItemProps) {
  const { ingredient } = props;

  const dispatch = useAppDispatch();
  const pending = useAppSelector((store) => store.createOrder.request);
  
  const handleRemove = () => {
    dispatch(
      removeBurgerIngredient({
        ingredient
      })
    );
  };

  return (
    <div className={styles.topping} data-cy="constructor-topping">
      <DragIcon type="primary" />
      <ConstructorElement
        text={ingredient.name}
        price={ingredient.price}
        thumbnail={ingredient.image_mobile}
        extraClass="mr-2"
        isLocked={pending}
        handleClose={handleRemove}
      />
    </div>
  );
}

export default ToppingItem;
