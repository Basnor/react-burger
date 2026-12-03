import React from "react";

import styles from "./create-order.module.css";
import done from "../../images/done.svg";
import { useAppSelector } from "../../hooks";

function CreateOrder() {
  const { orderDetails } = useAppSelector((store) => store.createOrder);

  return (
    <div className={`${styles.wrapper} pl-25 pr-25`}>
      <p className={`${styles.title} text text_type_main-medium`}>Заказ оформлен</p>
      <h1 className={`${styles.number} text text_type_digits-large mt-30 mb-8`}>
        {orderDetails?.order.number}
      </h1>
      <span className="text text_type_main-medium mb-15">идентификатор заказа</span>
      <img src={done} className={styles.done} alt="Заказ подтвержден" />
      <h2 className="text text_type_main-default mt-15 mb-2">
        Ваш заказ начали готовить
      </h2>
      <span className="text text_type_main-default text_color_inactive mb-30">
        Дождитесь готовности на орбитальной станции
      </span>
    </div>
  );
}

export default CreateOrder;
