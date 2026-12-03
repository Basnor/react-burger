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
import { ROUTES } from "../utils/contants";

function Home() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { backgroundLocation?: ReturnType<typeof useLocation> };

  const { ingredients, ingredientDetails, request, error, loaded } = useAppSelector((store) => store.ingredients);
  const { ingredientId } = useParams<{ ingredientId?: string }>();

  useEffect(() => {
    if (!ingredientId) {
      return;
    }

    dispatch(initIngredientDetails({ ingredientId }));

    return () => {
      dispatch(clearIngredientDetails());
    };
  }, [dispatch, ingredients, ingredientId]);

  function handleModalClose() {
    navigate(state?.backgroundLocation || ROUTES.HOME, { replace: true, preventScrollReset: true });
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
      <DndProvider backend={HTML5Backend}>
        <BurgerIngredients />
        <BurgerConstructor />
        <CustomDragLayer />
      </DndProvider>
      {ingredientId && ingredientDetails && (
        <Modal onClose={handleModalClose}>
          <Outlet />
        </Modal>
      )}
    </main>
  );
}

export default Home;
