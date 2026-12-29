import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET;

if (isProduction && !jwtSecret) {
  throw new Error('JWT_SECRET is required when NODE_ENV is production');
}

export const config = {
  port: Number(process.env.PORT || 4000),
  isProduction,
  jwtSecret: jwtSecret || 'development-secret-do-not-use-in-production',
  cookieName: 'skillswap_session',
  sessionDays: 7,
};
