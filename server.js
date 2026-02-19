const express = require("express");
const cors = require("cors");
const db = require("./db");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve HTML from same folder
app.get("/", (req,res)=>{
  res.sendFile(path.join(__dirname,"index.html"));
});

// Payment Transaction
app.post("/pay",(req,res)=>{
  const { amount } = req.body;

  db.beginTransaction(err=>{
    if(err) return res.send("Transaction Error");

    // Deduct from User
    db.query(
      "UPDATE accounts SET balance=balance-? WHERE name='User' AND balance>=?",
      [amount,amount],
      (err,result)=>{
        if(err || result.affectedRows===0){
          return db.rollback(()=>{
            res.send("Insufficient Balance");
          });
        }

        // Add to Merchant
        db.query(
          "UPDATE accounts SET balance=balance+? WHERE name='Merchant'",
          [amount],
          (err)=>{
            if(err){
              return db.rollback(()=>{
                res.send("Merchant Update Failed");
              });
            }

            db.commit(err=>{
              if(err){
                return db.rollback(()=>{
                  res.send("Commit Failed");
                });
              }
              res.send("Payment Successful");
            });
          }
        );
      }
    );
  });
});

app.listen(3000,()=>{
  console.log("Server running at http://localhost:3000");
});
