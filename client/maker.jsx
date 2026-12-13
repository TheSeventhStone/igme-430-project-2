import _ from "underscore";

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
      <PremiumMenu />
    </form>
  );
};

const RecipeList = (props) => {
  const [recipes, setRecipes] = useState(props.recipes);
  //likes
  const [userData, setUserData] = useState([]);

  useEffect(() => {
    const loadRecipesFromServer = async () => {
      const response = await fetch("/getRecipes");
      const data = await response.json();
      setRecipes(data.recipes);
    };
    loadRecipesFromServer();
    const loadLikedPosts = async () => {
      const response = await fetch("/getUserData");
      const data = await response.json();
      setUserData(data.userData[0].likedPosts);
    };
    loadLikedPosts();
  }, [props.reloadRecipes]);

  if (recipes.length === 0) {
    return (
      <div className="recipeList">
        <h3 className="emptyRecipe">No Recipes Yet!</h3>
      </div>
    );
  }

  const recipeNodes = recipes.map((recipe) => {
    /*
    I began using UUIDs when I realized I would need unique IDs to grab the right elements.
    I clicked the first StackExchange link (https://stackoverflow.com/questions/3231459/how-can-i-create-unique-ids-with-javascript)
    I found, and saw crypto.randomUUID() mentioned, and decided this would be the easiest way to track items for updating dropdowns,
    likes, etc.
    */
    let recipeID = crypto.randomUUID();
    let buttonID = crypto.randomUUID();
    let likeID = crypto.randomUUID();
    let _id = recipe._id;
    //See notes on finding discovering some() in controllers/Account.js
    let isLiked = userData.some((post) => post === _id);
    /*
    I found String.fromCodePoint when I looked up "how to convert symbol unicode into character js"
    and found this (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/fromCharCode)
    link to String.fromCharCode(). In the documentation, it reccommended the codePoint alternative for symbols.
    */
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
          <button
            className="recipeDrop"
            type="button"
            id={buttonID}
            onClick={() => {
              helper.toggleDrop(recipeID, buttonID, false);
            }}
          >
            <img src="assets/img/dropdown.svg"></img>
          </button>
          <div className="likeButton" id={likeID}>
            <button
              type="button"
              onClick={() => {
                helper.sendPost("/like", { _id });
                helper.toggleLike(likeID);
              }}
            >
              <span className={!isLiked && "hidden"}>
                {String.fromCodePoint(0x2665)}
              </span>
              <span className={isLiked && "hidden"}>
                {String.fromCodePoint(0x2661)}
              </span>
            </button>
            <span>{recipe.likeCount}</span>
          </div>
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

const SavedRecipeList = (props) => {
  //likes & saveData
  const [userData, setUserData] = useState([]);
  const [recipes, setRecipes] = useState(props.recipes);
  const [hasPremium, setPremium] = useState(false);

  useEffect(() => {
    //no direct recipe loading, builds from userData
    const loadLikedPosts = async () => {
      const response = await fetch("/getUserData");
      const data = await response.json();
      const saveResponse = await fetch("/getSavedData");
      const saveData = await saveResponse.json();
      setUserData(data.userData[0].likedPosts);
      //set recipes to be the savedData
      setRecipes(saveData.userData[0].savedPosts);
      setPremium(data.userData[0].hasPremium);
    };
    loadLikedPosts();
  }, [props.reloadRecipes]);

  //no need for len 0 check, these are extraneous
  const recipeNodes = recipes.map((recipe) => {
    let recipeID = crypto.randomUUID();
    let buttonID = crypto.randomUUID();
    let likeID = crypto.randomUUID();
    let removeID = crypto.randomUUID();
    let _id = recipe._id;
    let isLiked = userData.some((post) => post._id === _id);
    return (
      <div key={recipe.id} className="recipe recipe-expanded">
        <div className="recipeLabel">
          <img
            src="assets/img/profile.svg"
            alt="recipe face"
            className="recipeFace"
          />
          <h3 className="recipeName">{helper.fixSpecial(recipe.name)}</h3>
          <h3 className="recipeCreator">Created By: {recipe.creator}</h3>
          <button
            className="recipeDrop"
            type="button"
            id={buttonID}
            onClick={() => {
              helper.toggleDrop(recipeID, buttonID, false);
            }}
          >
            <img src="assets/img/dropdown.svg"></img>
          </button>
          <div className="likeButton" id={likeID}>
            <button
              type="button"
              onClick={() => {
                helper.sendPost("/like", { _id });
                helper.toggleLike(likeID);
              }}
            >
              <span className={!isLiked && "hidden"}>
                {String.fromCodePoint(0x2665)}
              </span>
              <span className={isLiked && "hidden"}>
                {String.fromCodePoint(0x2661)}
              </span>
            </button>
            <span>{recipe.likeCount}</span>
          </div>
          <div className="saveButton" id={removeID}>
            <button
              type="button"
              onClick={() => {
                helper.sendPost("/save", { _id });
                helper.toggleSave(removeID, true);
              }}
            >
              Remove
            </button>
          </div>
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
  //returns empty div if no premium
  return <div className="recipeList">{hasPremium && recipeNodes}</div>;
};

const PremiumMenu = (props) => {
  //checks for premium status
  const [hasPremium, setPremium] = useState(false);
  const checkPremium = async () => {
    const response = await fetch("/getUserData");
    const data = await response.json();
    setPremium(data.userData[0].hasPremium);
  };
  checkPremium();
  return (
    <div id="premiumBox">
      <img id="premiumLogo" src="assets/img/toque_premium.svg"></img>
      <div id="premiumText">
        <h3>Tired of digging around for your favorite recipes?</h3>
        <p>
          With Somerecipes Premium™ you can save your favorite recipes and cook
          them with ease!*
        </p>
        <p id="disclaimer">
          *Somerecipes is not responsible for failed executions of said recipes
          and only refers to increased availabilty of information.
        </p>
        <h2>JOIN TODAY</h2>
      </div>
      <div id="premiumBase" className={hasPremium && "premium"}>
        <div
          id="premiumSwitch"
          onClick={() => {
            helper.sendPost("/premium", {});
            helper.togglePremium();
          }}
        ></div>
      </div>
    </div>
  );
};

const App = () => {
  const [reloadRecipes, setReloadRecipes] = useState(false);

  return (
    <div id="homepage">
      <div id="makeRecipe">
        <RecipeForm triggerReload={() => setReloadRecipes(!reloadRecipes)} />
      </div>
      <div id="recipes">
        <SavedRecipeList recipes={[]} reloadRecipes={reloadRecipes} />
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
