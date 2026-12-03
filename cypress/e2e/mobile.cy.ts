import { ORDERS_URL } from "../../src/utils/contants";

const dialog = '[data-cy="modal"]';
const price = '[data-cy="constructor-price"]';
const orderRows = '[data-cy="mobile-order-rows"]';
const bun = "Краторная булка N-200i";
const bunRoute = "#/ingredients/643d69a5c3f7b9001cfa093c";
const replacement = "Флюоресцентная булка R2-D3";
const sauce = "Соус Spicy-X";
const topping = "Биокотлета из марсианской Магнолии";
const user = { name: "Test User", email: "tester@example.com" };

function add(name: string) {
  cy.get(`button[aria-label="Добавить: ${name}"]`).click();
}

function expectAmount(name: string, amount: number) {
  const label = amount ? `Детали ингредиента: ${name}, выбрано ${amount}` : `Детали ингредиента: ${name}`;
  cy.get(`button[aria-label="${label}"]`).parent().should(($card) => {
    const badge = $card.find(".counter");
    if (amount) expect(badge.text()).to.equal(String(amount));
    else expect(badge).to.have.length(0);
  });
}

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

  it("keeps the catalog position and returns focus when a full-screen panel closes", () => {
    cy.visit("/#/");
    cy.wait("@ingredients");
    cy.contains("button", "Булки").should("have.attr", "aria-current", "true");
    cy.contains("button", "Начинки").click();
    cy.contains("button", "Начинки").should("have.attr", "aria-current", "true");
    cy.window().its("scrollY").should("be.gt", 0);
    cy.get(`button[aria-label="Детали ингредиента: ${topping}"]`).click();
    cy.get(dialog).contains(topping).should("be.visible");
    cy.get(dialog).find('[aria-label="Закрыть"]').click();
    cy.focused().should("have.attr", "aria-label", `Детали ингредиента: ${topping}`);

    cy.window().its("scrollY").then((scrollY) => {
      cy.contains("button", "Смотреть заказ").click();
      cy.get(dialog).contains("Заказ").should("be.visible");
      cy.get(dialog).find('[aria-label="Закрыть"]').click();
      cy.window().its("scrollY").should("equal", scrollY);
      cy.focused().should("have.text", "Смотреть заказ");
    });
  });

  it("stacks the sticky category tabs above ingredient counters", () => {
    cy.visit("/#/");
    cy.wait("@ingredients");
    add(bun);
    cy.get('[aria-label="Категории ингредиентов"]').then(($tabs) => {
      const tabsZIndex = Number($tabs.css("z-index"));
      cy.get(".counter").should(($counter) => {
        expect(tabsZIndex).to.be.greaterThan(Number($counter.parent().css("z-index")));
      });
    });
  });

  it("edits the order, retains it through login and retries a failed checkout", () => {
    cy.intercept("POST", "**/api/auth/login", {
      success: true,
      user,
      accessToken: "Bearer cypress-access-token",
      refreshToken: "cypress-refresh-token",
    }).as("login");
    cy.intercept("GET", "**/api/auth/user", { success: true, user }).as("user");
    cy.intercept("POST", "**/api/orders", { fixture: "create-order.json", delay: 400 }).as("submitOrder");
    cy.intercept({ method: "POST", url: "**/api/orders", times: 1 }, {
      statusCode: 500,
      body: { message: "Test error" },
    }).as("failedOrder");

    cy.visit(`/${bunRoute}`);
    cy.wait("@ingredients");
    cy.contains("main h2", bun).should("be.visible");
    cy.get('a[aria-label="Stellar Burgers — конструктор"]').click();
    add(bun);
    expectAmount(bun, 1);
    add(replacement);
    expectAmount(bun, 0);
    expectAmount(replacement, 1);
    add(sauce);
    add(topping);
    add(topping);
    expectAmount(topping, 2);
    cy.get(price).should("have.text", "2914");

    cy.contains("button", "Смотреть заказ").click();
    cy.get(dialog).within(() => {
      cy.get(orderRows).children().first().should("contain.text", `${replacement} (верх)`);
      cy.get(orderRows).children().last().should("contain.text", `${replacement} (низ)`);
      cy.get(price).should("have.text", "2914");

      cy.get(orderRows).children().first().as("topBun");
      const pointer = { eventConstructor: "PointerEvent", pointerType: "touch", pointerId: 13, isPrimary: true, button: 0 };
      cy.get("@topBun").trigger("pointerdown", { ...pointer, clientX: 225, clientY: 90 });
      cy.get("@topBun").trigger("pointerup", { ...pointer, clientX: 100, clientY: 90 });
      cy.get(`[aria-label="Удалить: ${replacement} (верх)"]`).click();
      cy.get(orderRows).should("not.contain.text", replacement);
      cy.contains("button", /^Заказать$/).should("be.disabled");
      cy.contains("Добавьте булку").should("be.visible");

      cy.get('summary[aria-label="Действия: Соус Spicy-X"]').click();
      cy.contains("button", "Ниже").click();
      cy.get(orderRows).children().first().should("contain.text", topping);
      cy.get(orderRows).children().eq(1).should("contain.text", sauce);
    });

    cy.get(dialog).find('[aria-label="Закрыть"]').click();
    expectAmount(replacement, 0);
    add(bun);
    cy.contains("button", "Смотреть заказ").click();
    cy.get(dialog).contains("button", /^Заказать$/).click();

    cy.location("hash").should("eq", "#/login");
    cy.get('input[name="email"]').type(user.email);
    cy.get('input[name="password"]').type("test-password");
    cy.contains("button", "Войти").click();
    cy.wait("@login");
    cy.location("hash").should("eq", "#/?order=1");
    cy.get(dialog).find(price).should("have.text", "3448");

    cy.get(dialog).find('[aria-label="Закрыть"]').click();
    cy.location("hash").should("eq", "#/");
    cy.get(dialog).should("not.exist");
    cy.go("back");
    cy.location("hash").should("eq", bunRoute);
    cy.go("forward");
    cy.location("hash").should("eq", "#/");
    cy.contains("button", "Смотреть заказ").click();

    cy.get(dialog).contains("button", /^Заказать$/).click();
    cy.wait("@failedOrder");
    cy.get(dialog).find('[role="alert"]').should("contain.text", "Попробуйте ещё раз");
    cy.get(dialog).find(price).should("have.text", "3448");
    cy.get(dialog).contains("button", /^Заказать$/).click();
    cy.get(dialog).contains("button", "Оформляем…").should("be.disabled");
    cy.wait("@submitOrder").its("request.body.ingredients").should("deep.equal", [
      "643d69a5c3f7b9001cfa0941",
      "643d69a5c3f7b9001cfa0942",
      "643d69a5c3f7b9001cfa0941",
      "643d69a5c3f7b9001cfa093c",
      "643d69a5c3f7b9001cfa093c",
    ]);
    cy.get(dialog).should("contain.text", "Заказ оформлен").and("contain.text", "2876");
    cy.location("hash").should("eq", "#/");
    cy.get(dialog).find('[aria-label="Закрыть"]').click();
    cy.get(price).should("have.text", "0");
    cy.go("back");
    cy.location("hash").should("eq", bunRoute);
  });

  it("fits the catalog at supported widths on both sides of the breakpoint", () => {
    cy.visit("/#/");
    cy.wait("@ingredients");
    for (const width of [320, 390, 768, 1024, 1280]) {
      cy.viewport(width, 800);
      noHorizontalOverflow();
    }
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
