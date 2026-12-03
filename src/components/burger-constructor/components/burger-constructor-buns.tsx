import React, { ReactNode } from "react";

import { useAppSelector } from "../../../hooks";
import styles from "../burger-constructor.module.css";
import ConstructorIngredientRow from "./constructor-ingredient-row";

interface BurgerConstructorBunsProps {
  children: ReactNode;
}

function BurgerConstructorBuns({ children }: BurgerConstructorBunsProps) {
  const bun = useAppSelector((store) => store.burgerConstructor.bun);

  return (
    <>
      {bun && (
        <div className={styles.fixedRow}>
          <ConstructorIngredientRow ingredient={bun} position="top" />
        </div>
      )}
      {children}
      {bun && (
        <div className={styles.fixedRow}>
          <ConstructorIngredientRow ingredient={bun} position="bottom" />
        </div>
      )}
    </>
  );
}

export default BurgerConstructorBuns;
