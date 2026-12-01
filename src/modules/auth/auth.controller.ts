
import type { Request, Response } from "express";
import { authService } from "./auth.service";

const signUp = async(req:Request,res:Response)=>{
    const user =await authService.signUp(req.body)
    console.log(user);

    res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
}


const logIn = async(req:Request,res:Response)=>{
    const {email, password} = req.body;

    const result = await authService.logIn(email,password);

    res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
}


export const authController = {
    signUp,
    logIn
}