const express = require('express');
const router = express.Router()

const {AddFoodToTrack,TrackUseId,TrackUseDate} = require('../controllers/trackControllers')
const {middleware} = require('../middlewares/AuthMiddleware')

router.post("/addFoodToTrack",middleware,AddFoodToTrack)
router.get("/mytrack/:id",middleware,TrackUseId)
router.get("/mytrack/:id/:date",middleware,TrackUseDate)

module.exports = router;