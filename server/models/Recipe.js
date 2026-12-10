const mongoose = require("mongoose");
const _ = require("underscore");
const setName = (name) => _.escape(name).trim();


const RecipeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        set: setName,
    },
    ingredients: {
        type: [String],
        required: true,
    },
    instructions: {
        type: [String],
        required: true,
    },
    owner: {
        type: mongoose.Schema.ObjectId,
        required: true,
        ref: "Account",
    },
    creator: {
        type: String,
        required: true,
        trim: true,
    },
    likeCount: {
        type: Number,
        default: 0,

    },
    createdDate: {
        type: Date,
        default: Date.now,
    },
});

RecipeSchema.statics.toAPI = (doc) => ({
    name: doc.name,
    ingredients: doc.ingredients,
    instructions: doc.instructions,
    creator: doc.creator,
});

const RecipeModel = mongoose.model("Recipe", RecipeSchema);
module.exports = RecipeModel;