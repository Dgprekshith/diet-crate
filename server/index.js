/* Firebase Cloud Functions entry point (needs the Blaze plan). Deploy with: firebase deploy --only functions */
import { onRequest } from "firebase-functions/v2/https";
import { createApp } from "./app.js";

export const api = onRequest({ region: "asia-south1" }, createApp());
