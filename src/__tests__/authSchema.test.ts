import { loginSchema, registerSchema } from '../features/auth/authSchema';

describe('authSchema validation', () => {
  describe('loginSchema', () => {
    it('accepts valid username and password', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('rejects short username and short password with clear messages', () => {
      const result = loginSchema.safeParse({
        username: 'a',
        password: '123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const messages = result.error.issues.map(issue => issue.message);
        expect(messages).toContain('Username must be at least 2 characters');
        expect(messages).toContain('Password must be at least 6 characters');
      }
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Alex',
      lastName: 'Reader',
      username: 'alex_reader',
      email: 'alex@example.com',
      password: 'secret123',
      confirmPassword: 'secret123',
    };

    it('accepts a complete valid registration payload', () => {
      const result = registerSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email and mismatched confirmPassword', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        email: 'not-an-email',
        confirmPassword: 'differentPassword',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const fieldErrors = result.error.flatten().fieldErrors;
        expect(fieldErrors.email).toContain(
          'Please enter a valid email address',
        );
        expect(fieldErrors.confirmPassword).toContain('Passwords do not match');
      }
    });

    it('rejects usernames with spaces or special characters', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        username: 'alex reader!',
      });
      expect(result.success).toBe(false);
    });
  });
});
