import React, { useEffect } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Outlet, useLocation, useNavigate, useParams } from "react-router";

import styles from "./home.module.css";
import BurgerConstructor from "../components/burger-constructor/burger-constructor";
import BurgerIngredients from "../components/burger-ingredients/burger-ingredients";
import CustomDragLayer from "../components/custom-drag-layer/custom-drag-layer";
import Modal from "../components/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks";
import { clearIngredientDetails, initIngredientDetails } from "../features/ingredients/ingredients-slice";
import { getUser } from "../features/user/user-slice";
import { ROUTES } from "../utils/contants";
import { getCookie } from "../utils/cookie";

function Home() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { backgroundLocation?: ReturnType<typeof useLocation> } | null;

  const { ingredients, ingredientDetails, request, error, loaded } = useAppSelector((store) => store.ingredients);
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
