export {};

describe("burger constructor", () => {
  beforeEach(function () {
    cy.viewport(1920, 1024);
    cy.intercept("GET", "**/api/ingredients", { fixture: "ingredients.json" });
    cy.visit("/#/");
    cy.contains("h1", "Соберите бургер").should("be.visible");
  });

  const emptyMessage = "Перетащи сюда!";
  const pricingText = '[class^="burger-constructor_pricing"] > .text';
  const elementTop = ".constructor-element_pos_top";
  const elementBottom = ".constructor-element_pos_bottom";

  describe("drag ingredient into constructor", () => {
    it("should drag bun", () => {
      cy.contains(emptyMessage).should("be.visible");
      cy.get(elementTop).should("not.exist");
      cy.get(elementBottom).should("not.exist");
      cy.get(pricingText).should("not.exist");

      cy.contains('[class^="burger-ingredients_item"]', "Краторная булка N-200i").trigger("dragstart");
      cy.contains(emptyMessage).should("be.visible");
      cy.get('[class^="burger-constructor_wrapper"]').trigger("drop");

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

      cy.contains('[class^="burger-ingredients_item"]', "Мясо бессмертных моллюсков Protostomia").trigger("dragstart");
      cy.get('[class^="burger-constructor_wrapper"]').trigger("drop");

      cy.contains(emptyMessage).should("not.exist");
      cy.get('[class^="burger-constructor_topping"]').contains("Мясо бессмертных моллюсков Protostomia");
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

      const item = '[class^="burger-ingredients_item"]';

      cy.contains(item, "Биокотлета из марсианской Магнолии").as("topping1");
      cy.contains(item, "Хрустящие минеральные кольца").as("topping2");
      cy.contains(item, "Соус фирменный Space Sauce").as("topping3");
      cy.contains(item, "Краторная булка N-200i").as("bun");
      cy.get('[class^="burger-constructor_wrapper"]').as("dropZone");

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

      cy.get('[class^="burger-constructor_pricing"] > .button').click();
      cy.wait("@createOrder");

      cy.get('[class^="create-order_wrapper"]').as("modal");

      cy.get("@modal").find('[class^="create-order_number"]').contains("2876");
      cy.get("@modal").find(".mt-15").contains("Ваш заказ начали готовить");

      cy.get('[class^="modal_closeButton"] > svg').click();
      cy.get("@modal").should("not.exist");
    });
  });
});
