import React from "react";
import { nanoid } from "@reduxjs/toolkit";
import { useNavigate } from "react-router";
import { Counter, CurrencyIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "../burger-ingredients.module.css";
import { useAppDispatch, useAppLocation, useAppSelector } from "../../../hooks";
import { initIngredientDetails } from "../../../features/ingredients/ingredients-slice";
import { addBurgerIngredient } from "../../../features/burger-constructor/burger-constructor-slice";
import { IIngredient, IngredientType } from "../../../utils/types";

export interface IngredientItemProps {
  ingredient: IIngredient;
  preview?: boolean;
  mobile?: boolean;
}

function IngredientItem({ ingredient, preview, mobile }: IngredientItemProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useAppLocation();
  const pending = useAppSelector((store) => store.createOrder.request);
  const amount = useAppSelector(({ burgerConstructor: { bun, toppings } }) => {
    if (ingredient.type === IngredientType.Bun) {
      return bun?._id === ingredient._id ? (mobile ? 1 : 2) : 0;
    }

    return toppings.filter(({ _id }) => _id === ingredient._id).length;
  });

  const content = (
    <>
      <img src={mobile ? ingredient.image_mobile : ingredient.image} alt="" />
      <span className={styles.price}>
        <span className="text text_type_digits-default">{ingredient.price}</span>
        <CurrencyIcon type="primary" />
      </span>
      <span className="text text_type_main-default">{ingredient.name}</span>
    </>
  );

  if (preview) return <div className={styles.item}>{content}</div>;

  return (
    <div className={styles.card}>
      {amount > 0 && (
        <div className={styles.badge} aria-hidden="true">
          <Counter count={amount} size={mobile ? "small" : "default"} extraClass="m-1" />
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
      {mobile && (
        <button
          type="button"
          className={styles.add}
          disabled={pending}
          aria-label={`Добавить: ${ingredient.name}`}
          onClick={() => dispatch(addBurgerIngredient({ ingredient: { ...ingredient, uid: nanoid() } }))}
        >
          Добавить
        </button>
      )}
    </div>
  );
}

export default IngredientItem;
