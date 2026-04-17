import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processQuantumNumbers, processQuantumNumbersToDice, fetchQuantumRoll } from './quantum';
import Taro from '@tarojs/taro';

vi.mock('@tarojs/taro', () => ({
  default: {
    request: vi.fn(),
  },
}));

describe('quantum module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('processQuantumNumbers should reject numbers >= 252 and return the first valid result', () => {
    // 0 % 6 = 0 -> 1
    // 251 % 6 = 5 -> 6
    expect(processQuantumNumbers([252, 253, 254, 255])).toBeNull();
    expect(processQuantumNumbers([255, 0])).toBe(1);
    expect(processQuantumNumbers([252, 251])).toBe(6);
    expect(processQuantumNumbers([5])).toBe(6); // 5 % 6 + 1
  });

  it('processQuantumNumbersToDice should return all valid dice in a batch', () => {
    const input = [252, 0, 251, 255, 5];
    // 252 -> rejected
    // 0   -> 1
    // 251 -> 6
    // 255 -> rejected
    // 5   -> 6
    const expected = [1, 6, 6];
    expect(processQuantumNumbersToDice(input)).toEqual(expected);
  });

  it('fetchQuantumRoll should use Taro.request and return a dice roll', async () => {
    vi.stubEnv('TARO_APP_AQN_API_KEY', 'test-api-key');
    const mockData = {
      success: true,
      data: [0] // 0 % 6 + 1 = 1
    };
    
    (Taro.request as any).mockResolvedValue({
      statusCode: 200,
      data: mockData
    });

    const result = await fetchQuantumRoll();
    expect(result).toBe(1);
    expect(Taro.request).toHaveBeenCalledWith(expect.objectContaining({
      url: expect.stringContaining('api.quantumnumbers.anu.edu.au'),
      header: expect.objectContaining({
        'x-api-key': 'test-api-key'
      })
    }));
    vi.unstubAllEnvs();
  });

  it('fetchQuantumRoll should throw error if API key is missing', async () => {
    vi.stubEnv('TARO_APP_AQN_API_KEY', '');
    await expect(fetchQuantumRoll()).rejects.toThrow("API Key not configured");
    vi.unstubAllEnvs();
  });

  it('fetchQuantumRoll should throw error if API returns non-200 status', async () => {
    vi.stubEnv('TARO_APP_AQN_API_KEY', 'test-key');
    (Taro.request as any).mockResolvedValue({
      statusCode: 500
    });
    await expect(fetchQuantumRoll()).rejects.toThrow("API returned 500");
    vi.unstubAllEnvs();
  });

  it('fetchQuantumRoll should throw error if API returns invalid data', async () => {
    vi.stubEnv('TARO_APP_AQN_API_KEY', 'test-key');
    (Taro.request as any).mockResolvedValue({
      statusCode: 200,
      data: { success: false }
    });
    await expect(fetchQuantumRoll()).rejects.toThrow("Invalid response format from API");
    vi.unstubAllEnvs();
  });
});
