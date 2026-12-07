import { z } from "zod";

// Configuration is read from process.env only. The environment (shell, compose's env_file,
// etc.) is responsible for populating it; nothing here loads a .env file. The npm scripts pass
// Node's --env-file-if-exists=.env, which never overrides variables already set in the shell.

// .env.example ships these as blank until `npm run auth:setup` fills them in, so
// treat an empty string the same as "unset" rather than failing validation.
const optionalNonEmpty = z
  .string()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const envSchema = z.object({
  GOOGLE_CLIENT_ID: optionalNonEmpty,
  GOOGLE_CLIENT_SECRET: optionalNonEmpty,
  GOOGLE_REFRESH_TOKEN: optionalNonEmpty,
  GOOGLE_REDIRECT_URI: optionalNonEmpty,
  DATABASE_URL: z.string().min(1).default("./data/tasks.sqlite"),
  PORT: z.coerce.number().int().positive().default(3070),
  // Defaults to all interfaces (issue #16) so the app is reachable from other devices on the
  // same LAN (e.g. a phone running the installed PWA). Set HOST=127.0.0.1 to restrict to
  // localhost instead — this app has no auth in front of it, so treat LAN exposure as a
  // deliberate choice on untrusted networks.
  HOST: z.string().min(1).default("0.0.0.0"),
  // When true, every task created through T must have a due date, and an existing due date
  // cannot be removed. Tasks that are already undated in GT stay as they are.
  REQUIRE_DUE_DATE: z.stringbool().default(false),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n");
    throw new Error(
      `Invalid environment configuration:\n${issues}\n\nCopy .env.example to .env and configure Google Tasks OAuth credentials.`,
    );
  }

  return parsed.data;
}

const env = loadEnv();

export const config = {
  google: {
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
    refreshToken: env.GOOGLE_REFRESH_TOKEN,
    redirectUri: env.GOOGLE_REDIRECT_URI,
  },
  database: {
    url: env.DATABASE_URL,
  },
  server: {
    port: env.PORT,
    host: env.HOST,
  },
  tasks: {
    requireDueDate: env.REQUIRE_DUE_DATE,
  },
} as const;

export function hasGoogleCredentials(): boolean {
  return Boolean(config.google.clientId && config.google.clientSecret && config.google.refreshToken);
}
