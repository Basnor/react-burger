import { ORDERS_URL } from "../../src/utils/contants";

const dialog = '[data-cy="modal"]';
const user = { name: "Test User", email: "tester@example.com" };

function noHorizontalOverflow() {
  cy.document().its("documentElement").should((element) => {
    expect(element.scrollWidth).to.equal(element.clientWidth);
  });
}

describe("mobile layout", () => {
  beforeEach(() => {
    cy.viewport(390, 844);
    cy.intercept("GET", "**/api/ingredients", { fixture: "ingredients.json" }).as("ingredients");
  });

  it("opens the feed, statistics, order details and profile on a narrow screen", () => {
    cy.viewport(320, 720);
    cy.intercept("GET", "**/api/auth/user", { success: true, user });
    cy.visit("/#/", {
      onBeforeLoad(win) {
        win.document.cookie = "accessToken=Bearer%20cypress-access-token; Path=/";
        const NativeWebSocket = win.WebSocket;
        cy.stub(win, "WebSocket").callsFake((url: string | URL, protocols?: string | string[]) => {
          if (!String(url).startsWith(ORDERS_URL)) return new NativeWebSocket(url, protocols);

          const socket = {
            onopen: undefined as (() => void) | undefined,
            onmessage: undefined as ((event: { data: string }) => void) | undefined,
            close() {},
          };
          const timestamp = new Date().toISOString();
          win.setTimeout(() => {
            socket.onopen?.();
            socket.onmessage?.({ data: JSON.stringify({
              success: true,
              orders: [{
                _id: "643d6bef2202fb001db2bd30",
                ingredients: ["643d69a5c3f7b9001cfa093c", "643d69a5c3f7b9001cfa093c"],
                status: "done",
                name: "Тестовый бургер",
                createdAt: timestamp,
                updatedAt: timestamp,
                number: 376,
              }],
              total: 42,
              totalToday: 1,
            }) });
          }, 0);
          return socket;
        });
      },
    });

    cy.get('button[aria-label="Открыть меню"]').click();
    cy.get(dialog).contains("a", "Лента заказов").click();
    cy.contains("h1", "Лента заказов").should("be.visible");
    cy.contains("button", "Статистика").click();
    cy.contains("Выполнено за все время:").should("be.visible");
    noHorizontalOverflow();

    cy.contains("button", "Заказы").click();
    cy.contains("a", "Тестовый бургер").click();
    cy.get(dialog).should("contain.text", "2 x 1255").and("contain.text", "2510");
    cy.get(dialog).find('[aria-label="Закрыть"]').click();

    cy.get('button[aria-label="Открыть меню"]').click();
    cy.get(dialog).contains("summary", "Личный кабинет").click();
    cy.get(dialog).contains("a", "История заказов").click();
    cy.contains("h1", "История заказов").should("be.visible");
    noHorizontalOverflow();
    cy.contains("a", "Тестовый бургер").should("be.visible");

    cy.get('button[aria-label="Открыть меню"]').click();
    cy.get(dialog).contains("a", /^Профиль$/).click();
    cy.contains("h1", "Профиль").should("be.visible");
    cy.get('input[name="email"]').should("have.value", user.email);
    noHorizontalOverflow();
  });

  it("fits the login, registration and password screens at 320 px", () => {
    cy.viewport(320, 568);
    for (const path of ["login", "register", "forgot-password", "reset-password"]) {
      cy.visit(`/#/${path}`);
      cy.get("form").find("input").first().should("be.visible");
      noHorizontalOverflow();
    }
  });
});
