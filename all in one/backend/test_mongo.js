const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGO_URI;
console.log("Testing connection to:", uri);

mongoose.connect(uri)
    .then(() => {
        console.log("✅ MongoDB Connected!");
        process.exit(0);
    })
    .catch(err => {
        console.error("❌ Connection Failed:", err);
        process.exit(1);
    });
