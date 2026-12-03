import { ALL_ORDERS_URL, ORDERS_URL } from "../../src/utils/contants";

describe("service is available", function () {
  beforeEach(function () {
    cy.intercept("GET", "**/api/ingredients", { fixture: "ingredients.json" });
  });

  it("renders the burger constructor", function () {
    cy.visit("/#/");
    cy.contains("h1", "Соберите бургер").should("be.visible");
  });

  it("opens a direct ingredient link", function () {
    cy.visit("/#/ingredients/643d69a5c3f7b9001cfa093c");
    cy.contains("Краторная булка N-200i").should("be.visible");
    cy.get('[data-cy="modal"]').should("not.exist");
  });

  it("redirects a signed-out visitor to login", function () {
    cy.visit("/#/profile/orders");
    cy.location("hash").should("eq", "#/login");
    cy.contains("button", "Войти").should("be.visible");
  });

  it("renders public and personal order feeds with Russian dates", function () {
    cy.viewport(1280, 800);
    const orderName = "Тестовый космический бургер";
    const createdAt = "2026-01-13T12:00:00.000Z";
    const order = {
      _id: "643d6bef2202fb001db2bd30",
      ingredients: ["643d69a5c3f7b9001cfa093c"],
      status: "done",
      name: orderName,
      createdAt,
      updatedAt: createdAt,
      number: 376,
    };
    const user = { name: "Test User", email: "tester@example.com" };
    const history = Array.from({ length: 20 }, (_, index) => ({
      ...order,
      _id: `${order._id}-${index}`,
      number: order.number + index,
    }));
    cy.intercept("GET", "**/api/auth/user", { success: true, user });
    cy.clock(Date.parse("2026-01-15T12:00:00.000Z"), ["Date"]);

    cy.visit("/#/feed", {
      onBeforeLoad(win) {
        win.document.cookie = "accessToken=Bearer%20cypress-access-token; Path=/";
        const NativeWebSocket = win.WebSocket;
        cy.stub(win, "WebSocket").callsFake((url: string | URL, protocols?: string | string[]) => {
          if (!String(url).startsWith(ORDERS_URL)) {
            return new NativeWebSocket(url, protocols);
          }

          let closed = false;
          const socket = {
            onopen: undefined as (() => void) | undefined,
            onmessage: undefined as ((event: { data: string }) => void) | undefined,
            close() { closed = true; },
          };
          win.setTimeout(() => {
            if (closed) return;
            socket.onopen?.();
            const orders = String(url) === ALL_ORDERS_URL ? [order] : history;
            socket.onmessage?.({
              data: JSON.stringify({ success: true, orders, total: orders.length, totalToday: orders.length }),
            });
          }, 0);
          return socket;
        }).as("feedSocket");
      },
    });

    cy.contains("h1", "Лента заказов").should("be.visible");
    cy.get("@feedSocket").should("have.been.calledWith", ALL_ORDERS_URL);
    cy.contains("a", orderName).should("contain.text", "2 дня назад").click();
    cy.get('[data-cy="modal"]').should("contain.text", orderName);
    cy.get('[aria-label="Закрыть"] > svg').click();

    cy.contains("a", "Личный кабинет").click();
    cy.contains("a", "История заказов").click();
    cy.location("hash").should("eq", "#/profile/orders");
    cy.get("@feedSocket").should(
      "have.been.calledWith",
      `${ORDERS_URL}?token=cypress-access-token`,
    );
    cy.contains("a", orderName).should("contain.text", "2 дня назад");
    cy.contains("a", "История заказов").then(($link) => {
      const top = $link[0].getBoundingClientRect().top;
      const list = '[data-cy="profile-order-list"]';
      cy.get(list).scrollTo("bottom");
      cy.get(list).its("0.scrollTop").should("be.gt", 0);
      cy.window().its("scrollY").should("eq", 0);
      cy.contains("a", "История заказов").should(($current) => {
        expect($current[0].getBoundingClientRect().top).to.equal(top);
      });
    });
  });
});
