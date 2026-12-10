const models = require("../models");
const { init } = require("../models/Recipe");
const Recipe = models.Recipe;

const makerPage = (req,res) => {
    res.render("app");
};


const getRecipes = async (req,res) => {
     try{
        const query = {owner: req.session.account._id};
        const docs = await Recipe.find(query).select("name ingredients instructions creator").lean().exec();

        return res.json({recipes: docs});
    }
    catch (err){
        console.log(err);
        return res.status(500).json({error: "Error retrieving recipes!"}); 
    }
};

//gets recipes based on given creator, optional count only variation to minimize load
const getUserRecipes = async (req,res) => {
     try{
        const query = {creator: req.body.username};
        let docs;
        if(req.body.counting === true){
            docs = await Recipe.find(query).select("-_id fakequery").lean().exec();
        }
        else{
            docs = await Recipe.find(query).select("name ingredients instructions creator").lean().exec();
        }
        

        return res.json({recipes: docs});
    }
    catch (err){
        console.log(err);
        return res.status(500).json({error: "Error retrieving recipes!"}); 
    }
};


const makeRecipe = async (req,res) => {
    if(!req.body.name || !req.body.ingredients || !req.body.instructions){
        return res.status(400).json({error: "All fields are required!"});
    }

    //adds ingredients
    let ing_rough = (req.body.ingredients.split("\n"));
    let ing = [];
    ing_rough.forEach(element => {
        ing.push(properNoun(element.trim()));  
    });

    //adds instructions
    let rux_rough = (req.body.instructions.split("\n"));
    let rux = [];
    rux_rough.forEach(element => {
        rux.push(properNoun(element.trim()));  
    });

    const recipeData = {
        name: req.body.name,
        ingredients: ing,
        instructions: rux,
        owner: req.session.account._id,
        creator: req.session.account.username,
    };

    try{
        const newRecipe = new Recipe(recipeData);
        await newRecipe.save();
        return res.status(201).json({name: newRecipe.name, ingredients: newRecipe.ingredients, instructions: newRecipe.instructions, creator: newRecipe.creator});
    }
    catch (err){
        if(err.code === 11000){
            return res.status(400).json({error: "Recipe already exists!"});
        }
        return res.status(500).json({error: "An error occured making recipe!"});
    }
};

//helper function to put ingredient items into proper noun format
const properNoun = (text) => {
    let initial = text[0].toUpperCase();
    let rest = text.slice(1);
    return (initial + rest);
}



module.exports = {
    makerPage,
    makeRecipe,
    getRecipes,
    getUserRecipes,
};