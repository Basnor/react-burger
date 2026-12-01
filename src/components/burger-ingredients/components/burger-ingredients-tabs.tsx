import React, { useState, useEffect, useRef } from "react";

import styles from "../burger-ingredients.module.css";
import { IngredientType } from "../../../utils/types";
import { IngredientTypeProps } from "../burger-ingredients";

interface BurgerIngredientsTabsProps {
  ingredientTypes: IngredientTypeProps[];
  observableRef: React.RefObject<HTMLDivElement>;
  mobile: boolean;
}

function BurgerIngredientsTabs(props: BurgerIngredientsTabsProps) {
  const { ingredientTypes, observableRef, mobile } = props;

  const [current, setCurrent] = useState<string>(IngredientType.Bun);

  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ingredients = observableRef.current;
    if (!ingredients) return;

    const scrollContainer = mobile ? window : ingredients;
    const stickyBoundary = mobile ? tabsRef.current : ingredients;
    const sections = Array.from(ingredients.querySelectorAll("section[id]")).reverse();

    function updateCurrent() {
      const bounds = stickyBoundary?.getBoundingClientRect();
      const top = (mobile ? bounds?.bottom : bounds?.top) ?? 0;
      const active = sections.find((section) => section.getBoundingClientRect().top <= top + 12);
      setCurrent(active?.id ?? IngredientType.Bun);
    }

    updateCurrent();
    scrollContainer.addEventListener("scroll", updateCurrent, { passive: true });
    window.addEventListener("resize", updateCurrent);
    return () => {
      scrollContainer.removeEventListener("scroll", updateCurrent);
      window.removeEventListener("resize", updateCurrent);
    };
  }, [mobile, observableRef]);

  const handleClick = (tab: string) => {
    if (!observableRef.current) {
      return;
    }

    Array.from(observableRef.current.children)
      .find((section) => section.id === tab)
      ?.scrollIntoView();

    setCurrent(tab);
  };

  return (
    <div ref={tabsRef} className={`${styles.tabs} mb-10`}>
      {ingredientTypes.map((tab) => {
        return (
          <button
            key={tab.value}
            type="button"
            className={styles.tab}
            aria-controls={tab.value}
            aria-current={current === tab.value ? "true" : undefined}
            onClick={() => handleClick(tab.value)}
          >
            {tab.name}
          </button>
        );
      })}
    </div>
  );
}

export default BurgerIngredientsTabs;
