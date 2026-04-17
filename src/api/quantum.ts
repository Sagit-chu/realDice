import Taro from '@tarojs/taro';

// Buffer to store pre-fetched random numbers (1-6)
let diceBuffer: number[] = [];

/**
 * Filter and map 0-255 uint8 numbers to 1-6 dice values, discarding numbers >= 252
 * to avoid modulo bias.
 */
export function processQuantumNumbersToDice(numbers: number[]): number[] {
  return numbers
    .filter(num => num < 252)
    .map(num => (num % 6) + 1);
}

/**
 * Fetch a single true random dice roll (1-6).
 * Uses an internal buffer to minimize API calls.
 */
export async function fetchQuantumRoll(): Promise<number> {
  // If we have numbers in the buffer, return the first one
  if (diceBuffer.length > 0) {
    return diceBuffer.shift()!;
  }

  // Otherwise, fetch a new batch from the API
  const apiKey = process.env.TARO_APP_AQN_API_KEY;
  if (!apiKey) {
    throw new Error("API Key not configured");
  }

  // Fetch 100 numbers at once to build a healthy buffer
  const res = await Taro.request({
    url: 'https://api.quantumnumbers.anu.edu.au?length=100&type=uint8',
    header: {
      'x-api-key': apiKey
    }
  });

  if (res.statusCode !== 200) {
    throw new Error(`API returned ${res.statusCode}`);
  }

  const data: any = res.data;
  
  if (!data.success || !Array.isArray(data.data)) {
    throw new Error("Invalid response format from API");
  }

  // Process and store the valid numbers in the buffer
  const validDice = processQuantumNumbersToDice(data.data);
  diceBuffer = [...diceBuffer, ...validDice];

  // If even after fetching we still have no valid numbers (extremely unlikely for 100 items),
  // try again.
  if (diceBuffer.length === 0) {
    return fetchQuantumRoll();
  }

  return diceBuffer.shift()!;
}

// Keeping this for backward compatibility or if needed by tests, 
// though the new processQuantumNumbersToDice is more idiomatic.
export function processQuantumNumbers(numbers: number[]): number | null {
  const result = processQuantumNumbersToDice(numbers);
  return result.length > 0 ? result[0] : null;
}
