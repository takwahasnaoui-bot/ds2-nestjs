import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role, User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    usersService = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    } as unknown as jest.Mocked<UsersService>;

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    } as unknown as jest.Mocked<JwtService>;

    authService = new AuthService(usersService, jwtService);
  });

  it('registers a new user as TECH by default', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockImplementation(async (data) => ({
      id: 1,
      email: data.email!,
      password: data.password!,
      username: data.username!,
      role: data.role!,
      interventions: [],
    }));

    const result = await authService.register({
      email: 'tech@repair.com',
      password: 'password123',
      username: 'tech1',
    });

    expect(result.role).toBe(Role.TECH);
    expect((result as unknown as User).password).toBeUndefined();
  });

  it('registers an ADMIN when Role.ADMIN is passed by the admin endpoint', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    usersService.create.mockImplementation(async (data) => ({
      id: 2,
      email: data.email!,
      password: data.password!,
      username: data.username!,
      role: data.role!,
      interventions: [],
    }));

    const result = await authService.register(
      {
        email: 'admin2@repair.com',
        password: 'password123',
        username: 'admin2',
      },
      Role.ADMIN,
    );

    expect(result.role).toBe(Role.ADMIN);
  });

  it('throws ConflictException when email already exists', async () => {
    usersService.findByEmail.mockResolvedValue({ id: 1 } as User);

    await expect(
      authService.register({
        email: 'dup@repair.com',
        password: 'password123',
        username: 'dup',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('validates user credentials with bcrypt and returns access_token on login', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    usersService.findByEmail.mockResolvedValue({
      id: 1,
      email: 'tech@repair.com',
      password: hashedPassword,
      username: 'tech1',
      role: Role.TECH,
      interventions: [],
    });

    const validated = await authService.validateUser('tech@repair.com', 'password123');
    expect(validated).toEqual({
      id: 1,
      email: 'tech@repair.com',
      username: 'tech1',
      role: Role.TECH,
    });

    const loginResult = authService.login(validated!);
    expect(loginResult).toEqual({
      access_token: 'mock-jwt-token',
      user: validated,
    });
  });
});
