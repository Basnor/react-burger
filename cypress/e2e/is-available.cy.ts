export {};

describe("service is available", function () {
  it("renders the burger constructor", function () {
    cy.visit("/#/");
    cy.contains("h1", "Соберите бургер").should("be.visible");
  });
});
