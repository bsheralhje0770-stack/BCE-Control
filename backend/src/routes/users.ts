import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';

export function registerUserRoutes(app: App) {
  const requireAuth = app.requireAuth();

  // Get current user profile
  app.fastify.get('/api/users/me', {
    schema: {
      description: 'Get current authenticated user profile',
      tags: ['users'],
      response: {
        200: {
          type: 'object',
          properties: {
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', description: 'User ID' },
                email: { type: 'string', format: 'email', description: 'User email' },
                name: { type: 'string', description: 'User full name' },
                image: { type: 'string', description: 'User profile image URL' },
                emailVerified: { type: 'boolean', description: 'Email verification status' },
                createdAt: { type: 'string', format: 'date-time', description: 'Account creation date' },
              },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<{ user: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    app.logger.info({ userId: session.user.id }, 'Fetching user profile');

    return {
      user: session.user,
    };
  });

  // List all user sessions
  app.fastify.get('/api/users/sessions', {
    schema: {
      description: 'List all active sessions for the current user',
      tags: ['users'],
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Session ID' },
              userId: { type: 'string', description: 'User ID' },
              token: { type: 'string', description: 'Session token' },
              expiresAt: { type: 'string', format: 'date-time', description: 'Session expiration' },
              createdAt: { type: 'string', format: 'date-time', description: 'Session creation date' },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> => {
    const authSession = await requireAuth(request, reply);
    if (!authSession) return;

    app.logger.info({ userId: authSession.user.id }, 'Listing user sessions');

    const sessions = await app.db.query.session.findMany({
      where: (sessionTable, { eq }) => eq(sessionTable.userId, authSession.user.id),
    });

    reply.send(sessions);
  });

  // Get linked accounts (OAuth connections)
  app.fastify.get('/api/users/accounts', {
    schema: {
      description: 'Get all linked OAuth accounts for the current user',
      tags: ['users'],
      response: {
        200: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Account ID' },
              userId: { type: 'string', description: 'User ID' },
              provider: { type: 'string', enum: ['google', 'github', 'apple'], description: 'OAuth provider' },
              providerAccountId: { type: 'string', description: 'Provider account identifier' },
              accessToken: { type: 'string', description: 'OAuth access token' },
              createdAt: { type: 'string', format: 'date-time', description: 'Account link date' },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> => {
    const authSession = await requireAuth(request, reply);
    if (!authSession) return;

    app.logger.info({ userId: authSession.user.id }, 'Listing user OAuth accounts');

    const accounts = await app.db.query.account.findMany({
      where: (accountTable, { eq }) => eq(accountTable.userId, authSession.user.id),
    });

    reply.send(accounts);
  });

}
