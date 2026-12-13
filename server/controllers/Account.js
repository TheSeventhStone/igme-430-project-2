const models = require("../models");
const Account = models.Account;
const Recipe = models.Recipe;

const loginPage = (req, res) => {
  return res.render("login");
};

const browsePage = async (req, res) => {
  //get user premium status, pass to handlebars
  const query = { _id: req.session.account._id };
  const premiumFind = await Account.findOne(query)
    .select("hasPremium")
    .lean()
    .exec();
  const premiumStatus = premiumFind.hasPremium;
  return res.render("browse", { premiumStatus: premiumStatus });
};

const userPage = async (req, res) => {
  //redirects blank user to browse
  if (!req.params.username) {
    return res.redirect("/browse");
  }
  //get user premium status, pass to handlebars
  const query = { _id: req.session.account._id };
  const premiumFind = await Account.findOne(query)
    .select("hasPremium")
    .lean()
    .exec();
  const premiumStatus = premiumFind.hasPremium;
  return res.render("users", {
    acct: req.params.username,
    logged: req.session.account.username,
    premiumStatus: premiumStatus,
  });
};

const logout = (req, res) => {
  req.session.destroy();
  return res.redirect("/");
};

const login = (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;

  if (!username || !pass) {
    return res.status(400).json({ error: "All fields are required!" });
  }

  return Account.authenticate(username, pass, (err, account) => {
    if (err || !account) {
      return res.status(401).json({ error: "Wrong username or password!" });
    }

    req.session.account = Account.toAPI(account);

    return res.json({ redirect: "/maker" });
  });
};

const signup = async (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;
  const pass2 = `${req.body.pass2}`;

  if (!username || !pass || !pass2) {
    return res.status(400).json({ error: "All fields are required!" });
  }

  if (pass !== pass2) {
    return res.status(400).json({ error: "Passwords do not match!" });
  }

  try {
    const hash = await Account.generateHash(pass);
    const newAccount = new Account({ username, password: hash });
    await newAccount.save();
    req.session.account = Account.toAPI(newAccount);
    return res.json({ redirect: "/maker" });
  } catch (err) {
    //console.log(err);
    if (err.code === 11000) {
      return res.status(400).json({ error: "Username already in use!" });
    }
    return res.status(500).json({ error: "An error occured!" });
  }
};

//checks for existing username, updates password, then redirects to login
const newpass = async (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;
  const pass2 = `${req.body.pass2}`;

  if (!username || !pass || !pass2) {
    return res.status(400).json({ error: "All fields are required!" });
  }

  if (pass !== pass2) {
    return res.status(400).json({ error: "Passwords do not match!" });
  }

  try {
    const hash = await Account.generateHash(pass);
    //retreives and updates old account password to newly hashed password
    /*
    found out how to use set from looking up "updateOne" in the MongoDB documentation, the finding the link to update operators.
    LINK: https://www.mongodb.com/docs/manual/reference/mql/update/
    */
    await Account.updateOne(
      { username: username },
      { $set: { password: hash } },
    );
    return res.json({ redirect: "/login" });
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "An error occured!" });
  }
};

const getUsers = async (req, res) => {
  try {
    const docs = await Account.find().select("username _id").lean().exec();
    return res.json({ users: docs });
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "Error retrieving users!" });
  }
};

//handles retreival of likedPosts array for JSX templates
const getUserData = async (req, res) => {
  const query = { _id: req.session.account._id };
  try {
    const docs = await Account.find(query)
      .select("likedPosts savedPosts hasPremium")
      .lean()
      .exec();
    return res.json({ userData: docs });
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "Error retrieving user data!" });
  }
};

//handles populated retreival of savedPosts for JSX templates
const getSavedData = async (req, res) => {
  const query = { _id: req.session.account._id };
  try {
    /*
    I found the populate method when I realized that creating a Schema array would not scale well
    on either axis (users and # of saved recipes). I then looked up how to retrieve Objects from other Objects, and saw
    some people mention populating on StackExchange. I didn't wanna retrofit and copy/paste since if something goes wrong,
    I would have to spend even longer debugging. I then looked at the examples in the Mongoose documentation and based it on
    what I found there.
    LINK: https://mongoosejs.com/docs/populate.html
    */
    const docs = await Account.find(query)
      .populate("savedPosts")
      .select("savedPosts -_id")
      .lean()
      .exec();
    return res.json({ userData: docs });
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "Error retrieving user data!" });
  }
};
//handles liking/unliking of posts on both account and post's ends
const likePost = async (req, res) => {
  const { _id } = req.body;
  const query = { _id: req.session.account._id };
  let docs;
  try {
    docs = await Account.find(query).select("likedPosts _id").lean().exec();
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "Error retrieving users!" });
  }
  const posts = docs[0].likedPosts;
  //check for same ID value in without literal
  if (!posts.some((post) => post._id.toString() === _id)) {
    //update post likeCount field
    /*
    I found updateOne because I remembered we used $inc in the class cat example, and looked it up in the MongoDB docs.
    LINK: https://www.mongodb.com/docs/manual/reference/method/db.collection.updateone/
    */

    try {
      await Recipe.updateOne({ _id: _id }, { $inc: { likeCount: 1 } });
    } catch {
      // console.log(err);
      return res.status(500).json({ error: "Error updating recipes!" });
    }
    //update the active user's likedPosts
    /*
    Similarly found $addToSet and $pull when I was looking up update operators in Mongoose docs
    LINK: https://www.mongodb.com/docs/manual/reference/mql/update/
    */

    try {
      await Account.updateOne(query, { $addToSet: { likedPosts: _id } });
    } catch {
      // console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
  //dislike condition
  else {
    //decrement likeCount
    try {
      await Recipe.updateOne({ _id: _id }, { $inc: { likeCount: -1 } });
    } catch {
      // console.log(err);
      return res.status(500).json({ error: "Error updating recipes!" });
    }
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $pull: { likedPosts: _id } });
    } catch {
      // console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
};
//handles saving of posts on account end only - no mutation of post
const savePost = async (req, res) => {
  const { _id } = req.body;
  const query = { _id: req.session.account._id };
  let docs;
  try {
    docs = await Account.find(query).select("savedPosts _id").lean().exec();
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "Error retrieving users!" });
  }
  const posts = docs[0].savedPosts;
  //check for same ID value in without literal, and if user made the post
  /*
  .includes() wasn't working, so I looked at the list of Array methods on w3Schools for some ideas, and came across some().
  LINK: https://www.w3schools.com/js/js_array_methods.asp
  */
  if (!posts.some((post) => post._id.toString() === _id)) {
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $addToSet: { savedPosts: _id } });
    } catch {
      // console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
  //dislike condition
  else {
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $pull: { savedPosts: _id } });
    } catch {
      // console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
};

//toggles user's premium status
const premiumUser = async (req, res) => {
  //updates user's premium bool
  const query = { _id: req.session.account._id };
  /*
  I had tried just straight inverting the bool, and that didn't work, so I looked up mongoose invert boolean.
  The first StackExchange link (https://stackoverflow.com/questions/76089325/how-to-toggle-the-boolean-value-in-array-in-mongoose)
  I found mentioned aggregate pipelines, so I looked those up in the MongoDB docs. 
  I also saw $not there, and double checked how it worked as well for reasons described above. 
  This also where the string literal came from.
  LINK TO PIPELINE: https://www.mongodb.com/docs/manual/tutorial/update-documents-with-aggregation-pipeline/#std-label-updates-agg-pipeline
  LINK TO NOT: https://www.mongodb.com/docs/manual/reference/mql/update/
  */
  try {
    await Account.updateOne(query, [
      { $set: { hasPremium: { $not: "$hasPremium" } } },
    ]);
  } catch {
    // console.log(err);
    return res.status(500).json({ error: "Error updating users!" });
  }
};

module.exports = {
  loginPage,
  login,
  logout,
  signup,
  newpass,
  browsePage,
  userPage,
  getUsers,
  getUserData,
  getSavedData,
  likePost,
  savePost,
  premiumUser,
};
