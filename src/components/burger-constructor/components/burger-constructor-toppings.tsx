import React, { useLayoutEffect, useRef, useState } from "react";

import styles from "../burger-constructor.module.css";
import { useAppSelector } from "../../../hooks";
import draggable from "./draggable";
import ToppingItem from "./topping-item";

const DraggableToppingItem = draggable(ToppingItem);

interface BurgerConstructorToppingsProps {
  onScrollbarWidthChange: (width: number) => void;
}

function BurgerConstructorToppings({ onScrollbarWidthChange }: BurgerConstructorToppingsProps) {
  const toppings = useAppSelector((store) => store.burgerConstructor.toppings);
  const hasToppings = toppings.length > 0;
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [hasMoreAbove, setHasMoreAbove] = useState(false);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;
    if (!viewport || !list) {
      onScrollbarWidthChange(0);
      return;
    }

    const updateScrollCues = () => {
      const { scrollHeight, clientHeight, scrollTop } = viewport;
      const maxScroll = scrollHeight - clientHeight;
      setHasMoreAbove(maxScroll > 1 && scrollTop > 1);
      setHasMoreBelow(maxScroll - scrollTop > 1);
    };

    const updateLayout = () => {
      onScrollbarWidthChange(viewport.offsetWidth - viewport.clientWidth);
      updateScrollCues();
    };

    updateLayout();
    viewport.addEventListener("scroll", updateScrollCues, { passive: true });

    const observer = new ResizeObserver(updateLayout);
    observer.observe(viewport);
    observer.observe(list);

    return () => {
      viewport.removeEventListener("scroll", updateScrollCues);
      observer.disconnect();
    };
  }, [hasToppings, onScrollbarWidthChange]);

  if (!hasToppings) return null;

  const scrollable = hasMoreAbove || hasMoreBelow;

  return (
    <div className={styles.toppingsPanel} data-scrollable={scrollable ? "true" : undefined}>
      <div
        ref={viewportRef}
        className={styles.toppingsViewport}
        role="region"
        aria-label="Выбранные начинки"
        tabIndex={scrollable ? 0 : undefined}
      >
        <ul ref={listRef} className={styles.toppings}>
          {toppings.map((ingredient, index) => (
            <li key={ingredient.uid}>
              <DraggableToppingItem ingredient={ingredient} index={index} />
            </li>
          ))}
        </ul>
      </div>
      {hasMoreAbove && (
        <div className={`${styles.toppingsFade} ${styles.toppingsFadeTop}`} aria-hidden="true" data-cy="toppings-fade-top" />
      )}
      {hasMoreBelow && (
        <div className={`${styles.toppingsFade} ${styles.toppingsFadeBottom}`} aria-hidden="true" data-cy="toppings-fade-bottom" />
      )}
    </div>
  );
}

export default BurgerConstructorToppings;
