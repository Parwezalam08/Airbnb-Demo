const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const geocodingClient = process.env.MAP_TOKEN
    ? mbxGeocoding({ accessToken: process.env.MAP_TOKEN })
    : null;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getGeometry = async (location, country) => {
    if (!geocodingClient) return null;
    try {
        const response = await geocodingClient
            .forwardGeocode({ query: `${location}, ${country}`, limit: 1 })
            .send();
        const features = response.body.features;
        return features.length ? features[0].geometry : null;
    } catch (err) {
        console.log("Geocoding failed:", err.message);
        return null;
    }
};

module.exports.index = async (req, res) => {
    const category = typeof req.query.category === "string" ? req.query.category : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    let filter = {};
    if (category) {
        filter.category = category;
    }
    if (q) {
        const regex = new RegExp(escapeRegex(q), "i");
        filter.$or = [{ title: regex }, { location: regex }, { country: regex }];
    }
    const allListings = await Listing.find(filter);
    res.render("listings/index.ejs", { allListings, category, q });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    if (req.file) {
        newListing.image = { url: req.file.path, filename: req.file.filename };
    }
    const geometry = await getGeometry(newListing.location, newListing.country);
    if (geometry) {
        newListing.geometry = geometry;
    }
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    listing.set(req.body.listing);
    if (req.file) {
        listing.image = { url: req.file.path, filename: req.file.filename };
    }
    const geometry = await getGeometry(listing.location, listing.country);
    if (geometry) {
        listing.geometry = geometry;
    }
    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};