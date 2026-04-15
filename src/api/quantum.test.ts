import { describe, it, expect } from 'vitest';
import { processQuantumNumbers } from './quantum';

describe('quantum module', () => {
  it('processQuantumNumbers should reject numbers >= 252 and map correctly', () => {
    // 0 % 6 = 0 -> 1
    // 251 % 6 = 5 -> 6
    expect(processQuantumNumbers([252, 253, 254, 255])).toBeNull();
    expect(processQuantumNumbers([255, 0])).toBe(1);
    expect(processQuantumNumbers([252, 251])).toBe(6);
    expect(processQuantumNumbers([5])).toBe(6); // 5 % 6 + 1
  });
});
