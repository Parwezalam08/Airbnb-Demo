const mongoose = require("mongoose");
const Review = require("./review.js");
const categories = require("../utils/categories.js");
const Schema = mongoose.Schema;

const DEFAULT_IMG = "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?auto=format&fit=crop&w=800&q=60";

const listingSchema = new Schema({
    title: {
        type: String,
    },
    description: String,
    image: {
        filename: String,
        url: {
            type: String,
            default: DEFAULT_IMG,
            set: (v) => v === "" ? DEFAULT_IMG : v,
        },
    },
    price: Number,
    location: String,
    country: String,
    category: {
        type: String,
        enum: categories,
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String,
            enum: ["Point"],
        },
        coordinates: {
            type: [Number],
        },
    },
});

listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;