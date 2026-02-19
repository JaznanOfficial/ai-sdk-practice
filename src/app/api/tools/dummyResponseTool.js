import { tool } from 'ai';
import { z } from 'zod';

export const dummyResponseTool = tool({
  description: 'Fetches user data from the API. Can retrieve all users or a specific user by ID. Provide userId to get a single user, omit it to get all users.',
  inputSchema: z.object({
    userId: z
      .number()
      .optional()
      .describe('Optional user ID to fetch a specific user. If not provided, returns all users.'),
    limit: z
      .number()
      .optional()
      .describe('Optional limit for the number of users to return (only used when userId is not provided)'),
  }),
  execute: async ({ userId, limit }) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

      // If userId is provided, fetch single user
      if (userId) {
        const response = await fetch(`${apiUrl}/api/users/${userId}`);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? `User with ID ${userId} not found`
              : `API responded with status ${response.status}`
          );
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to fetch user');
        }

        const user = data.data;

        return {
          success: true,
          userCount: 1,
          users: [
            {
              id: user.id,
              name: user.name,
              email: user.email,
              phone: user.phone,
              website: user.website,
              company: user.company?.name,
            },
          ],
        };
      }

      // Otherwise fetch all users
      const response = await fetch(`${apiUrl}/api/dummy-response`);

      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch dummy response');
      }

      let users = data.data;

      // Apply limit if provided
      if (limit && limit > 0) {
        users = users.slice(0, limit);
      }

      return {
        success: true,
        userCount: users.length,
        users: users.map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          website: user.website,
          company: user.company?.name,
        })),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
});
