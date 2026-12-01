import express, { response } from 'express';
import cookieParser from 'cookie-parser';
import router from './routes/index.mjs';
import session from 'express-session';
import { mockUsers } from './utils/constants.mjs';
import passport from 'passport';
import mongoose from 'mongoose';
import "./strategies/local-strategies.mjs";
import MongoStore from 'connect-mongo';
import "./strategies/discord_strategies.mjs";

const app = express();
mongoose.connect('mongodb://localhost/learning-express')
.then(() => console.log('Connected to Database'))
.catch((err) => console.log(`Error: ${err}`));
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser("helloworld"));   // must be before the routes that read req.cookies
app.use(session({
    secret: "Umar the dev",
    saveUninitialized: false,
    resave: false,
    cookie: {
        maxAge: 60000 * 60,
    },
    store: MongoStore.create({
        client: mongoose.connection.getClient(),
    })
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(router);

app.get("/", (req, res) => {
    console.log(req.session.id);
    req.session.id = true;
    res.cookie("hello", "world", { maxAge: 30000, signed: true });
    return res.status(200).send({ msg: "Welcome to Express" });
});

app.get("/api/auth/discord", passport.authenticate("discord"));

app.get(
    "/api/auth/discord/redirect",
    passport.authenticate("discord"),
    (req, res) => {
        console.log(req.user);
        res.sendStatus(200);
    }
);


// app.post("/api/auth", (req, res) => {
//     const {
//         body: { username, password }
//     } = req;
//     const findUser = mockUsers.find((user) => user.username === username);
//     if (!findUser || findUser.password !== password)
//     return res.statusCode(401).send({ msg: "BAD CREDENTIALS" });

//     req.session.user = findUser;
//     return res.status(200).send(findUser);
// });

app.get("/api/auth/status", (req,res) => {
    req.sessionStore.get(req.sessionID, (err,session) => {
        console.log(session);
    })
    return req.session.user ? res.status(200).send(req.session.user) 
    : res.status(401).send({msg: "Not Authenticated"});
})

app.get("/api/cart", (req,res) => {
    if(!req.session.user) return response.sendStatus(401);
    return res.send(req.session.cart ?? []);
})

app.post("/api/auth", passport.authenticate("local") ,(req,res) => {
    res.sendStatus(200);
});

app.get("/api/auth/status", (req,res) => {
    console.log(`Inside /api/auth/status endpoint`);
    console.log(req.user);
    console.log(req.session);
    console.log(req.session.id);
    return req.user ? response.send(req.user) : res.sendStatus(401);
    
}) 

app.listen(port, () => {
    console.log(`listening on port ${port}`);
});


// clinet id 
// 1575439081876492288

// client secrete
// -x6MZ7zgesmhQz5FyPxMlTBYKqjLakQf

// redirect url
// http://localhost:3000/api/auth/discord/redirect