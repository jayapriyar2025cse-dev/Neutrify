const express =  require('express')
const router = express.Router()


const {Foods,Search,AddNewFood, foods} = require('../controllers/foodControllers')

const {middleware,adminMiddleware} = require('../middlewares/AuthMiddleware') 

router.get("/foods",middleware,foods)
router.get("/search/:name",middleware,Search)
router.post("/addfood",middleware,adminMiddleware,AddNewFood)

module.exports = router;