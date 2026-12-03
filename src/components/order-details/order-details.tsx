import React, { useState } from "react";
import { useParams } from "react-router";
import { CurrencyIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "./order-details.module.css";
import { useAppSelector } from "../../hooks";
import { getOrderIngredients } from "../../utils/order-ingredients";
import { getDay, getTime } from "../../utils/helpers";
import { OrderStatus } from "../../utils/types";

function OrderDetails() {
  const { orderId } = useParams<{ orderId: string }>();
  return <OrderDetailsContent key={orderId} orderId={orderId} />;
}

function OrderDetailsContent({ orderId }: { orderId?: string }) {
  const ingredients = useAppSelector((store) => store.ingredients.ingredients);
  const { orders, error, hasSnapshot } = useAppSelector((store) => store.feed);

  const liveOrder = orders.find(({ _id }) => _id === orderId);
  const [lastOrder, setLastOrder] = useState(liveOrder);
  if (liveOrder && liveOrder !== lastOrder) {
    setLastOrder(liveOrder);
  }

  const order = liveOrder ?? lastOrder;
  if (!order) {
    return (
      <p className={styles.message} role="status">
        {error ? "Не удалось загрузить заказ" : hasSnapshot ? "Заказа нет в текущей ленте" : "Загружаем заказ…"}
      </p>
    );
  }

  const { items, price } = getOrderIngredients(order.ingredients, ingredients);

  return (
    <div className={`${styles.wrapper} p-15`}>
      <h2 className={`${styles.title} text text_type_main-medium`}>Детали заказа</h2>
      <span className={`${styles.number} text text_type_digits-default mb-10`}>#{order.number}</span>
      <h1 className="text text_type_main-medium mb-3">
        {order.name}
      </h1>
      <span className={`${styles.status} text text_type_main-default mb-15`}>
        {order.status === OrderStatus.Done ? "Выполнен" : "Готовится"}
      </span>
      <h2 className="text text_type_main-medium mb-6">
        Состав:
      </h2>
      <ul className={styles.ingredients}>
        {items.map(({ ingredient, count }) => (
          <li className={styles.ingredient} key={ingredient._id}>
            <img
              className={styles.image}
              src={ingredient.image_mobile}
              alt={ingredient.name}
            />
            <h2 className={`${styles.name} text_type_main-default`}>
              {ingredient.name}
            </h2>
            <span className={`${styles.price} text text_type_digits-default`}>
              {`${count} x ${ingredient.price}`}
              <CurrencyIcon type="primary" />
            </span>
          </li>
        ))}
      </ul>
      <div className={`${styles.total} mt-10`}>
        <span className="text text_type_main-default text_color_inactive">
          {`${getDay(order.createdAt)}, ${getTime(order.createdAt)}`}
        </span>
        <div className={styles.price}>
          <span className="text text_type_digits-default">{price}</span>
          <CurrencyIcon type="primary" />
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
