const mongoose = require('mongoose');

const newcontact = new mongoose.Schema({
    first_name: { type: String, trim:true, required: true },
    last_name: { type: String, trim:true, required: true },
    email: { type: String, Unique: true,trim:true, required: true },
    phone: { type: String,trim:true, required: true },
    address: { type: String, required: true,trim:true }
});

module.exports = mongoose.model('NewContact', newcontact);
