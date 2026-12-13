const controllers = require("./controllers");
const mid = require("./middleware");

const router = (app) => {
  app.get("/getRecipes", mid.requiresLogin, controllers.Recipe.getRecipes);
  app.post(
    "/getUserRecipes",
    mid.requiresLogin,
    controllers.Recipe.getUserRecipes,
  );
  app.get("/getUsers", mid.requiresLogin, controllers.Account.getUsers);
  app.get("/getUserData", mid.requiresLogin, controllers.Account.getUserData);
  app.get("/getSavedData", mid.requiresLogin, controllers.Account.getSavedData);

  app.get(
    "/login",
    mid.requiresSecure,
    mid.requiresLogout,
    controllers.Account.loginPage,
  );
  app.post(
    "/login",
    mid.requiresSecure,
    mid.requiresLogout,
    controllers.Account.login,
  );

  app.post(
    "/signup",
    mid.requiresSecure,
    mid.requiresLogout,
    controllers.Account.signup,
  );
  app.post(
    "/newpass",
    mid.requiresSecure,
    mid.requiresLogout,
    controllers.Account.newpass,
  );

  app.get("/logout", mid.requiresLogin, controllers.Account.logout);
  app.get("/browse", mid.requiresLogin, controllers.Account.browsePage);
  app.get("/users/:username", mid.requiresLogin, controllers.Account.userPage);
  app.get("/users/", mid.requiresLogin, controllers.Account.userPage);
  app.post("/like", mid.requiresLogin, controllers.Account.likePost);
  app.post("/save", mid.requiresLogin, controllers.Account.savePost);
  app.post("/premium", mid.requiresLogin, controllers.Account.premiumUser);
  app.get("/maker", mid.requiresLogin, controllers.Recipe.makerPage);
  app.post("/maker", mid.requiresLogin, controllers.Recipe.makeRecipe);
  app.get(
    "/",
    mid.requiresSecure,
    mid.requiresLogout,
    controllers.Account.loginPage,
  );
};

module.exports = router;
