import { z } from "zod";
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z
        .string()
        .optional()
        .transform((val) => (val ? Number(val) : 3333))
});
export function loadEnv() {
    return envSchema.parse(process.env);
}
