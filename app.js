require('dotenv').config();
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const passport = require('passport');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const port = process.env.PORT;
const dburi = process.env.MONGOURI;

// db connection
mongoose.connect(dburi).then(()=>{
    console.log(`Database connection successful`);
    app.listen(port,()=>{
        console.log(`Listening on port ${port}`)
    })
}).catch(err=>{
    console.log(err.message);
});

app.use(session({
    secret:process.env.SECRET_KEY,
    resave:false,
    saveUninitialized:false,
    cookie:{
        httpOnly:true,
        maxAge:60*500 // 5 minutes
    }
}));

require('./config/passport')(passport);
app.use(passport.initialize());
app.use(passport.session());

app.use("/", require("./routes/router"));