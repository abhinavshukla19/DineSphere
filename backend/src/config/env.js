// Centralised environment configuration.
// Loads .env once and validates required values so failures are loud and early.

import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const prod = nodeEnv === 'production';

// A required value with NO fallback — the process refuses to boot without it.
// Secrets go through here so a misconfigured deploy fails loudly instead of silently
// running on a public, source-known default (which would let anyone forge a JWT).
const required = (key) => {
  const value = process.env[key];
  if (value === undefined || value === '') {
    // eslint-disable-next-line no-console
    console.error(`[config] Missing required environment variable: ${key}`);
    process.exit(1);
  }
  return value;
};

// A value that may fall back to a safe, non-secret default in DEVELOPMENT only.
// In production the fallback is refused so nothing runs on a placeholder.
const requiredOrDevDefault = (key, devFallback) => {
  const value = process.env[key];
  if (value !== undefined && value !== '') return value;
  if (prod) return required(key); // no default in prod — fail closed
  return devFallback;
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  // localhost Mongo is not a secret, so a dev default is fine; prod must supply it.
  mongoUri: requiredOrDevDefault('MONGO_URI', 'mongodb://127.0.0.1:27017/dinesphere'),
  // The signing secret has NO fallback in any environment — fail closed.
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};

export const isProd = prod;
