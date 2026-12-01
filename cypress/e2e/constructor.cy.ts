export {};

describe("burger constructor", () => {
  beforeEach(function () {
    cy.viewport(1920, 1024);
    cy.intercept("GET", "**/api/ingredients", { fixture: "ingredients.json" });
    cy.visit("/#/");
    cy.contains("h1", "Соберите бургер").should("be.visible");
  });

  const emptyMessage = "Перетащи сюда!";
  const pricingText = '[data-cy="constructor-price"]';
  const elementTop = ".constructor-element_pos_top";
  const elementBottom = ".constructor-element_pos_bottom";

  describe("drag ingredient into constructor", () => {
    it("should drag bun", () => {
      cy.contains(emptyMessage).should("be.visible");
      cy.get(elementTop).should("not.exist");
      cy.get(elementBottom).should("not.exist");
      cy.get(pricingText).should("not.exist");

      cy.contains('[data-cy="ingredient"]', "Краторная булка N-200i").trigger("dragstart");
      cy.contains(emptyMessage).should("be.visible");
      cy.get('[data-cy="constructor-drop-zone"]').trigger("drop");

      cy.contains(emptyMessage).should("not.exist");
      cy.get(elementTop).contains("Краторная булка N-200i (верх)");
      cy.get(elementBottom).contains("Краторная булка N-200i (низ)");
      cy.get(pricingText).should("have.text", "2510");
    });

    it("should drag topping", () => {
      cy.contains(emptyMessage).should("be.visible");
      cy.get(elementTop).should("not.exist");
      cy.get(elementBottom).should("not.exist");
      cy.get(pricingText).should("not.exist");

      cy.contains('[data-cy="ingredient"]', "Мясо бессмертных моллюсков Protostomia").trigger("dragstart");
      cy.get('[data-cy="constructor-drop-zone"]').trigger("drop");

      cy.contains(emptyMessage).should("not.exist");
      cy.get('[data-cy="constructor-topping"]').contains("Мясо бессмертных моллюсков Protostomia");
      cy.get(pricingText).should("have.text", "1337");
    });
  });

  describe("create order", () => {
    beforeEach(function () {
      const user = { email: "tester@example.com", name: "Test User" };
      cy.intercept("POST", "**/api/auth/login", {
        success: true,
        user,
        accessToken: "Bearer cypress-access-token",
        refreshToken: "cypress-refresh-token",
      }).as("login");
      cy.intercept("GET", "**/api/auth/user", { success: true, user });

      cy.visit("/#/login");
      cy.get('input[name="email"]').type(user.email);
      cy.get('input[name="password"]').type("test-password");
      cy.contains("button", "Войти").click();
      cy.wait("@login");
      cy.contains("h1", "Соберите бургер").should("be.visible");
    });

    it("should made order", () => {
      cy.intercept("POST", "https://norma.education-services.ru/api/orders", (req) => {
        req.reply({
          statusCode: 200,
          fixture: "create-order.json",
        });
      }).as("createOrder");

      const item = '[data-cy="ingredient"]';

      cy.contains(item, "Биокотлета из марсианской Магнолии").as("topping1");
      cy.contains(item, "Хрустящие минеральные кольца").as("topping2");
      cy.contains(item, "Соус фирменный Space Sauce").as("topping3");
      cy.contains(item, "Краторная булка N-200i").as("bun");
      cy.get('[data-cy="constructor-drop-zone"]').as("dropZone");

      cy.contains(emptyMessage).should("be.visible");
      cy.get(elementTop).should("not.exist");
      cy.get(elementBottom).should("not.exist");
      cy.get(pricingText).should("not.exist");

      cy.get("@topping1").trigger("dragstart");
      cy.get("@dropZone").trigger("drop");
      cy.get("@topping2").trigger("dragstart");
      cy.get("@dropZone").trigger("drop");
      cy.get("@topping3").trigger("dragstart");
      cy.get("@dropZone").trigger("drop");
      cy.get("@bun").trigger("dragstart");
      cy.get("@dropZone").trigger("drop");

      cy.contains("button", "Оформить заказ").click();
      cy.wait("@createOrder");

      cy.get('[data-cy="modal"]').as("modal");

      cy.get("@modal").find("h1").contains("2876");
      cy.get("@modal").find("h2").contains("Ваш заказ начали готовить");

      cy.get('[aria-label="Закрыть"] > svg').click();
      cy.get("@modal").should("not.exist");
    });
  });
});
