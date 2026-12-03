import React from "react";
import { Link } from "react-router";
import { CurrencyIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "./order-feed-item.module.css";
import { useAppLocation, useAppSelector } from "../../hooks";
import { IOrderFeedItem } from "../../utils/types";
import { ROUTES } from "../../utils/contants";
import { getOrderIngredients } from "../../utils/order-ingredients";
import { getDay, getTime } from "../../utils/helpers";

const MAX_VISIBLE_INGREDIENTS = 6;

interface OrderFeedItemProps {
  order: IOrderFeedItem;
}

function OrderFeedItem(props: OrderFeedItemProps) {
  const { order } = props;

  const location = useAppLocation();
  const ingredients = useAppSelector((store) => store.ingredients.ingredients);
  const { items, price } = getOrderIngredients(order.ingredients, ingredients);

  return (
    <Link
      to={{
        pathname: location.pathname === ROUTES.FEED
          ? `${ROUTES.FEED}/${order._id}`
          : `${ROUTES.ORDERS}/${order._id}`
      }}
      state={{backgroundLocation: location}}
      className={`${styles.order} pt-6 pr-6 pb-6 pl-6`}
    >
      <span className="text text_type_digits-default">#{order.number}</span>
      <span className="text text_type_main-default text_color_inactive">
        {`${getDay(order.createdAt)}, ${getTime(order.createdAt)}`}
      </span>
      <p className={`${styles.name} text text_type_main-medium`}>
        {order.name}
      </p>
      <ul className={styles.ingredients}>
        {items
          .slice(0, MAX_VISIBLE_INGREDIENTS)
          .map(({ ingredient }, index) => (
            <li className={styles.ingredient} key={ingredient._id}>
              <img
                className={styles.image}
                src={ingredient.image_mobile}
                alt={ingredient.name}
              />
              {index === 0 && items.length > MAX_VISIBLE_INGREDIENTS && (
                <div className={styles.overlay}>
                  <span className="text text_type_main-default">
                    +{items.length - MAX_VISIBLE_INGREDIENTS}
                  </span>
                </div>
              )}
            </li>
          ))}
      </ul>
      <div className={`${styles.price} mt-1 mb-2`}>
        <span className="text text_type_digits-default">{price}</span>
        <CurrencyIcon type="primary" />
      </div>
    </Link>
  );
}

export default OrderFeedItem;
