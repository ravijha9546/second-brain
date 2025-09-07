
import express from 'express';
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import { ContentModel, LinkModel, userModel } from './db.js';
import { JWT_SECRET } from './config.js';
import { userMiddleware } from './middleware.js';
import { random } from './utiils.js';
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/v1/signup",async(req,res)=>{
    const userName = req.body.userName;
    const password = req.body.password;
    try{
        await userModel.create({
            userName:userName,
            password:password
        })
        res.json({
            message:"User signed up"
        })
    }catch(e:any){
        res.status(411).json({
            message:"Error occuered ->" +e.message
        })
    }

});
app.post("/api/v1/signin", async (req, res) => {
    try {
        
        const { userName, password } = req.body;
        const user = await userModel.findOne({userName});

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        if (user.password !== password) {
            return res.status(401).json({
                message: "Invalid Credentials"
            });
        }

        const token = jwt.sign({ id: user._id }, JWT_SECRET);

        return res.status(200).json({
            message: "Logged IN",
            token
        });

    } catch (e: any) {
        return res.status(500).json({
            message: "Error Occurred -> " + e.message
        });
    }
});

app.post("/api/v1/content",userMiddleware,async(req,res)=>{
    try {
        const {title,link, tags} = req.body;
         await ContentModel.create({
            
            title,
            link,
            tags,
            //@ts-ignore
            userId:req.userId
        })
        res.status(200).json({
           message:"Content updated successfully",
           
        })
    } catch (e) {
        res.status(400).json({
            message: "Error occured"
        })
        
    }
})
app.get("/api/v1/content",userMiddleware,async(req,res)=>{
       try{
        //@ts-ignore
        const userId = req.userId;
        const content= await ContentModel.find({
            userId:userId
        })
        res.status(200).json({
            content
        })
       }catch(e){
        res.json({
            message:"Error bhai error bhaaaago"
        })
       }
})
app.delete("/api/v1/content",userMiddleware,async(req,res)=>{
    try {
        const contentId = req.body.contentId;
        await ContentModel.deleteMany({
            contentId,
            //@ts-ignore
            userId:req.userId
        })
        res.status(200).json({
            message:"Content deleted successfully"
        })
    } catch (e) {
        res.status(400).json({
            message: "Error occured"
        })
    }
})

app.post("/api/v1/share",userMiddleware,async(req,res)=>{
    try{
        const {share}=req.body;
        if(share){
            await LinkModel.create({
                //@ts-ignore
                userId:req.userId,
                hash:random(10)
            })
        }else{
            await LinkModel.deleteOne({
                //@ts-ignore
                userId:req.userId
            })
        }
        res.json({
            message:"Updated sharable Link"   
        })
    }catch(e:any){
        res.status(500).json({
            message:"Error Occured" + e.message
        })
    }
})
app.get("/api/v1/:shareLink",async(req,res)=>{
    try{
        const {shareLink} = req.params;
        const content = await ContentModel.findOne({shareLink:shareLink},{title:1, tags:1,link:1,_id:0});
        if (!content) {
            return res.status(404).json({
                message: "Content not found"
            });
        }
        res.status(200).json({
            content
        });
    }catch(e:any){
        res.status(500).json({
            message: "Error Occurred -> " + e.message
        });
    }

})
app.listen(3000,()=>{
    console.log("Server connected");
});


