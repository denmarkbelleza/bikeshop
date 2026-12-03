// Run with: npm run seed   (clears the bikeshop database and inserts sample data)
require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("./models/Category");
const Product = require("./models/Product");

(async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bikeshop",
  );
  await Promise.all([Category.deleteMany({}), Product.deleteMany({})]);

  const cats = await Category.insertMany(
    ["Mountain Bikes", "Road Bikes", "Helmets", "Accessories", "Parts"].map(
      (name) => ({ name }),
    ),
  );
  const id = (n) => cats.find((c) => c.name === n)._id;

  await Product.insertMany([
    {
      name: "M500 Hardtail 29er",
      brand: "Trinx",
      category: id("Mountain Bikes"),
      price: 18995,
      stock: 6,
      description: "Aluminum frame, 21-speed, disc brakes.",
    },
    {
      name: "Rover Gravel",
      brand: "Foxter",
      category: id("Road Bikes"),
      price: 24500,
      stock: 2,
      description: "Light road frame with drop handlebars.",
    },
    {
      name: "Trail Pro Helmet",
      brand: "Rockbros",
      category: id("Helmets"),
      price: 1850,
      stock: 14,
      description: "Adjustable fit with rear LED.",
    },
    {
      name: "USB Rechargeable Headlight",
      brand: "Cyclone",
      category: id("Accessories"),
      price: 650,
      stock: 25,
      description: "4 modes, waterproof.",
    },
    {
      name: "Alloy Floor Pump",
      brand: "Giyo",
      category: id("Accessories"),
      price: 899,
      stock: 0,
      description: "Presta and Schrader compatible.",
    },
    {
      name: "21-Speed Chain",
      brand: "KMC",
      category: id("Parts"),
      price: 520,
      stock: 3,
      description: "Replacement chain, 116 links.",
    },
  ]);

  console.log("Seeded categories and products.");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
