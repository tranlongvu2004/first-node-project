require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { TYPES } = require("tedious");
const Request = require("tedious").Request;
const connection = require('./database');
const cryto = require("crypto");


const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Origin not allowed"));
        }
    }
}));
app.use(express.json());

const apiAuthToken = process.env.API_AUTH_TOKEN;
if (!apiAuthToken) {
    throw new Error("Missing required environment variable: API_AUTH_TOKEN");
}

app.get('/', (req, res) => {
    res.send('Thành công!');
});

app.get("/api/hello", (req, res) => {
    res.json({ message: "Hello React" });
});

app.get("/api/sum", (req, res) => {
    const a = Number(req.query.a);
    const b = Number(req.query.b);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
        res.status(400).json({ Error: "Invalid input. Please try again with valid numbers." });
    } else {
        res.json({ Sum: a + b });
    }
});

app.post("/api/createUser", (req, res) => {
    const fullname = req.body.fullname;
    const email = req.body.email;
    const password = req.body.password;
    console.log(req.body);
    const hashedPassword = cryto.createHash("sha256").update(password).digest("hex"); 
    let userId = null;
    const request = new Request('INSERT INTO Users (FullName,Email, PasswordHash, RoleId) OUTPUT INSERTED.UserId VALUES (@fullname, @email, @hashedPassword,2);',
        (err, rowCount, rows) => {
            if (err) {
                console.error("Database query failed:", err);
                return res.status(500).json({ Error: "Database query failed" });
            }
            res.json({ UserId: userId });
        }
    );
    request.on('row', (columns) => {
         userId = columns[0].value;
    });
    request.addParameter('fullName', TYPES.VarChar, fullname);
    request.addParameter('email', TYPES.VarChar, email);
    request.addParameter('hashedPassword', TYPES.VarChar, hashedPassword);
    connection.execSql(request);
});

app.get("/api/users", (req, res) => {
   const userId = Number(req.query.userId);
   if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({Error: "Invalid input. Please enter a positive integer"});
   }
   const users = [];
   const request = new Request( 'SELECT * from Users where UserId = @userId',
         (err, rowCount) => {
            if (err) {
                console.error("Database query failed:", err);
                return res.status(500).json ({Error: "Database query failed"});
            }
           res.json(users);
         }
   ); 

   request.addParameter('UserId', TYPES.Int, userId);

   request.on ('row',columns => {
       const user = {};
       columns.forEach(column => {
         user[column.metadata.colName] = column.value;
       });
       users.push(user);
   });
   connection.execSql(request);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});