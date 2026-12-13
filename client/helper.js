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
  } else {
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

//handles like button for recipes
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

//handles saved button for recipes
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
//handles premium switch for homepage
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
