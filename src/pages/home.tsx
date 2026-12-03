import React, { useCallback, useEffect } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Outlet, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "./home.module.css";
import BurgerConstructor from "../components/burger-constructor/burger-constructor";
import BurgerConstructorPrice from "../components/burger-constructor/components/burger-constructor-price";
import MobileOrder from "../components/burger-constructor/mobile-order";
import BurgerIngredients from "../components/burger-ingredients/burger-ingredients";
import CustomDragLayer from "../components/custom-drag-layer/custom-drag-layer";
import Modal from "../components/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks";
import useMobileLayout from "../hooks/use-mobile-layout";
import { clearIngredientDetails, initIngredientDetails } from "../features/ingredients/ingredients-slice";
import { getUser } from "../features/user/user-slice";
import { ROUTES } from "../utils/contants";
import { getCookie } from "../utils/cookie";

function Home() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const mobile = useMobileLayout();
  const state = location.state as { backgroundLocation?: ReturnType<typeof useLocation>; openedOrderFromCatalog?: boolean } | null;

  const { ingredients, ingredientDetails, request, error, loaded } = useAppSelector((store) => store.ingredients);
  const orderOpen = searchParams.get("order") === "1";
  const orderDetails = useAppSelector((store) => store.createOrder.orderDetails);
  const { ingredientId } = useParams<{ ingredientId?: string }>();

  useEffect(() => {
    if (getCookie("accessToken")) void dispatch(getUser());
  }, [dispatch]);

  useEffect(() => {
    if (!ingredientId) return;

    dispatch(initIngredientDetails({ ingredientId }));
    return () => {
      dispatch(clearIngredientDetails());
    };
  }, [dispatch, ingredients, ingredientId]);

  const closeOrder = useCallback(() => {
    if (state?.openedOrderFromCatalog) {
      navigate(-1);
      return;
    }

    const next = new URLSearchParams(searchParams);
    next.delete("order");
    setSearchParams(next, { replace: true, preventScrollReset: true });
  }, [navigate, searchParams, setSearchParams, state?.openedOrderFromCatalog]);

  useEffect(() => {
    if (orderDetails && orderOpen) closeOrder();
  }, [closeOrder, orderDetails, orderOpen]);

  function openOrder() {
    const next = new URLSearchParams(searchParams);
    next.set("order", "1");
    setSearchParams(next, { preventScrollReset: true, state: { openedOrderFromCatalog: true } });
  }

  if (ingredientId && !state?.backgroundLocation) {
    const missing = loaded && !request && !ingredients.some(({ _id }) => _id === ingredientId);

    return (
      <main className={styles.ingredient}>
        {error ? (
          <p role="alert">Не удалось загрузить ингредиент.</p>
        ) : ingredientDetails?._id === ingredientId ? <Outlet /> : (
          <p role="status">{missing ? "Ингредиент не найден" : "Загружаем ингредиент…"}</p>
        )}
      </main>
    );
  }

  return (
    <main className={styles.wrapper}>
      {mobile ? (
        <>
          <BurgerIngredients mobile />
          <div className={styles.orderBar}>
            <span className={styles.price}><BurgerConstructorPrice /></span>
            <Button type="primary" size="medium" htmlType="button" onClick={openOrder}>
              Смотреть заказ
            </Button>
          </div>
          {!ingredientId && !orderDetails && orderOpen && (
            <Modal label="Заказ" onClose={closeOrder}>
              <MobileOrder />
            </Modal>
          )}
        </>
      ) : (
        <>
          <div className={styles.intro}>
            <h1>Соберите бургер</h1>
            <p>Выберите ингредиенты слева и перетащите их вправо</p>
          </div>
          <div className={styles.columns}>
            <DndProvider backend={HTML5Backend}>
              <BurgerIngredients />
              <BurgerConstructor />
              <CustomDragLayer />
            </DndProvider>
          </div>
        </>
      )}
      {ingredientId && ingredientDetails && (
        <Modal
          label="Детали ингредиента"
          onClose={() => navigate(state?.backgroundLocation || ROUTES.HOME, { replace: true, preventScrollReset: true })}
        >
          <Outlet />
        </Modal>
      )}
    </main>
  );
}

export default Home;
