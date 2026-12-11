const trackModel = require('../models/trackSchema')

const AddFoodToTrack = async(req,res)=>{
    let userData =  req.body;
    try{
             let data = await trackModel.create(userData)
             res.status(201).send({"message":"Food item added to the track successfully"})
    }
    catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const TrackUseId =  async(req,res)=>{
   let id = req.params.id;
   try{
     let data = await trackModel.find({userId:id})
     res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const TrackUseDate = async(req,res)=>{
    let id = req.params.id;
   let userdate = new Date(req.params.date)
   let stringDate = userdate.getDate()+"/"+(userdate.getMonth()+1)+"/"+userdate.getFullYear()
   try{
    let data = await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
    res.status(200).send(data) 
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}


module.exports = {AddFoodToTrack,TrackUseId,TrackUseDate}

