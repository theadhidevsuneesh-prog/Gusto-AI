import { createApp } from "../../server.js";

// Vercel serverless function: recipe generation. Reuses the Express app from server.ts.
export const config = { maxDuration: 30 };
export default createApp();
