export function requireEnv(key: string): string {
    const value = process.env[key]?.trim();
    if (!value) {
        throw new Error(`Missing required environment variable: ${key}. Set it in .env (see .env.example).`);
    }
    return value;
}
