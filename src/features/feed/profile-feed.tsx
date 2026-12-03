import React from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router";

import styles from "./profile-feed.module.css";
import Modal from "../../components/modal/modal";
import OrderFeedItem from "../../components/order-feed-item/order-feed-item";
import { useAppSelector } from "../../hooks";
import { ROUTES } from "../../utils/contants";

function ProfileFeed() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { backgroundLocation?: ReturnType<typeof useLocation> } | null;
  const { orderId } = useParams<{ orderId?: string }>();
  const orders = useAppSelector((state) => state.feed.orders);

  const handleModalClose = () => {
    navigate(state?.backgroundLocation || ROUTES.ORDERS, { replace: true, preventScrollReset: true });
  }

  return (
    <div className={styles.wrapper}>
      <h1 className={`${styles.title} text text_type_main-medium`}>История заказов</h1>
      <ul className={`${styles.orders} pr-2`} data-cy="profile-order-list">
        {orders?.length ? (
          [...orders].reverse().map((order) => (
            <li key={order._id}>
              <OrderFeedItem order={order} />
            </li>
          ))
        ) : (
          <></>
        )}
      </ul>
      {orderId && state?.backgroundLocation && (
        <Modal label="Детали заказа" onClose={handleModalClose}>
          <Outlet />
        </Modal>
      )}
    </div>
  );
}

export default ProfileFeed;
