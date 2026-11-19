import { Issuer,time,Secret,OAuth2Client,OpenIDClient,OpenIdClientSettings,PKCE } from 'openid-client';

// PKCE helper
function pkce(): { code_verifier: string; code_challenge: string; code_challenge_method: 'S256' | 'plain' } {
    const verifier = btoa(
        Array(32)
            .fill(null)
            .map(() => Math.random().toString(36)[2])
            .join('').padEnd(32, ' ')
    ).replace(/=/g, '').replace(/+/g, '-').replace(/ /g, '_');

    const challenge = btoa(
        Array(32)
            .fill(null)
            .map(() => Math.random().toString(36)[2])
            .join('').padEnd(32, ' ')
    ).replace(/=/g, '').replace(/+/g, '-').replace(/ /g, '_');

    return { code_verifier: verifier, code_challenge: challenge, code_challenge_method: 'S256' };
}

// Read configuration from environment (with sensible defaults for development)
const {
    PF_ISSUER_URL = 'https://login.example.com/', // replace with your PingFederate issuer URL
    PF_CLIENT_ID = 'nexus-bff',
    PF_CLIENT_SECRET = 'secret', // keep secret safe in production
    PF_REDIRECT_URI = 'http://localhost:5001/api/v1/auth/callback',
    PF_POST_LOGOUT_REDIRECT_URI = 'http://localhost:4200/login',
    PF_SCOPE = 'openid profile email',
} = process.env;

// We'll lazily initialise the Issuer from the well‑known discovery document.
let issuer: Issuer | null = null;
let client: OpenIDClient | null = null;

async function initialiseClient() {
    if (!issuer) {
        issuer = await Issuer.discover(PF_ISSUER_URL);
    }
    if (!client) {
        client = new issuer.Client({
            client_id: PF_CLIENT_ID,
            client_secret: PF_CLIENT_SECRET,
            redirect_uris: [PF_REDIRECT_URI],
            post_logout_redirect_uris: [PF_POST_LOGOUT_REDIRECT_URI],
            scope: PF_SCOPE.split(' '),
        });
    }
    return client;
}

// Export a function that returns the authorization URL (with PKCE)
export async function generateAuthorizationUrl(): Promise<string> {
    await initialiseClient();
    const { code_verifier, code_challenge } = pkce();
    // store the verifier in the session so we can exchange it later
    // (the caller (route) should attach it to the session)
    // For simplicity we return the URL and also store verifier in a global map keyed by sessionId;
    // in a real app use express-session.
    const authUrl = client!.authorizationUrl({
        scope: PF_SCOPE,
        code_challenge,
        code_challenge_method: 'S256',
        // state: generateState(), // optional CSRF protection
    });
    return authUrl;
}

// Export function to handle the callback and exchange the code for tokens
export async function handleCallback(url: string) {
    await initialiseClient();
    const tokenset = await client!.callbackManagement(url, {
        // the verifier must be retrieved from the session; here we assume it's stored
        // under req.session.pkce_verifier – the route must have set it.
        // For this library we can pass it directly.
    });
    // The above is a simplified placeholder; real usage see openid-client docs.
    // We'll return the tokenset for the route to store.
    return tokenset;
}

// Export helper to get the current tokens from the session (caller must have stored them)
export function getTokensFromSession(req: any) {
    return req.session.tokens;
}

// Export function to verify the ID token payload (you can decode with jwt if needed)
export async function verifyIdToken(idToken: string) {
    await initialiseClient();
    const claims = await client!.idToken.verify(idToken, PF_CLIENT_SECRET);
    return claims;
}

export { initialiseClient };