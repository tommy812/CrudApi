const dotenv = require('dotenv')
const express = require('express')
const mongoose = require('mongoose')
const productRoute = require('./routes/product.route.js')
const userRoute = require('./routes/user.route.js')
const roleRoute = require('./routes/role.route.js')
const shiftRoute = require('./routes/shift.route.js')

dotenv.config()
const app = express()

//middleware
app.use(express.json())

//routes
app.use("/api/products", productRoute)
app.use("/api/users", userRoute)
app.use("/api/roles", roleRoute)
app.use("/api/shifts", shiftRoute)

//test connection
app.get('/', (req, res) => {
    res.send("hello from nodes");
});




mongoose.connect(process.env.MONGODB)
    .then(() => {
        console.log("connected to DB")
        app.listen(3000, () => {
            console.log('Server Running on port 3000')
        });
    })
    .catch(() => {
        console.log("failed to connected to DB")
    })