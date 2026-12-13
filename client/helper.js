/* Takes in an error message. Sets the error message up in html, and
   displays it to the user. Will be hidden by other events that could
   end in an error.
*/
const handleError = (message) => {
  document.getElementById("errorMessage").textContent = message;
  document.getElementById("recipeMessage").classList.remove("hidden");
};

/* Sends post requests to the server using fetch. Will look for various
   entries in the response JSON object, and will handle them appropriately.
*/
const sendPost = async (url, data, handler) => {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  document.getElementById("recipeMessage").classList.add("hidden");

  if (result.redirect) {
    window.location = result.redirect;
  }

  if (result.error) {
    handleError(result.error);
  }

  if (handler) {
    //flag setup added so I could retreive post data when sending the like queries, etc.
    if (handler === "r") {
      return result;
    } else {
      handler(result);
    }
  }
};

const hideError = () => {
  document.getElementById("recipeMessage").classList.add("hidden");
};

//handles special characters in text inputs, restores to text AFTER the processing for safety purposes
/*
I based what I wrote here off of this link (https://stackoverflow.com/questions/73826428/display-apostrophe-in-jsx-react)
that I found when I looked up "how to get apostrophe instead of scrambled text jsx"
(my first recipe I tested was "S'mores" and it did NOT look good).
It led me to DOMParser, which I double-checked how to use in MDN Web Docs (https://developer.mozilla.org/en-US/docs/Web/API/DOMParser).
*/
const fixSpecial = (text) => {
  const dom = new DOMParser();
  const fixedText = dom.parseFromString(text, "text/html");
  return fixedText.body.textContent;
};

//handles dropdown buttons for recipes
const toggleDrop = (id, button, isUsers) => {
  const down = "assets/img/dropdown.svg";
  const up = "assets/img/dropup.svg";
  document.getElementById(id).classList.toggle("hidden");
  console.log(document.getElementById(button).querySelector("img").src);

  if (!isUsers) {
    if (
      document
        .getElementById(button)
        .querySelector("img")
        .getAttribute("src") === down
    ) {
      document.getElementById(button).firstChild.src = up;
    } else {
      document.getElementById(button).firstChild.src = down;
    }
  }
  //handles userpage version, which reads as a level lower due to slug usage.
  else {
    if (
      document
        .getElementById(button)
        .querySelector("img")
        .getAttribute("src") === `../${down}`
    ) {
      document.getElementById(button).firstChild.src = `../${up}`;
    } else {
      document.getElementById(button).firstChild.src = `../${down}`;
    }
  }
};

/*
handles visual fidelity of the like button for recipes.
By changing the CSS, the user can see an emulation of the backend database changes without having to reload the whole page.
*/
const toggleLike = (button) => {
  const icons = document.getElementById(button).firstChild.children;
  const count = document.getElementById(button).lastChild;
  //if post is in the unliked state
  if (icons[0].classList.contains("hidden")) {
    count.innerHTML = (parseInt(count.innerHTML) + 1).toString();
  } else if (icons[1].classList.contains("hidden")) {
    count.innerHTML = (parseInt(count.innerHTML) - 1).toString();
  }
  icons[0].classList.toggle("hidden");
  icons[1].classList.toggle("hidden");
};

/*
handles visual fidelity of the save button for recipes.
By changing the CSS, the user can see an emulation of the backend database changes without having to reload the whole page.
*/
const toggleSave = (button, atHome) => {
  const save = "Save";
  const del = "Remove";
  const ref = document.getElementById(button);
  //checks to see if user is homepage, hides recipe card
  if (atHome) {
    const grandElem = ref.parentElement.parentElement;
    grandElem.className = "";
    grandElem.classList.add("hidden");
  } else {
    if (ref.firstChild.innerHTML === save) {
      ref.firstChild.innerHTML = del;
    } else {
      ref.firstChild.innerHTML = save;
    }
  }
};
/*
handles visual fidelity of the premium switch for the homepage.
By changing the CSS, the user can see an emulation of the backend database changes without having to reload the whole page.
*/
const togglePremium = () => {
  const ref = document.getElementById("premiumBase");
  ref.classList.toggle("premium");
};

module.exports = {
  handleError,
  sendPost,
  hideError,
  fixSpecial,
  toggleDrop,
  toggleLike,
  toggleSave,
  togglePremium,
};
