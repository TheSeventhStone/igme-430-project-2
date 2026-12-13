//CI passing comment here, workflows were disabled. This will be removed during the implementation of B & C.
const models = require("../models");
const Account = models.Account;
const Recipe = models.Recipe;

const loginPage = (req, res) => {
  return res.render("login");
};

const browsePage = (req, res) => {
  return res.render("browse");
};

const userPage = (req, res) => {
  return res.render("users", {
    acct: req.params.username,
    logged: req.session.account.username,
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
    console.log(err);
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
    await Account.updateOne({username: username}, {$set: {password: hash}});
    return res.json({ redirect: "/login" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "An error occured!" });
  }
};

const getUsers = async (req, res) => {
  try {
    const docs = await Account.find().select("username _id").lean().exec();
    return res.json({ users: docs });
  } catch (err) {
    console.log(err);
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
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Error retrieving user data!" });
  }
};

//handles populated retreival of savedPosts for JSX templates
const getSavedData = async (req, res) => {
  const query = { _id: req.session.account._id };
  try {
    const docs = await Account.find(query)
      .populate("savedPosts")
      .select("savedPosts -_id")
      .lean()
      .exec();
    console.log(docs);
    return res.json({ userData: docs });
  } catch (err) {
    console.log(err);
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
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Error retrieving users!" });
  }
  const posts = docs[0].likedPosts;
  //check for same ID value in without literal
  if (!posts.some((post) => post._id.toString() === _id)) {
    //update post likeCount field
    try {
      await Recipe.updateOne({ _id: _id }, { $inc: { likeCount: 1 } });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ error: "Error updating recipes!" });
    }
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $addToSet: { likedPosts: _id } });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
  //dislike condition
  else {
    //decrement likeCount
    try {
      await Recipe.updateOne({ _id: _id }, { $inc: { likeCount: -1 } });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ error: "Error updating recipes!" });
    }
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $pull: { likedPosts: _id } });
    } catch (err) {
      console.log(err);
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
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Error retrieving users!" });
  }
  const posts = docs[0].savedPosts;
  //check for same ID value in without literal, and if user made the post
  if (!posts.some((post) => post._id.toString() === _id)) {
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $addToSet: { savedPosts: _id } });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
  //dislike condition
  else {
    //update the active user's likedPosts
    try {
      await Account.updateOne(query, { $pull: { savedPosts: _id } });
    } catch (err) {
      console.log(err);
      return res.status(500).json({ error: "Error updating users!" });
    }
  }
};

//toggles user's premium status
const premiumUser = async(req,res) => {
  //updates user's premium bool
  const query = { _id: req.session.account._id };
  try{
    await Account.updateOne(query, [{$set: {hasPremium: {$not: "$hasPremium"}}}]);
  }
  catch(err){
    console.log(err);
    return res.status(500).json({error: "Error updating users!"});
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
