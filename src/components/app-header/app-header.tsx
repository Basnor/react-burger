import React from "react";
import { Link, NavLink } from "react-router";
import { Logo, BurgerIcon, ListIcon, ProfileIcon } from "@ya.praktikum/react-developer-burger-ui-components";

import { ROUTES } from "../../utils/contants";
import styles from "./app-header.module.css";

function AppHeader() {
  return (
    <header className={styles.header}>
      <nav className={styles.navigation} aria-label="Основная навигация">
        <div className={styles.links}>
          <NavLink to={ROUTES.HOME} end>
            <BurgerIcon type="primary" /> Конструктор
          </NavLink>
          <NavLink to={ROUTES.FEED}>
            <ListIcon type="primary" /> Лента заказов
          </NavLink>
        </div>
        <Link to={ROUTES.HOME} className={styles.logo} aria-label="Stellar Burgers — конструктор">
          <Logo />
        </Link>
        <div className={styles.links}>
          <NavLink to={ROUTES.PROFILE}>
            <ProfileIcon type="primary" /> Личный кабинет
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default AppHeader;
