import React, { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router";

import styles from "./feed.module.css";
import { useAppDispatch } from "../hooks";
import useMobileLayout from "../hooks/use-mobile-layout";
import OrderFeed from "../features/feed/order-feed";
import OrderFeedStats from "../components/order-feed-stats/order-feed-stats";
import { connect, disconnect } from "../features/feed/feed-slice";
import Modal from "../components/modal/modal";
import { ALL_ORDERS_URL, ROUTES } from "../utils/contants";

function Feed() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const mobile = useMobileLayout();
  const [showStats, setShowStats] = useState(false);
  const state = location.state as { backgroundLocation?: ReturnType<typeof useLocation> } | null;
  const { orderId } = useParams<{ orderId?: string }>();

  useEffect(() => {
    dispatch(connect({ url: ALL_ORDERS_URL }));
    return () => {
      dispatch(disconnect());
    };
  }, [dispatch]);

  if (orderId && !state?.backgroundLocation) {
    return <main className={styles.order}><Outlet /></main>;
  }

  return (
    <main className={styles.wrapper}>
      {mobile && (
        <>
          <h1 className={`${styles.title} text text_type_main-medium`}>Лента заказов</h1>
          <div className={styles.tabs} role="group" aria-label="Раздел ленты">
            <button type="button" aria-pressed={!showStats} onClick={() => setShowStats(false)}>Заказы</button>
            <button type="button" aria-pressed={showStats} onClick={() => setShowStats(true)}>Статистика</button>
          </div>
        </>
      )}
      {(!mobile || !showStats) && <OrderFeed showTitle={!mobile} />}
      {(!mobile || showStats) && <OrderFeedStats />}
      {orderId && (
        <Modal
          label="Детали заказа"
          onClose={() => navigate(state?.backgroundLocation || ROUTES.FEED, { replace: true, preventScrollReset: true })}
        >
          <Outlet />
        </Modal>
      )}
    </main>
  );
}

export default Feed;
