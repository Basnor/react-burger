import React, { useEffect, useRef, useState } from "react";

import styles from "./burger-ingredients.module.css";
import { IngredientType } from "../../utils/types";
import { useAppSelector } from "../../hooks";
import BurgerIngredientsTabs from "./components/burger-ingredients-tabs";
import draggable from "./components/draggable";
import IngredientItem from "./components/ingredient-item";

export type IngredientTypeProps = {
  name: string;
  value: IngredientType;
};

const availableIngredientTabs: IngredientTypeProps[] = [
  {
    name: "Булки",
    value: IngredientType.Bun,
  },
  {
    name: "Соусы",
    value: IngredientType.Sause,
  },
  {
    name: "Начинки",
    value: IngredientType.Main,
  },
];

const DraggableIngredientItem = draggable(IngredientItem);

function scrollCatalogOnKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
  const catalog = event.currentTarget;
  if (event.target !== catalog || event.altKey || event.ctrlKey || event.metaKey) return;

  const page = catalog.clientHeight * 0.9;
  let top = catalog.scrollTop;

  switch (event.key) {
    case "ArrowUp": top -= 40; break;
    case "ArrowDown": top += 40; break;
    case "PageUp": top -= page; break;
    case "PageDown": top += page; break;
    case " ": top += event.shiftKey ? -page : page; break;
    case "Home": top = 0; break;
    case "End": top = catalog.scrollHeight; break;
    default: return;
  }

  event.preventDefault();
  catalog.scrollTo({ top });
}

function BurgerIngredients({ mobile = false }: { mobile?: boolean }) {
  const Item = mobile ? IngredientItem : DraggableIngredientItem;
  const ingredientsRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const selectedSectionRef = useRef<{ value: IngredientType; scrollTop: number }>();
  const [current, setCurrent] = useState(IngredientType.Bun);
  const [hasMoreAbove, setHasMoreAbove] = useState(false);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const { ingredients, error, request } = useAppSelector((store) => store.ingredients);

  useEffect(() => {
    const catalog = ingredientsRef.current;
    if (!catalog) return;

    const sections = availableIngredientTabs.flatMap(({ value }) => {
      const element = catalog.querySelector<HTMLElement>(`#${value}`);
      return element ? [{ element, value }] : [];
    }).reverse();
    const scrollContainer = mobile ? window : catalog;

    const updateScrollState = () => {
      const bounds = mobile ? tabsRef.current?.getBoundingClientRect() : catalog.getBoundingClientRect();
      const top = (mobile ? bounds?.bottom : bounds?.top) ?? 0;
      const active = sections.find(({ element }) => element.getBoundingClientRect().top <= top + 12);

      if (mobile) {
        setCurrent(active?.value ?? IngredientType.Bun);
        return;
      }

      const { scrollHeight, clientHeight, scrollTop } = catalog;
      const maxScroll = scrollHeight - clientHeight;
      const moreBelow = maxScroll - scrollTop > 2;
      const atEnd = maxScroll > 2 && !moreBelow;
      const visibleSection = atEnd ? sections[0] : active;
      setHasMoreAbove(maxScroll > 2 && scrollTop > 2);
      setHasMoreBelow(moreBelow);
      if (selectedSectionRef.current?.scrollTop !== scrollTop) {
        selectedSectionRef.current = undefined;
      }
      setCurrent(selectedSectionRef.current?.value ?? visibleSection?.value ?? IngredientType.Bun);
    };

    updateScrollState();
    scrollContainer.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    const observer = mobile ? null : new ResizeObserver(updateScrollState);
    observer?.observe(catalog);
    sections.forEach(({ element }) => observer?.observe(element));

    return () => {
      scrollContainer.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      observer?.disconnect();
    };
  }, [mobile]);

  function selectSection(tab: IngredientType) {
    const catalog = ingredientsRef.current;
    const section = catalog?.querySelector<HTMLElement>(`#${tab}`);
    if (!catalog || !section) return;

    if (mobile) {
      section.scrollIntoView();
    } else {
      const top = section.getBoundingClientRect().top - catalog.getBoundingClientRect().top;
      catalog.scrollTo({ top: catalog.scrollTop + top, behavior: "instant" });
      // Keep the clicked tab at the offset the catalog can actually reach.
      selectedSectionRef.current = { value: tab, scrollTop: catalog.scrollTop };
    }
    setCurrent(tab);
  }

  const filteredIngredients = (type: IngredientType) => {
    if (error) {
      return [];
    }

    return ingredients.filter((ingredient) => ingredient.type === type);
  };

  return (
    <div className={styles.wrapper}>
      {mobile && <h1 className="text text_type_main-large mt-10 mb-5">Соберите бургер</h1>}

      <BurgerIngredientsTabs
        ingredientTypes={availableIngredientTabs}
        tabsRef={tabsRef}
        current={current}
        onSelect={selectSection}
      />

      {request && !ingredients.length && <p role="status">Загружаем ингредиенты…</p>}
      {error && <p role="alert">Не удалось загрузить ингредиенты.</p>}
      <div className={styles.catalog}>
        <div
          ref={ingredientsRef}
          className={styles.ingredients}
          role={mobile ? undefined : "region"}
          aria-label={mobile ? undefined : "Каталог ингредиентов"}
          tabIndex={mobile ? undefined : 0}
          onKeyDown={mobile ? undefined : scrollCatalogOnKeyDown}
        >
          {availableIngredientTabs.map((type) => {
            return (
              <section
                className={styles.category}
                id={type.value}
                key={type.value}
                aria-labelledby={`${type.value}-heading`}
              >
                <h2 id={`${type.value}-heading`} className={styles.sectionTitle}>{type.name}</h2>

                <div className={styles.group}>
                  {filteredIngredients(type.value).map((ingredient) => {
                    return (
                      <Item
                        key={ingredient._id}
                        ingredient={ingredient}
                        mobile={mobile}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
        {!mobile && hasMoreAbove && (
          <div className={`${styles.scrollFade} ${styles.scrollFadeTop}`} aria-hidden="true" data-cy="catalog-scroll-fade-top" />
        )}
        {!mobile && hasMoreBelow && (
          <div className={`${styles.scrollFade} ${styles.scrollFadeBottom}`} aria-hidden="true" data-cy="catalog-scroll-fade" />
        )}
      </div>
    </div>
  );
}

export default React.memo(BurgerIngredients);
