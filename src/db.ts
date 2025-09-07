config();

const MONGO_URL = process.env.MONGO_URL as string;

import mongoose, { model, Schema } from 'mongoose';
import { config } from 'dotenv';

async function dbConnection(){
    try{
     
        await mongoose.connect(MONGO_URL);
        console.log("Db Connected");
        }catch(e:any){
        console.log("Error:-"+e.message)
        }
}
dbConnection();


const userSchema = new Schema({
    userName : {type:String, unique:true, required:true},
    password : {type:String, required:true}
})
export const userModel = model('User',userSchema);
const ContentSchema = new Schema({
    title:String,
    link:String,
    tags:String,
    userId: {type:mongoose.Types.ObjectId, ref:'User'},
    shareLink:{type:String}

})
export const ContentModel = model("Content", ContentSchema);

const LinkSchema = new Schema({
    hash:String,
    userId:{type:mongoose.Types.ObjectId, ref:'User',required:true,unique:true},
})
export const LinkModel = model('Link',LinkSchema)