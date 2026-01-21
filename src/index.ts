import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import admin from "firebase-admin";
import { FCMService, CallPayload, TopicPayload } from "./fcm";

dotenv.config();

// --- Initialization & Validation ---
if (!process.env.FCM_SERVICE_ACCOUNT_PATH) {
  throw new Error("FCM_SERVICE_ACCOUNT_PATH is missing in .env");
}

const serviceAccount = require(process.env.FCM_SERVICE_ACCOUNT_PATH);

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

const app = express();
app.use(express.json());


const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// --- Routes ---
app.post("/send-call", asyncHandler(async (req: Request, res: Response) => {
  const { deviceToken } = req.body as Partial<CallPayload>;

  if (!deviceToken) {
    return res.status(400).json({ error: "deviceToken is required" });
  }

  const result = await FCMService.sendIncomingCall({
    deviceToken,
    callerName: `Caller_${Math.floor(Math.random() * 1000)}`,
    callerNumber: `0${Math.floor(1e9 + Math.random() * 9e9)}`,
  });

  res.json({ success: true, result });
}));

app.post("/send-topic-notification", asyncHandler(async (req: Request, res: Response) => {
  const { topic, title, body, extraData } = req.body as TopicPayload;

  if (!topic || !title || !body) {
    return res.status(400).json({ error: "topic, title, and body are required" });
  }

  const messageId = await FCMService.sendTopicNotification({ topic, title, body, extraData });
  res.json({ success: true, messageId });
}));

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("[Error]:", err.message);
  res.status(500).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));