export function processQuantumNumbers(numbers: number[]): number | null {
  for (const num of numbers) {
    if (num < 252) {
      return (num % 6) + 1;
    }
  }
  return null;
}

export async function fetchQuantumRoll(): Promise<number> {
  const apiKey = import.meta.env.VITE_AQN_API_KEY;
  if (!apiKey) {
    throw new Error("API Key not configured");
  }

  const response = await fetch('https://api.quantumnumbers.anu.edu.au?length=5&type=uint8', {
    headers: {
      'x-api-key': apiKey
    }
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.success || !Array.isArray(data.data)) {
    throw new Error("Invalid response format from API");
  }

  const result = processQuantumNumbers(data.data);
  if (result !== null) {
    return result;
  }
  
  // Extremely rare: all numbers >= 252. Recursively try again.
  return fetchQuantumRoll();
}
