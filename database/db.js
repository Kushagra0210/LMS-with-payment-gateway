import mongoose from "mongoose";
const MAX_RETRIES = 3;
const RETRY_INTERVAL = 5000;

class DatabaseConnection {
    constructor() {
        this.retryCount = 0
        this.isConnected = false
        //configure mongoose settings
        mongoose.set('strictQuery', true);
        mongoose.connection.on('connected', () => {
            console.log("MONGODB CONNECTED SUCCESFULY");
            this.isConnected = true;

        })
        mongoose.connection.on('error', () => {
            console.log("MONGODB CONNECTED ERROR");
            this.isConnected = false;
        })
        mongoose.connection.on('disconnected', () => {
            console.log("MONGODB DISCONNECTED");
            this.isConnected = false;
        })
    }
    async connect() {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO db URI is not defined int he env variables");
        }
        const connectionOptions = {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            maxPoolSize: 10,
            serverSelectionTimeoutMs: 5000,
            socketTimeoutMS: 45000,
            family: 4,// ipv4
        };
        if (process.env.NODE_ENV === 'development') {
            mongoose.set('debug', true)
        }
        await mongoose.connect(process.env.MONGO_URI, connectionOptions)
        this.retryCount = 0;//reset retrycount on success

    }
    async handleConnectionError() {
        if (this.retryCount < MAX_RETRIES) {
            this.retryCount++;
            console.log(`Retrying connection...Attempt${this.retryCount}of ${MAX_RETRIES}`);
            await new Promise(resolve => setTimeout(() => {
                resolve
            }, RETRY_INTERVAL))
            return this.connect()
        }
    }
}
