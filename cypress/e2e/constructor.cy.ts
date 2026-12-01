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

  it("keeps the drag preview at the grab point for catalog and constructor items", () => {
    cy.viewport(1120, 1024);
    const ingredient = '[data-cy="ingredient"]';
    const topping = '[data-cy="constructor-topping"]';
    const dragPreview = '[data-cy="drag-preview"]';
    const ingredientName = "Соус фирменный Space Sauce";

    for (const selector of [ingredient, topping]) {
      cy.contains(selector, ingredientName).closest('[draggable="true"]').then(($source) => {
        const { left, top, width } = $source[0].getBoundingClientRect();
        const image = $source.find("img")[0].getBoundingClientRect();
        const grabX = left + 32;
        const grabY = top + 24;
        const moveX = selector === ingredient ? 80 : -80;
        const moveY = -30;
        const event = { eventConstructor: "DragEvent", force: true };

        cy.wrap($source).trigger("dragstart", { ...event, clientX: grabX, clientY: grabY });
        cy.get("body").trigger("dragover", { ...event, clientX: grabX + moveX, clientY: grabY + moveY });

        cy.get(dragPreview).should(($preview) => {
          const bounds = $preview[0].getBoundingClientRect();
          const previewImage = $preview.find("img")[0].getBoundingClientRect();
          expect(bounds.left).to.be.closeTo(left + moveX, 1);
          expect(bounds.top).to.be.closeTo(top + moveY, 1);
          expect(bounds.width).to.be.closeTo(width, 1);
          expect(previewImage.left).to.be.closeTo(image.left + moveX, 1);
        });

        if (selector === ingredient) {
          cy.get('[data-cy="constructor-drop-zone"]').trigger("drop");
        } else {
          cy.wrap($source).trigger("dragend", event);
        }
        cy.get(dragPreview).should("not.exist");
      });
    }
  });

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
