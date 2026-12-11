const foodModel = require('../models/foodSchema')

const foods = async(req,res)=>{
   try{
    let data = await foodModel.find()
    res.send(data)
   }
   catch(err){
    console.log(err)
   }
}

const Search = async(req,res)=>{
   let item =  req.params.name
   try{
     let data = await foodModel.find({name:{$regex:item,$options:'i'}})  //option is responsible to ignore case sensitivity
     if(data){
     res.status(200).send(data)
     }
     else{
        res.status(404).send({"message":"Food item not found"})
     }
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }

}

const AddNewFood = async(req,res)=>{
     let addDish = req.body;
     try{
        let data = await foodModel.create(addDish)
        res.status(201).send({"message":"New food added successfully"})
     }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

module.exports = {foods,Search,AddNewFood}