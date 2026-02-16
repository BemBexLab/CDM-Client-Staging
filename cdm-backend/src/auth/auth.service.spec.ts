import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { DealerService } from '../dealer/dealer.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let authService: AuthService;
  let dealerService: Partial<Record<keyof DealerService, jest.Mock>>;
  let jwtService: Partial<Record<keyof JwtService, jest.Mock>>;

  beforeEach(async () => {
    dealerService = {
      createDealer: jest.fn(),
      findByEmail: jest.fn(),
    };
    jwtService = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DealerService, useValue: dealerService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('should register a dealer and return token', async () => {
    dealerService.createDealer!.mockResolvedValue({
      id: 'test-id',
      email: 'dealer@example.com',
    });
    jwtService.sign!.mockReturnValue('mocked-token');

    const result = await authService.register('Test', 'dealer@example.com', 'password');
    expect(result.access_token).toBe('mocked-token');
  });

  it('should login with correct credentials', async () => {
    const hashedPassword = await bcrypt.hash('password', 10);

    dealerService.findByEmail!.mockResolvedValue({
      id: 'test-id',
      email: 'dealer@example.com',
      password: hashedPassword,
    });
    jwtService.sign!.mockReturnValue('mocked-token');

    const result = await authService.login('dealer@example.com', 'password');
    expect(result.access_token).toBe('mocked-token');
  });
});
