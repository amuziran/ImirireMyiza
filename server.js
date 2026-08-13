const express = require('express');
const mustacheExpress = require('mustache-express');
const path = require('path');
const session = require('express-session');

require('dotenv').config();

const homeRoutes = require('./routes/homeRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

const PORT = 3000;

// Mustache
app.engine('mustache', mustacheExpress());

app.set('view engine', 'mustache');

app.set('views', path.join(__dirname, 'views'));
app.use(express.static('public'));

// Body parser
app.use( express.urlencoded({ extended: true}));

app.use(express.json());
// Sessions
app.use(
    session({
        secret:
            process.env.SESSION_SECRET ||
            'imirire-myiza-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

// Routes
app.use('/', homeRoutes);
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Start server
app.listen(PORT, () => {
    console.log(
        `Imirire Myiza is running at http://localhost:${PORT}`
    );
});