const helper = require("./helper.js");
const React = require("react");
const { useState, useEffect } = React;
const { createRoot } = require("react-dom/client");

const UserList = (props) => {
  const [users, setUsers] = useState(props.users);

  useEffect(() => {
    const loadUsersFromServer = async () => {
      const response = await fetch("/getUsers");
      const data = await response.json();
      setUsers(data.users);
    };
    loadUsersFromServer();
  }, [props.reloadUsers]);

  if (users.length === 0) {
    return (
      <div className="userList">
        <h3 className="emptyUser">No Users Yet!</h3>
      </div>
    );
  }

  const userNodes = users.map((user) => {
    return (
      //gets user recipe count
      <div key={user._id} className="user">
        <a href={`/users/${user.username}`}>
          <img
            src="assets/img/profile.svg"
            alt="profile"
            className="recipeFace"
          />
        </a>
        <h3 className="recipeName">{user.username}</h3>
        <h3 className="recipeCreator">
          <UserRecipeCount username={user.username} />
        </h3>
      </div>
    );
  });

  return <div className="userList">{userNodes}</div>;
};

//recipeCount to be called inside the userNodes
const UserRecipeCount = (props) => {
  const [recipeCount, setCount] = useState(0);
  useEffect(() => {
    const loadRecipeCount = async () => {
      const results = await helper.sendPost(
        "/getUserRecipes",
        //sets counting to true in post to get empty Object array only to minimize data load.
        { username: props.username, counting: true },
        "r",
      );
      setCount(results.recipes.length);
    };
    loadRecipeCount();
  }, [recipeCount]);
  //case handles for none and singular ("1 recipes" looks stupid and poorly made).
  if (recipeCount === 0) {
    return <span>No recipes</span>;
  }
  if (recipeCount === 1) {
    return <span>1 recipe</span>;
  }
  return <span>{recipeCount} recipes</span>;
};

const App = () => {
  const [reloadUsers] = useState(false);

  return (
    <div>
      <div id="users">
        <UserList users={[]} reloadUsers={reloadUsers} />
      </div>
    </div>
  );
};

const init = () => {
  const root = createRoot(document.getElementById("app"));
  root.render(<App />);
};

window.onload = init;
