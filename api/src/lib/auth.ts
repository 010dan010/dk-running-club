import type { HttpRequest } from '@azure/functions';
import type { AuthPrincipal } from '../types';

interface SwaClaim {
  typ: string;
  val: string;
}

interface SwaClientPrincipal {
  identityProvider?: string;
  userId?: string;
  userDetails?: string;
  userRoles?: string[];
  claims?: SwaClaim[];
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getBootstrapAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS;
  const fallback = isLocalDev() ? 'admin@dkrun.club' : '';
  const source = raw !== undefined && raw.trim().length > 0 ? raw : fallback;
  return new Set(
    source
      .split(',')
      .map((s) => normalizeEmail(s))
      .filter(Boolean)
  );
}

export function isLocalDev(): boolean {
  return (
    !process.env.WEBSITE_SITE_NAME &&
    process.env.AZURE_FUNCTIONS_ENVIRONMENT !== 'Production' &&
    process.env.NODE_ENV !== 'production'
  );
}

function getClaim(claims: SwaClaim[] | undefined, types: string[]): string | undefined {
  if (!claims) return undefined;
  for (const t of types) {
    const found = claims.find((c) => c.typ.toLowerCase() === t.toLowerCase());
    if (found?.val) return found.val;
  }
  return undefined;
}

export function getAuthPrincipal(request: HttpRequest): AuthPrincipal | null {
  const adminEmails = getBootstrapAdminEmails();
  const swaHeader = request.headers.get('x-ms-client-principal');

  if (swaHeader) {
    try {
      const decoded = Buffer.from(swaHeader, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded) as SwaClientPrincipal;

      const emailCandidate =
        getClaim(parsed.claims, [
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
          'emails',
          'email',
          'preferred_username',
          'upn',
        ]) || parsed.userDetails;

      if (!emailCandidate) return null;
      const email = normalizeEmail(emailCandidate);

      const displayName =
        getClaim(parsed.claims, [
          'name',
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
        ]) || parsed.userDetails;

      return {
        userId: parsed.userId || email,
        email,
        displayName,
        identityProvider: parsed.identityProvider || 'aad',
        isBootstrapAdmin: adminEmails.has(email),
      };
    } catch {
      return null;
    }
  }

  // Local development fallback (strictly disabled in Azure / production)
  if (isLocalDev()) {
    const devEmail = request.headers.get('x-dev-user-email');
    if (devEmail && devEmail.trim()) {
      const email = normalizeEmail(devEmail);
      return {
        userId: `dev-${email}`,
        email,
        displayName: request.headers.get('x-dev-user-name') || email,
        identityProvider: 'dev-microsoft',
        isBootstrapAdmin: adminEmails.has(email),
      };
    }
  }

  return null;
}
