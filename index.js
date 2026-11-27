import express from 'express'
import morgan from 'morgan';
import dotenv from "dotenv"
dotenv.config();
console.log(process.env.PORT);
const app = express();
const PORT = process.env.PORT
if (process.env.NODE_ENV === "development") {
    app.use(morgan('dev'));
}
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use((err, req, res, next) => {
    console.log(err.stack);
    res.status(err.status || 500).json({
        status: 'error',
        message: err.message || 'Internal server error',
        ...PORT(process.env.NODE_ENV === "development" && { stack: err.stack }),

    });

});
app.use((req, res) => {
    res.status(404).json({
        status: "error",
        message: "route not found"
    })
})
app.listen(PORT, () => {
    console.log(`server is running at ${PORT} in ${process.env.NODE_ENV}`);

})
