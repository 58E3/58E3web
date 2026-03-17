const cors = require("cors");
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");

const app = express();

app.use(cors());
app.use(express.json());

// cho phép truy cập file html
app.use(express.static("./"));
app.get("/dangky.html", (req,res)=>{
    res.sendFile(__dirname + "/dangky.html");
});

const db = new sqlite3.Database("users.db");

db.run(`
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
)
`);

app.post("/register", async (req,res)=>{
    app.post("/login", (req,res)=>{

        const {username,password} = req.body;
    
        db.get(
            "SELECT * FROM users WHERE username=?",
            [username],
            async (err,user)=>{
    
                if(!user){
                    res.json({success:false});
                    return;
                }
    
                const match = await bcrypt.compare(password,user.password);
    
                if(match){
                    res.json({success:true});
                }else{
                    res.json({success:false});
                }
    
            }
        );
    
    });

    const {username,password} = req.body;

    const hash = await bcrypt.hash(password,10);

    db.run(
        "INSERT INTO users(username,password) VALUES(?,?)",
        [username,hash],
        function(err){

            if(err){
                res.json({success:false});
            }else{
                res.json({success:true});
            }

        }
    );

});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});