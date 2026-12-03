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

  describe("desktop catalog navigation", () => {
    const catalog = '[role="region"][aria-label="Каталог ингредиентов"]';
    const tabs = '[role="group"][aria-label="Категории ингредиентов"]';
    const topFade = '[data-cy="catalog-scroll-fade-top"]';
    const fade = '[data-cy="catalog-scroll-fade"]';

    it("scrolls the catalog from its tabs and updates the active category during scrolling", () => {
      cy.wait("@getIngredients");
      cy.get(catalog).should("have.attr", "tabindex", "0");
      cy.get(fade).should("be.visible").and("have.css", "pointer-events", "none");
      cy.get(topFade).should("not.exist");

      cy.contains(`${tabs} button`, "Соусы").click();
      cy.get(catalog).its("0.scrollTop").should("be.gt", 0);
      cy.window().its("scrollY").should("eq", 0);
      cy.contains(`${tabs} button`, "Соусы").should("have.attr", "aria-current", "true");
      cy.get(topFade).should("be.visible").and("have.css", "pointer-events", "none");
      cy.get(fade).should("be.visible");

      cy.get(catalog).scrollTo("top");
      cy.get(topFade).should("not.exist");
      cy.contains(`${tabs} button`, "Булки").should("have.attr", "aria-current", "true");
      cy.get(fade).should("be.visible");

      cy.get(catalog).focus();
      cy.press(Cypress.Keyboard.Keys.PAGEDOWN);
      cy.get(catalog).its("0.scrollTop").should("be.gt", 0);
      cy.window().its("scrollY").should("eq", 0);

      cy.viewport(1920, 1800);
      cy.get(catalog).scrollTo("bottom");
      cy.get(topFade).should("be.visible");
      cy.contains(`${tabs} button`, "Начинки").should("have.attr", "aria-current", "true");
      cy.get(fade).should("not.exist");

      cy.viewport(1920, 3000);
      cy.get(topFade).should("not.exist");
      cy.get(catalog).should(($catalog) => {
        expect($catalog[0].scrollHeight).to.equal($catalog[0].clientHeight);
      });
      cy.get(fade).should("not.exist");
      cy.viewport(1920, 1024);
      cy.get(fade).should("be.visible");
    });

    it("keeps the clicked tab active at the scroll limit until the user scrolls", () => {
      cy.viewport(1920, 2050);
      cy.wait("@getIngredients");
      cy.get(fade).should("be.visible");

      cy.contains(`${tabs} button`, "Соусы").click();
      cy.get(topFade).should("be.visible");
      cy.get(fade).should("not.exist");
      cy.contains(`${tabs} button`, "Соусы").should("have.attr", "aria-current", "true");

      cy.get(catalog).scrollTo("top");
      cy.contains(`${tabs} button`, "Булки").should("have.attr", "aria-current", "true");
      cy.get(catalog).scrollTo("bottom");
      cy.contains(`${tabs} button`, "Начинки").should("have.attr", "aria-current", "true");
    });

    it("fits the desktop catalog, headings and scroll track across widths", () => {
      cy.wait("@getIngredients");
      for (const [width, height] of [[1024, 740], [1280, 880], [1920, 1024]]) {
        cy.viewport(width, height);
        cy.get("main h1").should("have.length", 1).and("have.text", "Соберите бургер");
        cy.contains("Выберите ингредиенты слева и перетащите их вправо").should("be.visible");
        cy.get("header").should("have.css", "height", "64px");
        cy.get(`${tabs} button`).should(($buttons) => {
          expect($buttons).to.have.length(3);
          const bounds = $buttons.toArray().map((button) => button.getBoundingClientRect());
          bounds.forEach((button) => {
            expect(button.width).to.be.closeTo(bounds[0].width, 1);
            expect(button.top).to.equal(bounds[0].top);
          });
          expect($buttons.first()).to.have.css("font-size", "15px");
          expect($buttons.first()).to.have.css("text-transform", "none");
        });
        cy.get(catalog).should(($catalog) => {
          const scrollport = $catalog[0];
          const win = scrollport.ownerDocument.defaultView!;
          const track = win.getComputedStyle(scrollport.parentElement!, "::before");
          expect($catalog).to.have.css("scrollbar-gutter", "stable");
          expect($catalog).to.have.css("border-right-width", "0px");
          expect(track.width).to.equal("8px");
          expect(track.backgroundColor).not.to.equal("rgba(0, 0, 0, 0)");
          expect(scrollport.getBoundingClientRect().bottom).to.be.closeTo(height - 16, 1);
          expect(win.document.documentElement.scrollHeight).to.equal(height);
        });
        cy.get(`${catalog} section`).should(($sections) => {
          expect($sections).to.have.length(3);
          $sections.each((_, section) => {
            const panel = Cypress.$(section);
            expect(panel).to.have.css("background-color", "rgb(25, 25, 31)")
              .and.to.have.css("border-radius", "22px")
              .and.to.have.css("padding", "20px");
            expect(panel.children("h2")).to.have.css("font-size", "18px")
              .and.to.have.css("font-weight", "600")
              .and.to.have.css("text-align", "left");
          });
        });
      }
    });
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
