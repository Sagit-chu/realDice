# True Random Quantum Dice Roller - Design Specification

## Overview
A web-based dice rolling application that uses the ANU Quantum Numbers API to generate true random numbers for a standard 6-sided die. 

## Architecture & Technology Stack
*   **Frontend Framework:** React + Vite (TypeScript).
*   **Styling:** Vanilla CSS for modern aesthetics and CSS animations.
*   **API Integration:** Direct client-side `fetch` to `https://api.quantumnumbers.anu.edu.au`.
*   **Authentication:** API Key (`odBm7W3dO979EXS8ZnaOk5aFdbRINyXP4tgEmiUJ`) passed via the `x-api-key` header.
*   **State Management:** React `useState` and `useEffect` hooks.

## Core Logic: Perfect Fairness (Rejection Sampling)
To eliminate modulo bias when converting an 8-bit integer (0-255) to a 6-sided die roll (1-6):
1.  **Request:** Fetch an array of `uint8` numbers (e.g., length=5) from the API.
2.  **Filter (Rejection):** Iterate through the array. Discard any number `>= 252`.
3.  **Map:** Take the first valid number `n` and calculate `(n % 6) + 1`.
4.  **Fallback:** If all numbers in the small batch are rejected (extremely rare), recursively fetch another batch.

## Component Structure
*   **`App`**: Main container. Manages state: `currentRoll` (1-6), `isRolling` (boolean), `error` (string | null).
*   **`Dice`**: Visual representation of the die. Displays dots based on `currentRoll`. Applies CSS shaking/rolling animations when `isRolling` is true.
*   **`Controls`**: Contains the main "Roll Quantum Dice" button. Disabled while `isRolling`.
*   **`ErrorMessage`**: Displays network or API errors to the user gracefully.

## Error Handling & UX
*   **Loading State:** The dice will animate continuously while waiting for the HTTP response.
*   **Error State:** If the API fails (network issue, rate limit, etc.), the user receives a clear error message (e.g., "Quantum connection failed").
*   **Security Note:** For this prototype, the API key is used directly in the frontend environment variables (`VITE_AQN_API_KEY`).
