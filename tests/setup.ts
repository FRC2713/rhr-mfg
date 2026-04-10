import dotenv from "dotenv";

// Load env vars before any module is imported so Supabase clients initialise correctly
dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });
