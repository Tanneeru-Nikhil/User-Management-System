const mysql = require('mysql2');
const {v4:uuidV4} = require('uuid');
const express = require('express');
const app = express();
const ejs = require('ejs');
const path = require('path');
const methodOverride = require('method-override');



app.use(methodOverride('_method'));
app.use(express.urlencoded({extended:true}));
app.set('view engine','ejs');
app.set('views',path.join(__dirname,'views'));
app.use(express.static(path.join(__dirname, "public")));


let port = 3000;

//create connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Nikhil@15',
    database: 'testdb'
});

app.get('/',(req,res)=>{
    let q = 'SELECT count(*) from login';
    try{
        connection.query(q,(err,result)=>{
            if(err) throw err;
            let data  = result[0]["count(*)"];
            res.render('home.ejs', {data});
        });
    }catch(err){
        console.log(err);
    }
});

app.get('/user',(req,res)=>{
    let q = 'SELECT * from login';
    try{
        connection.query(q,(err,users)=>{
            if(err) throw err;
            res.render('user.ejs', {users});
        });
    }
    catch(err){
        console.log(err);
    }
});

app.get('/user/:id/edit',(req,res)=>{
    let {id} = req.params;
    let q = `select * from login where id='${id}'`;
    try{
        connection.query(q, (err, result)=>{
            if(err) throw err;
            let user = result[0];
            console.log(user);
            res.render('editUser.ejs', {user});
        });
    }catch(err){
        console.log(err);
    }
});

//update user
app.patch("/user/:id", (req,res)=>{
    let {id} = req.params;
    let {password: formpass, username: newusername} = req.body;
    let q = `select * from login where id='${id}'`;
    try{
        connection.query(q, (err, result)=>{
            if(err) throw err;
            let user = result[0];
            if(formpass != user.password){
                res.send("Incorrect Password");
            }else{
                let updateQ = `update login set username='${newusername}' where id='${id}'`;
                connection.query(updateQ, (err, result)=>{
                    if(err) throw err;
                    res.redirect("/user");
                });
            }
            
        });
    }catch(err){
        console.log(err);
        res.send("Error in updating user");
    }
});


//delete user confirmation
//http://localhost:3000/user/05622b70-64d3-4f45-9871-f9b07143818a/confirmDelete?
app.get('/user/:id/confirmDelete',(req,res)=>{
    let {id} = req.params;
    let q = `select * from login where id='${id}'`;
    connection.query(q, (err,result)=>{
        if(err) throw err;
        let user = result[0];
        res.render('delete.ejs', {user});
    });
        
});

app.get('/user/:id/delete', (req,res)=>{
    let {id} = req.params;
    let {password: formpass} = req.query;
    let q = `select * from login where id='${id}'`;
    try{
        connection.query(q, (err, result)=>{
            if(err) throw err;
            let user = result[0];
            if(formpass != user.password){
                res.send("Incorrect Password");
            }else{
                let deleteQ = `delete from login where id='${id}'`;
                connection.query(deleteQ, (err, result)=>{
                    if(err) throw err;
                    res.redirect("/user");
                });
            }
        });
    }catch(err){
        console.log(err);
        res.send("Error in deleting user");
    }
});

//add user form
app.get('/user/add', (req, res)=>{
    res.render('addUser.ejs');
});

app.post('/user/add', (req,res)=>{
    let {username, email, password} = req.body;
    let id = uuidV4();
    let q = `insert into login (id, username, email, password) values ('${id}', '${username}', '${email}', '${password}')`;
    try{
        connection.query(q, (err,result)=>{
            if(err) throw err;
            res.redirect('/user');
        });
    }catch(err){
        console.log(err);
        res.send("Error in adding user");
    }
});
app.listen(port,()=>{
    console.log(`Server is running on port http://localhost:${port}`);
});

//connection End
// connection.end();
