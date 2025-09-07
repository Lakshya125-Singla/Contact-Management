const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const User = require('./model/Users');
const Login = require('./model/Logins');
const NewContact = require('./model/NewContacts');
const methodOverride = require('method-override');



// const style = require('./assets/custom');
const app = express();
// app.use(express.urlencoded({ extended: true }));
// app.use(express.json());  // add this
// session for logout
const session = require('express-session');

app.use(session({
    secret: 'yourSecretKey123',  // change this to a secure key
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // use true only with HTTPS
}));


// jbhbc
app.use(express.json());
app.use(methodOverride('_method'));
// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // for CSS

// view engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/contact-database', {
    // useNewUrlParser: true,
    // useUnifiedTopology: true
}).then(() => console.log('✅ MongoDB connected'))
    .catch((err) => console.error('❌ MongoDB connection error:', err));

// Routes
app.get('/form', (req, res) => {
    res.render('form');
});
// app.get('/', (req, res) => {
//     res.render('index');
// });
app.get('/', (req, res) => {
    res.render('login');
});
app.get('/register', (req, res) => {
    res.render('register');
});
// app.get('/index', (req, res) => {
//     res.render('index');
// });
app.get('/show', (req, res) => {
    res.render('show');
});



// form submit
app.post('/submit', async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();
        res.render('success', { user });
    } catch (err) {
        res.status(400).send('❌ Error saving user: ' + err.message);
    }
});

// for login the contact
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await Login.findOne({ email });
        if (user && email === user['email'] && password == user['password']) {
            res.redirect('/index');

        }
        // else if (!pass) {
        //     return res.status(404).json({ message: 'Wrong Password' });
        // }
        else {
            return res.status(404).json({ message: 'User not found' });
        }
        // }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// for register a new Contact
app.post('/register', async (req, res) => {
    try {
        const { name, email, password, cpassword } = req.body;

        if (password !== cpassword) {
            return res.status(400).json({ message: "Passwords do not match" });
        }

        const existingUser = await Login.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const newUser = new Login({ name, email, password }); // Rename the variable
        await newUser.save();

        // res.status(201).json({ message: 'User registered successfully' });
        res.redirect('/');
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Add New Contact in database
app.post('/form', async (req, res) => {
    try {
        const { first_name, last_name, email, phone, address } = req.body;

        // Check if the contact with the same email already exists
        const existingContact = await NewContact.findOne({ email });
        if (existingContact) {
            return res.status(400).send('Contact with this email already exists.');
        }

        // Create and save the new contact
        const newContact = new NewContact({ first_name, last_name, email, phone, address });
        await newContact.save();

        // console.log("✅ Contact saved successfully:", newContact);

        res.redirect('/index'); // Redirect to home or success page
    } catch (err) {
        console.error("❌ Error saving contact:", err.message);
        res.status(500).send("Server Error: " + err.message);
    }
});

// for showing data in site
// Show all contacts in index.ejs
app.get('/index', async (req, res) => {
    try {
        const contacts = await NewContact.find(); // fetch all contacts
        res.render('index', { contacts });       // pass contacts to EJS
    } catch (err) {
        console.error("❌ Error fetching contacts:", err.message);
        res.status(500).send("Server Error: " + err.message);
    }
});

// for delete and show anchor tag
// Fetch single contact (for Show & Edit)
app.get("/contacts/:id", async (req, res) => {
    try {
        const contact = await NewContact.findById(req.params.id);
        if (!contact) return res.status(404).json({ message: "Not found" });
        res.json(contact);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// // Edit contact
// app.post("/contacts/:id/edit", async (req, res) => {
//     try {
//         await NewContact.findByIdAndUpdate(req.params.id, req.body);
//         res.redirect("/index");
//     } catch (err) {
//         res.status(500).send("Error updating contact: " + err.message);
//     }
// });

// Delete contact
app.delete("/contacts/:id", async (req, res) => {
    try {
        await NewContact.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Show contact page (renders show.ejs)
app.get("/contacts/:id/show", async (req, res) => {
    try {
        const contact = await NewContact.findById(req.params.id);
        if (!contact) return res.status(404).send("Contact not found");
        res.render("show", { contact });  // <- show.ejs will use this
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
});

// Edit contact page (renders edit.ejs with form)
app.get("/contacts/:id/edit", async (req, res) => {
    try {
        const contact = await NewContact.findById(req.params.id);
        if (!contact) return res.status(404).send("Contact not found");
        res.render("edit", { contact });  // <- edit.ejs will use this
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
});

// Update contact (after form submission from edit.ejs)
app.post("/contacts/:id/edit", async (req, res) => {
    try {
        await NewContact.findByIdAndUpdate(req.params.id, req.body);
        res.redirect("/index");
    } catch (err) {
        res.status(500).send("Error updating contact: " + err.message);
    }
});

// Delete contact (used by index.ejs and show.ejs)
app.delete("/contacts/:id", async (req, res) => {
    try {
        await NewContact.findByIdAndDelete(req.params.id);
        res.redirect("/index");   // after delete, go back to index
    } catch (err) {
        console.error(err);
        res.status(500).send("Error deleting contact");
    }
});


// for logout 
app.get('/logout', (req, res) => {
    if (req.session) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Error destroying session:', err);
                return res.status(500).send("Error while logging out.");
            }
            res.redirect('/'); // Or wherever you want
        });
    } else {
        res.redirect('/'); // fallback
    }
});

app.get('/test-session', (req, res) => {
    req.session.message = 'Session is working!';
    res.send(req.session.message);
});



// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
