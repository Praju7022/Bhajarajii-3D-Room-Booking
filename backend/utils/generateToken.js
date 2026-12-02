import jwt from 'jsonwebtoken';

export const generateToken = (res, userId, role = 'user') => {
  const secret = process.env.JWT_SECRET || 'super_secret_krung_travel_jwt_key_2026_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  const token = jwt.sign({ id: userId, role }, secret, {
    expiresIn,
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const secureCookie = process.env.COOKIE_SECURE === 'true' || isProduction;
  const sameSiteSetting = process.env.COOKIE_SAME_SITE || 'lax';

  res.cookie('token', token, {
    httpOnly: true,
    secure: secureCookie,
    sameSite: sameSiteSetting,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });

  return token;
};

export const clearToken = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const secureCookie = process.env.COOKIE_SECURE === 'true' || isProduction;
  const sameSiteSetting = process.env.COOKIE_SAME_SITE || 'lax';

  res.cookie('token', '', {
    httpOnly: true,
    secure: secureCookie,
    sameSite: sameSiteSetting,
    expires: new Date(0),
    path: '/',
  });
};
