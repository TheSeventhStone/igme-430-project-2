import { set } from "mongoose";

const helper = require("./helper.js");
const React = require("react");
const { useState, useEffect } = React;
const { createRoot } = require("react-dom/client");

const handleRecipe = (e, onRecipeAdded) => {
  e.preventDefault();
  helper.hideError();

  const name = e.target.querySelector("#recipeName").value;
  const ingredients = e.target.querySelector("#recipeIngredients").value;
  const instructions = e.target.querySelector("#recipeInstructions").value;

  if (!name || !ingredients || !instructions) {
    helper.handleError("All fields are required!");
    return false;
  }

  helper.sendPost(
    e.target.action,
    { name, ingredients, instructions },
    onRecipeAdded,
  );
  return false;
};

const RecipeForm = (props) => {
  return (
    <form
      id="recipeForm"
      onSubmit={(e) => handleRecipe(e, props.triggerReload)}
      name="recipeForm"
      action="/maker"
      method="POST"
      className="recipeForm"
    >
      <label htmlFor="name">Name: </label>
      <input
        id="recipeName"
        type="text"
        name="name"
        placeholder="Recipe name"
      />
      <label htmlFor="ingredients">Ingredients: </label>
      <textarea
        id="recipeIngredients"
        type="text"
        name="ingredients"
        placeholder="Recipe ingredients"
      />
      <label htmlFor="instructions">Instructions: </label>
      <textarea
        id="recipeInstructions"
        type="text"
        name="instructions"
        placeholder="Recipe instructions"
      />
      <input className="makeRecipeSubmit" type="submit" value="Make Recipe" />
    </form>
  );
};

const RecipeList = (props) => {
  const [recipes, setRecipes] = useState(props.recipes);

  useEffect(() => {
    const loadRecipesFromServer = async () => {
      const response = await fetch("/getRecipes");
      const data = await response.json();
      setRecipes(data.recipes);
    };
    loadRecipesFromServer();
  }, [props.reloadRecipes]);

  if (recipes.length === 0) {
    return (
      <div className="recipeList">
        <h3 className="emptyRecipe">No Recipes Yet!</h3>
      </div>
    );
  }

  const recipeNodes = recipes.map((recipe) => {
    let recipeID = crypto.randomUUID();
    let buttonID = crypto.randomUUID();
    return (
      <div key={recipe.id} className="recipe">
        <div className="recipeLabel">
          <img
            src="assets/img/profile.svg"
            alt="recipe face"
            className="recipeFace"
          />
          <h3 className="recipeName">{helper.fixSpecial(recipe.name)}</h3>
          <h3 className="recipeCreator">Created By: {recipe.creator}</h3>
          <button className="recipeDrop" type="button" id={buttonID} onClick={() => {helper.toggleDrop(recipeID, buttonID, false)}}><img src="assets/img/dropdown.svg"></img></button>
          <div className="likeButton"><button  type="button">{"\u2661"}</button></div>
        </div>
        <div className="recipeContent" id={recipeID} class="hidden">
          <h3 className="recipeIngredients">Ingredients:</h3>
          <ul>
            {recipe.ingredients.map((ing) => (
              <li>{helper.fixSpecial(ing)}</li>
            ))}
          </ul>
          <h3 className="recipeInstructions">Instructions:</h3>
          <ul>
            {recipe.instructions.map((rux) => (
              <li>{helper.fixSpecial(rux)}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  });

  return <div className="recipeList">{recipeNodes}</div>;
};

const App = () => {
  const [reloadRecipes, setReloadRecipes] = useState(false);

  return (
    <div id="homepage">
      <div id="makeRecipe">
        <RecipeForm triggerReload={() => setReloadRecipes(!reloadRecipes)} />
      </div>
      <div id="recipes">
        <RecipeList recipes={[]} reloadRecipes={reloadRecipes} />
      </div>
    </div>
  );
};

const init = () => {
  const root = createRoot(document.getElementById("app"));
  root.render(<App />);
};

window.onload = init;
