import express from "express"
import mysql from "mysql2"
import cors from "cors"
import { configDB } from "./configDB.js"

const db=mysql.createConnection(configDB)
const app=express()
app.use(cors())
app.use(express.json())
const port = 88

app.get("/",(req,res)=>res.send("<h1>Tanulók v1.0.0</h1>"))

app.get("/osztalyok",(req,resp)=>{
    const sql = "SELECT oaz, osztaly, ofonev, ofokep from osztalyok order by osztaly"
    db.query(sql,(err,res)=>{
        if(err){
            console.log(err);
            resp.status(500).json({error:"Adatbázis hiba!"})
        }else{
            resp.status(200).send(res)
        }
    })
})

app.get("/tanulok/:oaz",(req,resp)=>{
    const {oaz} = req.params
    const sql = "SELECT nev, taz, nem, kor, kep from tanulok WHERE oaz = ?;"
    const values=[oaz]
    db.query(sql,values,(err,res)=>{
       if(err){
            console.log(err);
            return resp.status(500).json({error:"Adatbázis hiba!"})
        }
        if(res.length==0){
            return resp.status(404).json({error:"Ilyen osztály nincsen!"})
        }
        return resp.status(200).send(res)
    })
})

app.post("/tanulok",(req,resp)=>{
    const {nev,nem, kor, kep, oaz} = req.body
    const sql = "INSERT into tanulok set nev = ?, nem = ?, kor = ?, kep = ?, oaz = ?"
    if(nev&&nem&&kor&&kep&&oaz){
        const values=[ nev,nem, kor, kep, oaz]
        db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            return resp.status(500).json({error:"Adatbázis hiba!"})
        }
        return resp.status(200).send(res)
        })
    }else{
        return resp.status(400).json({error:"Hibás paraméterek!"})
    }
})

app.put("/tanulo/:taz",(req,resp)=>{
    const {taz} = req.params
    const {nev,nem, kor, kep, oaz} = req.body
    const sql = "UPDATE tanulok set nev = ?, nem = ?, kor = ?, kep = ?, oaz = ? WHERE taz = ?"
    if(nev&&nem&&kor&&kep&&oaz){
        const values = [nev,nem,kor,kep,oaz,taz]
        db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            return resp.status(500).json({error:"Adatbázis hiba!"})
        }
        if(res.affectedRows==0){
            return resp.status(400).json({error:"Nem létező ID!"})
        }else{
            return resp.status(200).send(res)
        }
    })
    }
})

app.delete("/tanulo/:taz",(req,resp)=>{
    const {taz} = req.params
    const sql = "DELETE from tanulok where taz = ?"
    const values = [taz]
    db.query(sql,values,(err,res)=>{
        if(err){
            console.log(err);
            return resp.status(500).json({error:"Adatbázis hiba!"})
        }
        if(res.affectedRows==0){
            return resp.status(404).json({error:"Nem létező taz!"})
        }
        return resp.status(200).send(res)
    })
})

app.listen(port,()=>console.log(`server listening on port:${port}`))
