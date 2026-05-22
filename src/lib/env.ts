export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  encryptionKey: process.env.APP_ENCRYPTION_KEY ?? "",
  zeroGptApiKey: process.env.ZERO_GPT_API_KEY ?? "",
  zeroGptApiUrl:
    process.env.ZERO_GPT_API_URL ??
    "https://api.zerogpt.org/api/v1/developer/ai-detection"
};

export function requireEnv(value: string, name: string) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}
