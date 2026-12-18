import jwt from 'jsonwebtoken';import {User} from '../models/index.js';
export async function identity(token){const {sub}=jwt.verify(token,process.env.JWT_SECRET);const u=await User.findOne({_id:sub,active:true});if(!u)throw Error('Account unavailable');return u;}
export async function auth(req,res,next){try{req.user=await identity(req.headers.authorization?.split(' ')[1]);next();}catch{res.status(401).json({error:'Please sign in again'});}}
export const role=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({error:'Access denied'});
