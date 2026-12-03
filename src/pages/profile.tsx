import React, { useEffect } from "react";
import { Outlet, useLocation, useParams } from "react-router";

import styles from "./profile.module.css";
import ProfileSidebar from "../components/profile-sidebar/profile-sidebar";
import OrderDetails from "../components/order-details/order-details";
import { useAppDispatch } from "../hooks";
import { connect, disconnect } from "../features/feed/feed-slice";
import { ORDERS_URL } from "../utils/contants";

function Profile() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const state = location.state as { backgroundLocation?: ReturnType<typeof useLocation> } | null;
  const { orderId } = useParams<{ orderId?: string }>();

  useEffect(() => {
    dispatch(connect({url: ORDERS_URL, token: true}));

    return () => {
      dispatch(disconnect());
    };
  }, [dispatch]);

  return (
    <>
      {!orderId || state?.backgroundLocation ? (
        <main className={styles.wrapper}>
          <ProfileSidebar />
          <Outlet />
        </main>
      ) : (
        <main className={styles.order}>
          <OrderDetails />
        </main>
      )}
    </>
  );
}

export default Profile;
