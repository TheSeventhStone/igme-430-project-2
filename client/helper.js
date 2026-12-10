/* Takes in an error message. Sets the error message up in html, and
   displays it to the user. Will be hidden by other events that could
   end in an error.
*/
const handleError = (message) => {
  document.getElementById('errorMessage').textContent = message;
  document.getElementById('recipeMessage').classList.remove('hidden');
};

/* Sends post requests to the server using fetch. Will look for various
   entries in the response JSON object, and will handle them appropriately.
*/
const sendPost = async (url, data, handler) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  document.getElementById('recipeMessage').classList.add('hidden');

  if(result.redirect) {
    window.location = result.redirect;
  }

  if(result.error) {
    handleError(result.error);
  }

  if(handler){
    handler(result);
  }
};

const hideError = () => {
    document.getElementById("recipeMessage").classList.add("hidden");
};

//handles special characters in text inputs, restores to text AFTER the processing for safety purposes
const fixSpecial = (text) => {
  const dom = new DOMParser();
  const fixedText = dom.parseFromString(text, "text/html");
  console.log(fixedText.body.textContent);
  return fixedText.body.textContent;
}


module.exports = {
    handleError,
    sendPost,
    hideError,
    fixSpecial,
};