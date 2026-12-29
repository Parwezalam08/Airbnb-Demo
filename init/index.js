require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const User = require("../models/user.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const geocodingClient = process.env.MAP_TOKEN
    ? mbxGeocoding({ accessToken: process.env.MAP_TOKEN })
    : null;

const guessCategory = (l) => {
    const t = `${l.title} ${l.description}`.toLowerCase();
    if (t.includes("castle")) return "Castles";
    if (t.includes("ski") || t.includes("mountain")) return "Mountains";
    if (t.includes("pool") || t.includes("villa") || t.includes("island") || t.includes("oasis")) return "Amazing Pools";
    if (t.includes("treehouse") || t.includes("safari") || t.includes("camp")) return "Camping";
    if (t.includes("lake")) return "Boats";
    if (t.includes("cottage") || t.includes("cabin")) return "Farms";
    if (t.includes("apartment") || t.includes("loft") || t.includes("penthouse") || t.includes("brownstone") || t.includes("canal")) return "Iconic Cities";
    if (t.includes("beach")) return "Amazing Pools";
    return "Trending";
};

const initDB = async () => {
    await mongoose.connect(dbUrl);
    console.log("connected to DB");

    let owner = await User.findOne({ username: "demo" });
    if (!owner) {
        owner = await User.register(
            new User({ username: "demo", email: "demo@wanderlust.com" }),
            "demo1234"
        );
    }

    await Listing.deleteMany({});
    await Review.deleteMany({});

    const listings = [];
    for (let obj of initData.data) {
        const item = { ...obj, owner: owner._id, category: guessCategory(obj) };
        if (geocodingClient) {
            try {
                const r = await geocodingClient
                    .forwardGeocode({ query: `${obj.location}, ${obj.country}`, limit: 1 })
                    .send();
                if (r.body.features.length) {
                    item.geometry = r.body.features[0].geometry;
                }
            } catch (e) {
                console.log("geocoding failed for", obj.location);
            }
        }
        listings.push(item);
    }

    await Listing.insertMany(listings);
    console.log("data was initialized");
    await mongoose.connection.close();
};

initDB().catch((err) => {
    console.log(err);
    mongoose.connection.close();
});
