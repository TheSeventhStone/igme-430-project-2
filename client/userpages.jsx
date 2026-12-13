import { set } from "mongoose";
import { schema } from "../server/models/Recipe.js";

const helper = require("./helper.js");
const React = require("react");
const { useState, useEffect } = React;
const { createRoot } = require("react-dom/client");


//externalized var to save premium status outside of the checks to avoid extra calls
const RecipeList = (props) => {
  const [recipes, setRecipes] = useState(props.recipes);
  //likes - data storage structre is [ObjectIDs] and [JSON object] inside a nested array
  const [userData, setUserData] = useState([[], [{}]]);
  const [hasPremium, setPremium] = useState(false);
  
  useEffect(() => {
    const loadRecipeCount = async () => {
      const results = await helper.sendPost(
        "/getUserRecipes",
        { username: props.username, counting: false },
        "r",
      );
      // recipeCount = results.recipes.length;
      setRecipes(results.recipes);
    };
    loadRecipeCount();
    const loadLikedPosts = async () => {
      const response = await fetch("/getUserData");
      const data = await response.json();
      const saveResponse = await fetch("/getSavedData");
      const saveData = await saveResponse.json();
      const arrData = [
        data.userData[0].likedPosts,
        saveData.userData[0].savedPosts,
      ];
      setUserData(arrData);
      setPremium(data.userData[0].hasPremium);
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
    //see notes on UUID discovery in maker.jsx
    let recipeID = crypto.randomUUID();
    let buttonID = crypto.randomUUID();
    let likeID = crypto.randomUUID();
    let saveID = crypto.randomUUID();
    let _id = recipe._id;
    //see notes on discovery of some() in controllers/Account.js
    let isLiked = userData[0].some((post) => post === _id);
    //protection from saving logged in user recipes to avoid complications
    let isSelfMade = recipe.creator === props.current;
    let isSaved = false;
    userData[1].forEach((e) => {
      if (e._id === _id) {
        isSaved = true;
      }
    });
    return (
      <div
        key={recipe.id}
        className={isSelfMade ? "recipe" : "recipe recipe-expanded"}
      >
        <div className="recipeLabel">
          <img
            src="../assets/img/profile.svg"
            alt="recipe face"
            className="profile"
          />
          <h3 className="recipeName">{helper.fixSpecial(recipe.name)}</h3>
          <h3 className="recipeCreator">Created By: {recipe.creator}</h3>
          <button
            className="recipeDrop"
            type="button"
            id={buttonID}
            onClick={() => {
              helper.toggleDrop(recipeID, buttonID, true);
            }}
          >
            <img src="../assets/img/dropdown.svg"></img>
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
          <div className="saveButton" id={saveID}>
            <button
              type="button"
              className={(isSelfMade || !hasPremium) && "hidden"}
              onClick={() => {
                helper.sendPost("/save", { _id });
                //atHome is false to class toggle instead of adding "hidden" to whole recipe block.
                helper.toggleSave(saveID, false);
              }}
            >
              {isSaved ? "Remove" : "Save"}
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

  return <div className="recipeList">{recipeNodes}</div>;
};

const App = () => {
  const [reloadRecipes, setReloadRecipes] = useState(false);
  const _ACCOUNT = document.getElementById("app").dataset.slug;
  const _CURRENT = document.getElementById("app").dataset.current;

  return (
    <div id="homepage">
      <div id="recipes">
        <RecipeList
          recipes={[]}
          reloadRecipes={reloadRecipes}
          username={_ACCOUNT}
          current={_CURRENT}
        />
      </div>
    </div>
  );
};

const init = () => {
  const root = createRoot(document.getElementById("app"));
  root.render(<App />);
};

window.onload = init;
