import React from "react";

import styles from "../burger-constructor.module.css";

function BurgerConstructorEmptyState() {
  return (
    <div className={styles.empty}>
      <h2>Начните с булки</h2>
      <p>Перетащите её сюда, затем добавьте начинку и соусы по вкусу.</p>
    </div>
  );
}

export default BurgerConstructorEmptyState;
