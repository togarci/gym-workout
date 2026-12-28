export default defineEventHandler((event) => {
  const origin = getRequestURL(event).origin;

  setHeader(event, 'Content-Type', 'application/linkset+json; charset=utf-8');
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600');
  setHeader(event, 'X-Content-Type-Options', 'nosniff');

  return {
    linkset: [
      {
        anchor: `${origin}/api/health`,
        'service-desc': [
          {
            href: `${origin}/_openapi.json`,
            type: 'application/openapi+json',
          },
        ],
        'service-doc': [
          {
            href: `${origin}/.well-known/agent-skills/gym-workout-api/SKILL.md`,
            type: 'text/markdown',
          },
        ],
      },
      {
        anchor: `${origin}/api/auth/login`,
        'service-desc': [
          {
            href: `${origin}/_openapi.json`,
            type: 'application/openapi+json',
          },
        ],
      },
      {
        anchor: `${origin}/api/user/register`,
        'service-desc': [
          {
            href: `${origin}/_openapi.json`,
            type: 'application/openapi+json',
          },
        ],
      },
    ],
  };
});
