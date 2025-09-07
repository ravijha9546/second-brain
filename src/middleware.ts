import type { Request, Response, NextFunction } from "express";
import { JWT_SECRET } from "./config.js";
import jwt from 'jsonwebtoken';



export const userMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers["authorization"];
    if(authHeader){
      const token= jwt.verify(authHeader, JWT_SECRET);
      //@ts-ignore
      req.userId= token.id;
    }
    next();
  } catch (e) {
    res.status(401).json({ message: "Unauthorized" });
  }
};
