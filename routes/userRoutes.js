const express = require('express');
const router = express.Router()


const {Login,Register,GetProfile,UpdateProfile,GetAllUsers} = require('../controllers/userControllers')
const rateLimit = require('../middlewares/rateLimiter')
const {middleware,adminMiddleware} = require('../middlewares/AuthMiddleware')

router.post("/login",rateLimit,Login)
router.post("/register",rateLimit, Register)
router.get("/profile",middleware,GetProfile)
router.put("/profile",middleware,UpdateProfile)
router.get("/users",middleware,adminMiddleware,GetAllUsers)

module.exports = router;