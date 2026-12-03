export {};

describe("burger ingredients", () => {
  beforeEach(function () {
    cy.viewport(1920, 1024);
    cy.intercept("GET", "**/api/ingredients", {
      fixture: "ingredients.json",
    }).as("getIngredients");
    cy.visit("/#/");
  });

  it("should title be available", function () {
    cy.contains("Соберите бургер");
  });

  describe("ingredient modal", () => {
    beforeEach(function () {
      cy.get('[data-cy="ingredient"]').first().click();
    });

    it("should open ingredient details", function () {
      cy.contains("Детали ингредиента");

      const modal = '[data-cy="modal"]';

      cy.get(modal).contains("Краторная булка N-200i");
      cy.get(modal).contains("Калории");
      cy.get(modal).contains("Белки");
      cy.get(modal).contains("80");
      cy.get(modal).contains("Жиры");
      cy.get(modal).contains("24");
      cy.get(modal).contains("420");
      cy.get(modal).contains("Углеводы");
      cy.get(modal).contains("53");
    });

    it("should close ingredient details by button", function () {
      cy.get('[aria-label="Закрыть"] > svg').click();
      cy.get('[data-cy="modal"]').should("not.exist");
    });

    it("should close ingredient details by esc", () => {
      cy.get("body").type("{esc}");
      cy.get('[data-cy="modal"]').should("not.exist");
    });
  });

  describe("load ingredients", () => {
    it("should contain list of ingredients", () => {
      cy.wait("@getIngredients");

      cy.get('[data-cy="ingredient"]').should(($ingredients) => {
        const ingredientNames = $ingredients
          .toArray()
          .map((ingredient) => Cypress.$(ingredient).find(".text_type_main-default").text().trim());
        expect(ingredientNames).to.include.members([
          "Краторная булка N-200i",
          "Биокотлета из марсианской Магнолии",
          "Филе Люминесцентного тетраодонтимформа",
          "Соус Spicy-X",
          "Соус фирменный Space Sauce",
          "Мясо бессмертных моллюсков Protostomia",
          "Говяжий метеорит (отбивная)",
          "Флюоресцентная булка R2-D3",
          "Соус традиционный галактический",
          "Соус с шипами Антарианского плоскоходца",
          "Хрустящие минеральные кольца",
          "Плоды Фалленианского дерева",
          "Кристаллы марсианских альфа-сахаридов",
          "Мини-салат Экзо-Плантаго",
          "Сыр с астероидной плесенью",
        ]);
      });
    });
  });
});

describe("direct ingredient links", () => {
  const bunId = "643d69a5c3f7b9001cfa093c";

  it("reports a missing ingredient after a successful response", () => {
    let releaseResponse: () => void;
    const responseReady = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });
    cy.intercept("GET", "**/api/ingredients", async (request) => {
      await responseReady;
      request.reply({ body: { success: true, data: [] } });
    });

    cy.visit(`/#/ingredients/${bunId}`);
    cy.contains('main [role="status"]', "Загружаем ингредиент…").should("be.visible");
    cy.then(() => releaseResponse());
    cy.contains('main [role="status"]', "Ингредиент не найден").should("be.visible");
  });

  it("reports an ingredient load failure", () => {
    cy.intercept("GET", "**/api/ingredients", { statusCode: 503, body: { success: false } });
    cy.visit(`/#/ingredients/${bunId}`);
    cy.contains('main [role="alert"]', "Не удалось загрузить ингредиент.").should("be.visible");
  });
});
