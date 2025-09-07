const mongoose = require('mongoose');

const login = new mongoose.Schema({
    name: { type: String, trim:true, required: true },
    email: { type: String, Unique: true,trim:true, required: true },
    password: { type: String, required: true,trim:true }
});

module.exports = mongoose.model('Login', login);
