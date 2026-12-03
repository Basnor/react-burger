import React from "react";
import { CurrencyIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import { useAppSelector } from "../../../hooks";
import { selectConstructorPrice } from "../../../features/burger-constructor/burger-constructor-slice";

function BurgerConstructorPrice() {
  const price = useAppSelector((store) => selectConstructorPrice(store.burgerConstructor));

  return (
    <>
      <span className="text text_type_digits-medium mr-2" data-cy="constructor-price">{price}</span>
      <CurrencyIcon type="primary" />
    </>
  );
}

export default BurgerConstructorPrice;
