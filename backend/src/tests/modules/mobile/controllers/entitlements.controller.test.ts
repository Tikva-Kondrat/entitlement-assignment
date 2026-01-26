import { Request, Response } from 'express';
import { BadRequestError, NotFoundError } from '../../../../shared';

// Mock the service module before importing the controller
const mockGetEffectiveEntitlements = jest.fn();
jest.mock('../../../../modules/mobile/services/entitlement.service', () => {
  return {
    MobileEntitlementService: jest.fn().mockImplementation(() => {
      return {
        getEffectiveEntitlements: mockGetEffectiveEntitlements,
      };
    }),
  };
});

// Import controller after mocking
import { getUserEntitlements } from '../../../../modules/mobile/controllers/entitlements.controller';

describe('getUserEntitlements', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;

  beforeEach(() => {
    mockJson = jest.fn();

    mockRequest = {
      params: {},
    };

    mockResponse = {
      json: mockJson,
    };

    jest.clearAllMocks();
  });

  it('should return effective entitlements for valid userId', async () => {
    const userId = 'user-123';
    const mockEntitlements = {
      userId,
      tier: 'premium' as const,
      features: ['premium_access', 'offline_mode'],
      startAt: '2024-01-01T00:00:00.000Z',
      endAt: '2024-12-31T23:59:59.000Z',
      computedAt: '2024-01-15T12:00:00.000Z',
    };

    mockRequest.params = { userId };
    mockGetEffectiveEntitlements.mockResolvedValue(mockEntitlements);

    await getUserEntitlements(mockRequest as Request, mockResponse as Response);

    expect(mockGetEffectiveEntitlements).toHaveBeenCalledWith(userId);
    expect(mockJson).toHaveBeenCalledWith(mockEntitlements);
  });

  it('should throw BadRequestError for empty userId', async () => {
    mockRequest.params = { userId: '' };

    await expect(
      getUserEntitlements(mockRequest as Request, mockResponse as Response)
    ).rejects.toThrow(BadRequestError);
  });

  it('should throw BadRequestError for whitespace-only userId', async () => {
    mockRequest.params = { userId: '   ' };

    await expect(
      getUserEntitlements(mockRequest as Request, mockResponse as Response)
    ).rejects.toThrow(BadRequestError);
  });

  it('should throw BadRequestError for missing userId', async () => {
    mockRequest.params = {};

    await expect(
      getUserEntitlements(mockRequest as Request, mockResponse as Response)
    ).rejects.toThrow(BadRequestError);
  });

  it('should throw BadRequestError for null userId', async () => {
    mockRequest.params = { userId: null as any };

    await expect(
      getUserEntitlements(mockRequest as Request, mockResponse as Response)
    ).rejects.toThrow(BadRequestError);
  });

  it('should trim userId before processing', async () => {
    const userId = '  user-123  ';
    const mockEntitlements = {
      userId: 'user-123',
      tier: 'free' as const,
      features: [],
      startAt: null,
      endAt: null,
      computedAt: '2024-01-15T12:00:00.000Z',
    };

    mockRequest.params = { userId };
    mockGetEffectiveEntitlements.mockResolvedValue(mockEntitlements);

    await getUserEntitlements(mockRequest as Request, mockResponse as Response);

    expect(mockGetEffectiveEntitlements).toHaveBeenCalledWith('user-123');
    expect(mockJson).toHaveBeenCalledWith(mockEntitlements);
  });

  it('should propagate NotFoundError from service', async () => {
    const userId = 'non-existent-user';
    mockRequest.params = { userId };
    mockGetEffectiveEntitlements.mockRejectedValue(new NotFoundError('User not found'));

    await expect(
      getUserEntitlements(mockRequest as Request, mockResponse as Response)
    ).rejects.toThrow(NotFoundError);
  });
});
