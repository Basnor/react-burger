import React from "react";
import {
  CurrencyIcon,
  DeleteIcon,
  DragIcon,
  LockIcon,
} from "@ya.praktikum/react-developer-burger-ui-components";

import type { IIngredient } from "../../../utils/types";
import styles from "../burger-constructor.module.css";

interface ConstructorIngredientRowProps {
  ingredient: IIngredient;
  position?: "top" | "bottom";
  onRemove?: () => void;
  preview?: boolean;
}

function ConstructorIngredientRow({ ingredient, position, onRemove, preview }: ConstructorIngredientRowProps) {
  return (
    <div
      className={styles.row}
      data-position={position}
      data-cy={position || preview ? undefined : "constructor-topping"}
    >
      <span className={styles.handle} aria-hidden="true">
        {!position && <DragIcon type={onRemove ? "primary" : "secondary"} />}
      </span>
      <img className={styles.thumbnail} src={ingredient.image_mobile} alt="" />
      <span className={styles.name}>
        {ingredient.name}
        {position && <span className={styles.position}>{position === "top" ? "Верх" : "Низ"}</span>}
      </span>
      <span className={styles.rowPrice}>
        <span className="text text_type_digits-default">{ingredient.price}</span>
        <CurrencyIcon type="primary" />
      </span>
      {onRemove ? (
        <button
          type="button"
          className={styles.remove}
          aria-label={`Удалить ${ingredient.name}`}
          tabIndex={preview ? -1 : undefined}
          onClick={onRemove}
        >
          <DeleteIcon type="primary" />
        </button>
      ) : (
        <span className={styles.lock} role="img" aria-label="Закреплено">
          <LockIcon type="secondary" />
        </span>
      )}
    </div>
  );
}

export default ConstructorIngredientRow;
