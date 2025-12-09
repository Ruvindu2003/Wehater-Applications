const { auth } = require('express-oauth2-jwt-bearer');

if (!process.env.AUTH0_AUDIENCE || !process.env.AUTH0_ISSUER_BASE_URL) {
    throw new Error('[Auth0] Missing AUTH0_AUDIENCE or AUTH0_ISSUER_BASE_URL environment variables.');
}

const checkJwt = auth({
    audience: process.env.AUTH0_AUDIENCE,
    issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
    tokenSigningAlg: 'RS256',
});

module.exports = checkJwt;
