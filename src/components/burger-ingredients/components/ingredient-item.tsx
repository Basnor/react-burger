import React from "react";
import { useNavigate } from "react-router";
import { Counter, CurrencyIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "../burger-ingredients.module.css";
import { useAppDispatch, useAppLocation, useAppSelector } from "../../../hooks";
import { initIngredientDetails } from "../../../features/ingredients/ingredients-slice";
import { IIngredient, IngredientType } from "../../../utils/types";

export interface IngredientItemProps {
  ingredient: IIngredient;
  preview?: boolean;
}

function IngredientItem({ ingredient, preview }: IngredientItemProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useAppLocation();
  const amount = useAppSelector(({ burgerConstructor: { bun, toppings } }) => {
    if (ingredient.type === IngredientType.Bun) {
      return bun?._id === ingredient._id ? 2 : 0;
    }

    return toppings.filter(({ _id }) => _id === ingredient._id).length;
  });

  const content = (
    <>
      <img src={ingredient.image} alt="" />
      <span className={styles.price}>
        <span className="text text_type_digits-default">{ingredient.price}</span>
        <CurrencyIcon type="primary" />
      </span>
      <span className={`${styles.itemName} text text_type_main-default`}>{ingredient.name}</span>
    </>
  );

  if (preview) return <div className={styles.item}>{content}</div>;

  return (
    <div className={styles.card}>
      {amount > 0 && (
        <div className={styles.badge} aria-hidden="true">
          <Counter count={amount} size="small" extraClass="m-1" />
        </div>
      )}
      <button
        className={styles.item}
        type="button"
        data-cy="ingredient"
        aria-label={`Детали ингредиента: ${ingredient.name}${amount ? `, выбрано ${amount}` : ""}`}
        onClick={() => {
          dispatch(initIngredientDetails({ ingredientId: ingredient._id }));
          navigate(`/ingredients/${ingredient._id}`, { state: { backgroundLocation: location } });
        }}
      >
        {content}
      </button>
    </div>
  );
}

export default IngredientItem;
