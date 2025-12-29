const router = require('express').Router();
const User = require('../models/User');
const passport = require('passport');
const bcrypt = require('bcryptjs');

router.get("/", async (req, res) => {
  try {
    const users = await User.find({});
    if(users.length === 0) {
      return res.status(404).json({ message: 'No users found' });
    }else{
        return res.status(200).json({users});
    }
    
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// register user
router.post('/register', async(req, res)=>{
  try {
    const {username, password} = req.body;
    const existingUser = await User.findOne({username});
    if(existingUser){
      return res.status(400).json({message:'User already registered'});
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username, 
      password:hashedPassword
    });
    await user.save();

    res.status(201).json({message:'Registration successful', user})
  } catch (error) {
    res.status(500).json({Message:error.message});
  }
});

// login code
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }

    if (!user) {
      return res.status(401).json({
        message: info?.message || "Login failed"
      });
    }

    req.logIn(user, (err) => {
      if (err) {
        return next(err);
      }

      return res.json({
        message: "Logged in successfully",
        user: {
          id: user._id,
          username: user.username
        }
      });
    });
  })(req, res, next);
});


// logout code
router.get("/logout", async(req, res)=>{
  try {
    req.logOut(()=>{
      res.json({message:'Logged out!'})
    })
  } catch (error) {
    res.status(500).json({Message:error.message});
  }
});

/**
 * PROTECTED ROUTE
 */
router.get("/profile", (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  res.json({
    message: "Profile data",
    user: req.user
  });
});

module.exports = router