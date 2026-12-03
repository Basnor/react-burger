import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Logo, BurgerIcon, ListIcon, ProfileIcon, MenuIcon, ArrowDownIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import { ROUTES } from "../../utils/contants";
import { getCookie } from "../../utils/cookie";
import useMobileLayout from "../../hooks/use-mobile-layout";
import Modal from "../modal/modal";
import styles from "./app-header.module.css";

function AppHeader() {
  const mobile = useMobileLayout();
  const location = useLocation();
  const [menuLocation, setMenuLocation] = useState<string>();
  const closeMenu = () => setMenuLocation(undefined);

  return (
    <header className={styles.header}>
      <nav className={styles.navigation} aria-label="Основная навигация">
        {!mobile && (
          <div className={styles.links}>
            <NavLink to={ROUTES.HOME} end>
              <BurgerIcon type="primary" /> Конструктор
            </NavLink>
            <NavLink to={ROUTES.FEED}>
              <ListIcon type="primary" /> Лента заказов
            </NavLink>
          </div>
        )}
        <Link to={ROUTES.HOME} className={styles.logo} aria-label="Stellar Burgers — конструктор">
          <Logo />
        </Link>
        {mobile ? (
          <button
            type="button"
            className={styles.menuButton}
            aria-label="Открыть меню"
            aria-haspopup="dialog"
            onClick={() => setMenuLocation(location.key)}
          >
            <MenuIcon type="primary" />
          </button>
        ) : (
          <div className={styles.links}>
            <NavLink to={ROUTES.PROFILE}>
              <ProfileIcon type="primary" /> Личный кабинет
            </NavLink>
          </div>
        )}
      </nav>
      {mobile && menuLocation === location.key && (
        <Modal label="Меню" onClose={closeMenu}>
          <div className={styles.menu}>
            <h2 className="text text_type_main-medium">Меню</h2>
            <nav className={styles.links} aria-label="Меню">
              <details open={location.pathname.startsWith(ROUTES.PROFILE) || undefined}>
                <summary>
                  <ProfileIcon type="primary" /> Личный кабинет <ArrowDownIcon type="primary" />
                </summary>
                <div className={styles.accountLinks}>
                  {getCookie("accessToken") ? (
                    <>
                      <NavLink end to={ROUTES.PROFILE} onClick={closeMenu}>Профиль</NavLink>
                      <NavLink to={ROUTES.ORDERS} onClick={closeMenu}>История заказов</NavLink>
                      <NavLink to={ROUTES.LOGOUT} onClick={closeMenu}>Выход</NavLink>
                    </>
                  ) : (
                    <NavLink to={ROUTES.LOGIN} onClick={closeMenu}>Войти</NavLink>
                  )}
                </div>
              </details>
              <NavLink to={ROUTES.HOME} end onClick={closeMenu}>
                <BurgerIcon type="primary" /> Конструктор бургеров
              </NavLink>
              <NavLink to={ROUTES.FEED} onClick={closeMenu}>
                <ListIcon type="primary" /> Лента заказов
              </NavLink>
            </nav>
          </div>
        </Modal>
      )}
    </header>
  );
}

export default AppHeader;
