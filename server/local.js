/* Runs the API as a normal Node.js server: locally, or on any Node host (Render, Railway, a VPS). */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const envFile = fileURLToPath(new URL(".env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const port = Number(process.env.PORT) || 8787;
createApp().listen(port, () => console.log(`Diet Crate API listening on http://localhost:${port}`));
