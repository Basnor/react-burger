import { ALL_ORDERS_URL } from "../../src/utils/contants";
import type { IOrderFeedItem } from "../../src/utils/types";

describe("order details", () => {
  const order: IOrderFeedItem = {
    _id: "643d6bef2202fb001db2bd30",
    name: "Тестовый бургер",
    number: 376,
    status: "pending",
    ingredients: [],
    createdAt: "2026-01-13T12:00:00.000Z",
    updatedAt: "2026-01-13T12:00:00.000Z",
  };

  let socket: {
    onopen?: () => void;
    onmessage?: (event: { data: string }) => void;
    close: () => void;
  };

  function visitFeed(path: string) {
    cy.intercept("GET", "**/api/ingredients", { fixture: "ingredients.json" });
    cy.visit(path, {
      onBeforeLoad(win) {
        const NativeWebSocket = win.WebSocket;
        cy.stub(win, "WebSocket").callsFake((url: string | URL, protocols?: string | string[]) => {
          if (String(url) !== ALL_ORDERS_URL) return new NativeWebSocket(url, protocols);

          socket = { close() {} };
          return socket;
        }).as("feedSocket");
      },
    });

    cy.get("@feedSocket").should("have.been.calledWith", ALL_ORDERS_URL);
    cy.then(() => socket.onopen?.());
  }

  function publish(orders: IOrderFeedItem[]) {
    cy.then(() => socket.onmessage?.({
      data: JSON.stringify({ success: true, orders, total: orders.length, totalToday: orders.length }),
    }));
  }

  it("reports that a linked order is absent from the current feed after an empty snapshot", () => {
    visitFeed(`/#/feed/${order._id}`);
    cy.contains('main [role="status"]', "Загружаем заказ…").should("be.visible");
    publish([]);
    cy.contains('main [role="status"]', "Заказа нет в текущей ленте").should("be.visible");
  });

  it("keeps the latest details visible after an open order leaves the feed", () => {
    cy.viewport(1280, 800);
    visitFeed("/#/feed");
    publish([order]);
    cy.contains("a", order.name).click();

    const modal = '[data-cy="modal"]';
    cy.get(modal).should("contain.text", "Готовится");
    publish([{ ...order, status: "done" }]);
    cy.get(modal).should("contain.text", "Выполнен");

    const replacement = { ...order, _id: "643d750e45c6f2001be6ad4a", name: "Новый заказ", number: 377 };
    publish([replacement]);
    cy.contains("a", replacement.name).should("exist");
    cy.get(modal).should("contain.text", order.name).and("contain.text", "Выполнен");
  });
});
