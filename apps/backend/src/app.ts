import express from "express";
import cors from "cors";
import { notFoundHandler } from "./middleware/not-found.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
import authRouter from './modules/auth/auth.routes.js';
import cookieParser from "cookie-parser";
import tenantRouter from "./modules/tenant/tenant.routes.js"
import serviceRouter from "./modules/service/service.routes.js"
import resourceRouter from './modules/resource/resource.routes.js'
import timeRouter from './modules/schedule/schedule.routes.js'
import availabilityRouter from './modules/availability/availability.routes.js'
import serviceResourceRouter from './modules/service-resource/service-resource.routes.js'

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser())

app.get('/health', (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "SlotWise API is running"
    });
});

app.get('/test', (req, res) => {
    res.send('This is a test route')
});

app.use("/api/auth", authRouter);
app.use('/api/tenant', tenantRouter)
app.use('/api/service', serviceRouter)
app.use('/api/resource', resourceRouter)
app.use('/api/tenant/', timeRouter)
app.use('/api/availability', availabilityRouter)
app.use('/api/', serviceResourceRouter)

app.use(notFoundHandler)

app.use(errorHandler)

export default app;

