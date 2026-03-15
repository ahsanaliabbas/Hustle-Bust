const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const MONGO_URL = 'mongodb+srv://asifqayyum13_db_user:0Z5XH0afp2QIWgEb@cluster0.rfdeakh.mongodb.net/hustlBust?retryWrites=true&w=majority&appName=Cluster0'
async function main() {
  await mongoose.connect(MONGO_URL);
}

main()
  .then(() => {
    console.log("Connected to database");
  })
  .catch((err) => {
    console.error("Database connection error:", err);
  });

// Utility function to validate ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Home & Index routes
app.get("/", async (req, res, next) => {
  try {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
  } catch (err) {
    next(err);
  }
});

app.get("/listings", async (req, res, next) => {
  try {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
  } catch (err) {
    next(err);
  }
});

// New listing form route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

// Show individual listing Route
app.get("/listings/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).render("error.ejs", { message: "Invalid listing ID" });
    }
    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).render("error.ejs", { message: "Listing not found" });
    }
    res.render("listings/show.ejs", { listing });
  } catch (err) {
    next(err);
  }
});

// Create new listing route
app.post("/listings", async (req, res, next) => {
  try {
    const { listing } = req.body;
    
    // Validation
    if (!listing.title || !listing.price) {
      return res.status(400).render("error.ejs", { message: "Title and price are required" });
    }

    const newListing = new Listing(listing);
    await newListing.save();
    res.redirect("/listings");
  } catch (err) {
    next(err);
  }
});

// Edit listing form route
app.get("/listings/:id/edit", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).render("error.ejs", { message: "Invalid listing ID" });
    }
    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).render("error.ejs", { message: "Listing not found" });
    }
    res.render("listings/edit.ejs", { listing });
  } catch (err) {
    next(err);
  }
});

// Update listing route
app.put("/listings/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).render("error.ejs", { message: "Invalid listing ID" });
    }
    const { listing } = req.body;
    
    const updatedListing = await Listing.findByIdAndUpdate(id, listing, { new: true });
    if (!updatedListing) {
      return res.status(404).render("error.ejs", { message: "Listing not found" });
    }
    res.redirect(`/listings/${id}`);
  } catch (err) {
    next(err);
  }
});

// Delete listing route
app.delete("/listings/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).render("error.ejs", { message: "Invalid listing ID" });
    }
    const deletedListing = await Listing.findByIdAndDelete(id);
    if (!deletedListing) {
      return res.status(404).render("error.ejs", { message: "Listing not found" });
    }
    res.redirect("/listings");
  } catch (err) {
    next(err);
  }
});

// 404 handler
app.all("*", (req, res) => {
  res.status(404).render("error.ejs", { message: "Page not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong";
  res.status(statusCode).render("error.ejs", { message });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
