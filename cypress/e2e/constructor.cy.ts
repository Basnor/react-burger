export {};

describe("burger constructor", () => {
  beforeEach(function () {
    cy.viewport(1920, 1024);
    cy.intercept("GET", "**/api/ingredients", { fixture: "ingredients.json" });
    cy.visit("/#/");
    cy.contains("h1", "Соберите бургер").should("be.visible");
  });

  const emptyMessage = "Начните с булки";
  const pricingText = '[data-cy="constructor-price"]';
  const elementTop = "[data-position=top]";
  const elementBottom = "[data-position=bottom]";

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

  it("scrolls only the toppings between the buns and keeps checkout visible", () => {
    cy.viewport(1024, 600);
    const ingredient = '[data-cy="ingredient"]';
    const dropZone = '[data-cy="constructor-drop-zone"]';
    const viewport = '[role="region"][aria-label="Выбранные начинки"]';
    const topFade = '[data-cy="toppings-fade-top"]';
    const bottomFade = '[data-cy="toppings-fade-bottom"]';

    function getHorizontalGeometry(panel: HTMLElement) {
      const selectors = [
        viewport, elementTop, elementBottom, '[data-cy="constructor-topping"]',
        'button[aria-label^="Удалить"]', pricingText,
      ];
      const checkout = Cypress.$(panel).find('button:contains("Оформить заказ")')[0];
      return [panel, ...selectors.map((selector) => panel.querySelector(selector)!), checkout].map((element) => {
        const { left, width } = element.getBoundingClientRect();
        return { left, width };
      });
    }

    let beforeOverflow: ReturnType<typeof getHorizontalGeometry>;

    cy.contains(ingredient, "Краторная булка N-200i").trigger("dragstart");
    cy.get(dropZone).trigger("drop");
    cy.contains(ingredient, "Соус фирменный Space Sauce").trigger("dragstart");
    cy.get(dropZone).trigger("drop");

    cy.get(viewport).should(($viewport) => {
      expect($viewport[0].scrollHeight).to.equal($viewport[0].clientHeight);
    });
    cy.get(topFade).should("not.exist");
    cy.get(bottomFade).should("not.exist");
    cy.get(dropZone).then(($zone) => {
      beforeOverflow = getHorizontalGeometry($zone[0]);
    });

    for (let count = 1; count < 5; count += 1) {
      cy.contains(ingredient, "Соус фирменный Space Sauce").trigger("dragstart");
      cy.get(dropZone).trigger("drop");
    }

    cy.get('[data-cy="constructor-topping"]').should("have.length", 5);
    cy.get(viewport).should(($viewport) => {
      const scrollport = $viewport[0];
      expect(scrollport.clientHeight).to.be.greaterThan(0);
      expect(scrollport.scrollHeight).to.be.greaterThan(scrollport.clientHeight);
      expect($viewport).to.have.css("scrollbar-gutter", "stable");
      const win = scrollport.ownerDocument.defaultView!;
      const track = win.getComputedStyle(scrollport.parentElement!, "::before");
      expect(track.width).to.equal("8px");
    });
    cy.get(topFade).should("not.exist");
    cy.get(bottomFade).should("be.visible")
      .and("have.css", "height", "22px")
      .and("have.css", "pointer-events", "none");

    cy.get(dropZone).should(($zone) => {
      expect(getHorizontalGeometry($zone[0])).to.deep.equal(beforeOverflow);
    });

    cy.get(dropZone).then(($zone) => {
      const topLock = $zone.find(`${elementTop} [aria-label="Закреплено"]`)[0].getBoundingClientRect();
      const bottomLock = $zone.find(`${elementBottom} [aria-label="Закреплено"]`)[0].getBoundingClientRect();
      const remove = $zone.find('button[aria-label^="Удалить"]')[0].getBoundingClientRect();
      const topBun = $zone.find(elementTop)[0];
      const bottomBun = $zone.find(elementBottom)[0];
      const checkout = $zone.find('button:contains("Оформить заказ")')[0];
      const total = $zone.find(pricingText)[0];
      const topBunRect = topBun.getBoundingClientRect();
      const bottomBunRect = bottomBun.getBoundingClientRect();
      const checkoutRect = checkout.getBoundingClientRect();
      const totalRect = total.getBoundingClientRect();

      expect(remove.right).to.be.closeTo(topLock.right, 1);
      expect(remove.right).to.be.closeTo(bottomLock.right, 1);
      expect(checkoutRect.bottom).to.be.at.most(584);

      const zone = $zone[0];
      const styles = zone.ownerDocument.defaultView!.getComputedStyle(zone);
      const zoneRect = zone.getBoundingClientRect();
      const contentRight = zoneRect.right - parseFloat(styles.paddingRight) - parseFloat(styles.borderRightWidth);
      const scrollRect = $zone.find(viewport)[0].getBoundingClientRect();
      const toppingRect = $zone.find('[data-cy="constructor-topping"]')[0].getBoundingClientRect();
      const leftInset = toppingRect.left - zoneRect.left;
      const rightInset = zoneRect.right - toppingRect.right;
      expect(leftInset).to.be.closeTo(rightInset, 1);
      expect(topBunRect.left).to.be.closeTo(toppingRect.left, 1);
      expect(bottomBunRect.left).to.be.closeTo(toppingRect.left, 1);
      expect(scrollRect.right - contentRight).to.be.closeTo(6, 1);
      expect(scrollRect.right - 8 - toppingRect.right).to.be.closeTo(6, 1);
      const divider = checkout.parentElement!.getBoundingClientRect();
      expect(divider.left).to.be.closeTo(toppingRect.left, 1);
      expect(divider.right).to.be.closeTo(toppingRect.right, 1);
      expect(totalRect.left).to.be.closeTo(toppingRect.left, 1);
      expect(checkoutRect.right).to.be.closeTo(toppingRect.right, 1);
      expect(scrollRect.top - topBunRect.bottom).to.be.closeTo(12, 1);
      expect(bottomBunRect.top - scrollRect.bottom).to.be.closeTo(12, 1);

      cy.get(viewport).scrollTo(0, 40);
      cy.get(topFade).should("be.visible").and("have.css", "pointer-events", "none");
      cy.get(bottomFade).should("be.visible");

      cy.get(viewport).scrollTo("bottom");
      cy.get(topFade).should("be.visible");
      cy.get(bottomFade).should("not.exist");
      cy.get(dropZone).should(() => {
        expect(topBun.getBoundingClientRect().top).to.equal(topBunRect.top);
        expect(bottomBun.getBoundingClientRect().top).to.equal(bottomBunRect.top);
        expect(checkout.getBoundingClientRect().top).to.equal(checkoutRect.top);
        expect(total.getBoundingClientRect().top).to.equal(totalRect.top);
      });
    });

    cy.document().its("documentElement.scrollHeight").should("eq", 600);
    cy.viewport(1024, 1024);
    cy.get(viewport).should(($viewport) => {
      expect($viewport[0].scrollHeight).to.equal($viewport[0].clientHeight);
    });
    cy.get(topFade).should("not.exist");
    cy.get(bottomFade).should("not.exist");
    cy.get(dropZone).should(($zone) => {
      expect(getHorizontalGeometry($zone[0])).to.deep.equal(beforeOverflow);
    });
  });

  describe("drag ingredient into constructor", () => {
    it("drops the bun without shifting the constructor panel", () => {
      const zone = '[data-cy="constructor-drop-zone"]';
      const bun = "Краторная булка N-200i";
      const event = { eventConstructor: "DragEvent", force: true };

      cy.get(zone).should("have.attr", "data-empty", "true");
      cy.get(zone).should("contain.text", emptyMessage)
        .and("contain.text", "Перетащите её сюда, затем добавьте начинку и соусы по вкусу.");
      cy.get(elementTop).should("not.exist");
      cy.get(elementBottom).should("not.exist");
      cy.get(pricingText).should("not.exist");
      cy.contains("button", "Оформить заказ").should("not.exist");
      cy.get(zone).then(($zone) => {
        const before = $zone[0].getBoundingClientRect();

        cy.contains('[data-cy="ingredient"]', bun).trigger("dragstart", event);
        cy.get(zone).should("not.have.attr", "data-drag-over");
        cy.get(zone).trigger("dragover", event);
        cy.get(zone).should("have.attr", "data-drag-over", "true");
        cy.get(zone).trigger("drop", event);

        cy.get(zone).should(($filled) => {
          const after = $filled[0].getBoundingClientRect();
          expect(after.left).to.equal(before.left);
          expect(after.top).to.equal(before.top);
          expect(after.width).to.equal(before.width);
          expect(after.height).to.equal(before.height);
        });
      });

      cy.contains(emptyMessage).should("not.exist");
      cy.get(elementTop).should("contain.text", bun).and("contain.text", "Верх");
      cy.get(elementBottom).should("contain.text", bun).and("contain.text", "Низ");
      cy.get(zone).should("contain.text", "Итого");
      cy.get(pricingText).should("have.text", "2510");

      cy.contains('[data-cy="ingredient"]', bun).trigger("dragstart", event);
      cy.get(zone).trigger("dragover", event);
      cy.get(zone).should("have.attr", "data-drag-over", "true");
      cy.get(elementTop).should("be.visible");
      cy.get(pricingText).should("be.visible");
      cy.contains(emptyMessage).should("not.exist");
      cy.contains('[data-cy="ingredient"]', bun).trigger("dragend", event);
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

      cy.get('button[aria-label="Удалить Мясо бессмертных моллюсков Protostomia"]').click();
      cy.contains(emptyMessage).should("be.visible");
      cy.get(pricingText).should("not.exist");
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
