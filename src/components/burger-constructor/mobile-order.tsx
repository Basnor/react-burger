import React, { PointerEvent, useRef, useState } from "react";
import {
  Button,
  CurrencyIcon,
  DeleteIcon,
  DragIcon,
} from "@ya.praktikum/react-developer-burger-ui-components";

import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  moveBurgerIngredient,
  removeBurgerBun,
  removeBurgerIngredient,
} from "../../features/burger-constructor/burger-constructor-slice";
import { ROUTES } from "../../utils/contants";
import { IIngredient } from "../../utils/types";
import BurgerConstructorPrice from "./components/burger-constructor-price";
import useCheckout from "./use-checkout";
import styles from "./mobile-order.module.css";

type Row = {
  key: string;
  name: string;
  ingredient: IIngredient;
  index?: number;
  remove: () => void;
};

type Gesture = {
  row: Row;
  pointer: number;
  startX: number;
  startY: number;
  reorder: boolean;
};

function MobileOrder() {
  const dispatch = useAppDispatch();
  const { bun, toppings } = useAppSelector((store) => store.burgerConstructor);
  const { checkout, pending, disabled, error } = useCheckout();
  const [revealedRow, setRevealedRow] = useState<string>();
  const [dropIndex, setDropIndex] = useState<number>();
  const gestureRef = useRef<Gesture>();
  const listRef = useRef<HTMLUListElement>(null);

  const move = (from: number, to: number) => {
    if (from !== to && to >= 0 && to < toppings.length) {
      dispatch(moveBurgerIngredient({ dragIndex: from, hoverIndex: to }));
    }
  };

  const rows: Row[] = toppings.map((ingredient, index) => ({
    key: ingredient.uid,
    name: ingredient.name,
    ingredient,
    index,
    remove: () => dispatch(removeBurgerIngredient({ ingredient })),
  }));

  if (bun) {
    const bunRow = (position: string) => ({
      key: position,
      name: `${bun.name} (${position})`,
      ingredient: bun,
      remove: () => dispatch(removeBurgerBun()),
    });
    rows.unshift(bunRow("верх"));
    rows.push(bunRow("низ"));
  }

  function startGesture(event: PointerEvent<HTMLLIElement>, row: Row) {
    const target = event.target as HTMLElement;
    const reorder = !!target.closest("[data-reorder-handle]");
    if (pending || !event.isPrimary || event.button !== 0 || target.closest("button, summary, details")) return;

    gestureRef.current = { row, pointer: event.pointerId, startX: event.clientX, startY: event.clientY, reorder };
    if (reorder) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDropIndex(row.index);
    }
  }

  function dragTarget(event: PointerEvent<HTMLLIElement>) {
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-topping-index]");
    return target && listRef.current?.contains(target) ? Number(target.dataset.toppingIndex) : undefined;
  }

  function trackGesture(event: PointerEvent<HTMLLIElement>) {
    const active = gestureRef.current;
    if (!active?.reorder || active.pointer !== event.pointerId || !listRef.current) return;

    const bounds = listRef.current.getBoundingClientRect();
    if (event.clientY < bounds.top + 36) listRef.current.scrollBy(0, -16);
    if (event.clientY > bounds.bottom - 36) listRef.current.scrollBy(0, 16);

    const index = dragTarget(event);
    if (index !== undefined) setDropIndex(index);
  }

  function endGesture(event: PointerEvent<HTMLLIElement>) {
    const active = gestureRef.current;
    if (!active || active.pointer !== event.pointerId) return;

    if (active.reorder && active.row.index !== undefined) {
      const index = dragTarget(event);
      if (index !== undefined) move(active.row.index, index);
    } else {
      const dx = event.clientX - active.startX;
      const dy = event.clientY - active.startY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) {
        setRevealedRow(dx < 0 ? active.row.key : undefined);
      }
    }

    gestureRef.current = undefined;
    setDropIndex(undefined);
  }

  function remove(row: Row) {
    row.remove();
    setRevealedRow(undefined);
  }

  return (
    <section className={styles.order}>
      <h2 className="text text_type_main-medium">Заказ</h2>
      <ul ref={listRef} className={styles.rows} data-cy="mobile-order-rows">
        {rows.length === 0 && <li className={styles.empty}>Добавьте ингредиенты в каталоге</li>}
        {rows.map((row) => (
          <li
            className={styles.row}
            data-topping-index={row.index}
            data-revealed={revealedRow === row.key ? "true" : undefined}
            data-drop-target={dropIndex !== undefined && row.index === dropIndex ? "true" : undefined}
            key={row.key}
            onPointerDown={(event) => startGesture(event, row)}
            onPointerMove={trackGesture}
            onPointerUp={endGesture}
            onPointerCancel={() => {
              gestureRef.current = undefined;
              setDropIndex(undefined);
            }}
          >
            <div className={styles.line}>
              <span className={styles.handle} data-reorder-handle={row.index !== undefined ? "" : undefined} aria-hidden="true">
                {row.index !== undefined && <DragIcon type="secondary" />}
              </span>
              <img src={row.ingredient.image_mobile} alt="" />
              <span className={styles.name}>{row.name}</span>
              <span className={`${styles.price} text text_type_digits-default`}>
                {row.ingredient.price}<CurrencyIcon type="primary" />
              </span>
              <details className={styles.actions}>
                <summary aria-label={`Действия: ${row.name}`}>⋯</summary>
                <div>
                  {row.index !== undefined && row.index > 0 && (
                    <button type="button" disabled={pending} onClick={() => move(row.index!, row.index! - 1)}>Выше</button>
                  )}
                  {row.index !== undefined && row.index < toppings.length - 1 && (
                    <button type="button" disabled={pending} onClick={() => move(row.index!, row.index! + 1)}>Ниже</button>
                  )}
                  <button type="button" disabled={pending} onClick={() => remove(row)}>Удалить</button>
                </div>
              </details>
            </div>
            {revealedRow === row.key && (
              <button
                type="button"
                className={styles.delete}
                disabled={pending}
                aria-label={`Удалить: ${row.name}`}
                onClick={() => remove(row)}
              >
                <DeleteIcon type="primary" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <footer className={styles.checkout}>
        {!bun && <p className={styles.message}>Добавьте булку</p>}
        {error && <p role="alert" className={styles.message}>Не удалось оформить заказ. Попробуйте ещё раз.</p>}
        <div className={styles.footer}>
          <span className={styles.price}><BurgerConstructorPrice /></span>
          <Button
            type="primary"
            htmlType="button"
            size="medium"
            disabled={!bun || disabled}
            onClick={() => void checkout(`${ROUTES.HOME}?order=1`)}
          >
            {pending ? "Оформляем…" : "Заказать"}
          </Button>
        </div>
      </footer>
    </section>
  );
}

export default MobileOrder;
