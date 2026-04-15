# True Random Quantum Dice Roller Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React web application that uses the ANU Quantum Numbers API to roll a true random 6-sided die.

**Architecture:** A simple React frontend (Vite) that directly fetches data from the AQN API, filtering responses to avoid modulo bias, and displays the result with simple CSS animations.

**Tech Stack:** React, Vite, TypeScript, Vanilla CSS.

---

### Task 1: Project Setup and Scaffolding

**Files:**
- Create: `package.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/App.css`, `src/vite-env.d.ts`, `.env.local`, `.gitignore`

- [ ] **Step 1: Initialize Vite Project**
Run: `npm create vite@latest . -- --template react-ts -y`
Expected: Project files generated in the current directory.

- [ ] **Step 2: Install dependencies**
Run: `npm install`
Expected: `node_modules` created.

- [ ] **Step 3: Setup Environment Variables**
Create `.env.local` file:
```env
VITE_AQN_API_KEY=odBm7W3dO979EXS8ZnaOk5aFdbRINyXP4tgEmiUJ
```

- [ ] **Step 4: Clean up default template files**
Modify `src/App.tsx` to a bare minimum:
```tsx
import './App.css'

function App() {
  return (
    <div className="app">
      <h1>Quantum Dice</h1>
    </div>
  )
}

export default App
```
Modify `src/App.css`:
```css
#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}
```
Modify `src/index.css` (or delete and remove import from `main.tsx`, but let's just clear it):
```css
body {
  margin: 0;
  display: flex;
  place-items: center;
  min-width: 320px;
  min-height: 100vh;
  background-color: #242424;
  color: rgba(255, 255, 255, 0.87);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}
```

- [ ] **Step 5: Run dev server to verify**
Run: `npm run dev -- --host` (run in background, or just check briefly)
Expected: Vite server starts.

- [ ] **Step 6: Commit**
```bash
git add .
git commit -m "chore: initial project scaffolding with Vite and React"
```

### Task 2: Implement API Fetching Logic (Rejection Sampling)

**Files:**
- Create: `src/api/quantum.ts`
- Create: `src/api/quantum.test.ts` (We'll use Vitest)

- [ ] **Step 1: Install Vitest for testing**
Run: `npm install -D vitest`
Modify `package.json` scripts: add `"test": "vitest run"`

- [ ] **Step 2: Write tests for the quantum fetcher**
Create `src/api/quantum.test.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest';
import { fetchQuantumRoll, processQuantumNumbers } from './quantum';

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
```

- [ ] **Step 3: Run test to verify it fails**
Run: `npm run test`
Expected: FAIL (Cannot find module './quantum')

- [ ] **Step 4: Implement quantum fetcher**
Create `src/api/quantum.ts`:
```typescript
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
```

- [ ] **Step 5: Run test to verify it passes**
Run: `npm run test`
Expected: PASS

- [ ] **Step 6: Commit**
```bash
git add src/api/ package.json package-lock.json
git commit -m "feat: implement quantum api fetcher with rejection sampling"
```

### Task 3: Build the Dice Component

**Files:**
- Create: `src/components/Dice.tsx`
- Create: `src/components/Dice.css`

- [ ] **Step 1: Write Dice CSS**
Create `src/components/Dice.css`:
```css
.dice-container {
  width: 100px;
  height: 100px;
  background-color: white;
  border-radius: 10px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  padding: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  box-sizing: border-box;
}

.dice-container.rolling {
  animation: shake 0.5s infinite;
}

@keyframes shake {
  0% { transform: translate(1px, 1px) rotate(0deg); }
  10% { transform: translate(-1px, -2px) rotate(-1deg); }
  20% { transform: translate(-3px, 0px) rotate(1deg); }
  30% { transform: translate(3px, 2px) rotate(0deg); }
  40% { transform: translate(1px, -1px) rotate(1deg); }
  50% { transform: translate(-1px, 2px) rotate(-1deg); }
  60% { transform: translate(-3px, 1px) rotate(0deg); }
  70% { transform: translate(3px, 1px) rotate(-1deg); }
  80% { transform: translate(-1px, -1px) rotate(1deg); }
  90% { transform: translate(1px, 2px) rotate(0deg); }
  100% { transform: translate(1px, -2px) rotate(-1deg); }
}

.dot {
  background-color: #333;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  justify-self: center;
  align-self: center;
}

/* Positioning rules based on value */
.dice-1 .dot:nth-child(1) { grid-column: 2; grid-row: 2; }

.dice-2 .dot:nth-child(1) { grid-column: 1; grid-row: 1; }
.dice-2 .dot:nth-child(2) { grid-column: 3; grid-row: 3; }

.dice-3 .dot:nth-child(1) { grid-column: 1; grid-row: 1; }
.dice-3 .dot:nth-child(2) { grid-column: 2; grid-row: 2; }
.dice-3 .dot:nth-child(3) { grid-column: 3; grid-row: 3; }

.dice-4 .dot:nth-child(1) { grid-column: 1; grid-row: 1; }
.dice-4 .dot:nth-child(2) { grid-column: 3; grid-row: 1; }
.dice-4 .dot:nth-child(3) { grid-column: 1; grid-row: 3; }
.dice-4 .dot:nth-child(4) { grid-column: 3; grid-row: 3; }

.dice-5 .dot:nth-child(1) { grid-column: 1; grid-row: 1; }
.dice-5 .dot:nth-child(2) { grid-column: 3; grid-row: 1; }
.dice-5 .dot:nth-child(3) { grid-column: 2; grid-row: 2; }
.dice-5 .dot:nth-child(4) { grid-column: 1; grid-row: 3; }
.dice-5 .dot:nth-child(5) { grid-column: 3; grid-row: 3; }

.dice-6 .dot:nth-child(1) { grid-column: 1; grid-row: 1; }
.dice-6 .dot:nth-child(2) { grid-column: 1; grid-row: 2; }
.dice-6 .dot:nth-child(3) { grid-column: 1; grid-row: 3; }
.dice-6 .dot:nth-child(4) { grid-column: 3; grid-row: 1; }
.dice-6 .dot:nth-child(5) { grid-column: 3; grid-row: 2; }
.dice-6 .dot:nth-child(6) { grid-column: 3; grid-row: 3; }
```

- [ ] **Step 2: Write Dice Component**
Create `src/components/Dice.tsx`:
```tsx
import React from 'react';
import './Dice.css';

interface DiceProps {
  value: number;
  isRolling: boolean;
}

export function Dice({ value, isRolling }: DiceProps) {
  // Ensure value is between 1 and 6, default to 1 if not
  const displayValue = Math.max(1, Math.min(6, value || 1));
  const dots = Array.from({ length: displayValue });

  return (
    <div className={`dice-container dice-${displayValue} ${isRolling ? 'rolling' : ''}`}>
      {dots.map((_, i) => (
        <div key={i} className="dot"></div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Commit**
```bash
git add src/components/
git commit -m "feat: add Dice UI component with CSS animations"
```

### Task 4: Integrate App State and UI

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.css`

- [ ] **Step 1: Update App.css**
Add button and error styles to `src/App.css`:
```css
button {
  background-color: #646cff;
  color: white;
  border: none;
  padding: 10px 20px;
  font-size: 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

button:hover:not(:disabled) {
  background-color: #535bf2;
}

button:disabled {
  background-color: #555;
  color: #888;
  cursor: not-allowed;
}

.error-message {
  color: #ff4a4a;
  background-color: rgba(255, 74, 74, 0.1);
  padding: 10px;
  border-radius: 5px;
  border: 1px solid #ff4a4a;
  max-width: 300px;
}
```

- [ ] **Step 2: Implement App State**
Modify `src/App.tsx`:
```tsx
import { useState } from 'react';
import { Dice } from './components/Dice';
import { fetchQuantumRoll } from './api/quantum';
import './App.css';

function App() {
  const [roll, setRoll] = useState<number>(1);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoll = async () => {
    setIsRolling(true);
    setError(null);
    try {
      const result = await fetchQuantumRoll();
      setRoll(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Quantum connection failed. Please try again.");
    } finally {
      setIsRolling(false);
    }
  };

  return (
    <div className="app">
      <h1>Quantum Dice</h1>
      <p>True random numbers generated by measuring the quantum fluctuations of the vacuum.</p>
      
      <Dice value={roll} isRolling={isRolling} />
      
      {error && <div className="error-message">{error}</div>}
      
      <button onClick={handleRoll} disabled={isRolling}>
        {isRolling ? 'Measuring Vacuum...' : 'Roll Quantum Dice'}
      </button>
    </div>
  );
}

export default App;
```

- [ ] **Step 3: Run the app and verify**
Run: `npm run build` to ensure no TS/build errors.
Expected: Build passes.

- [ ] **Step 4: Commit**
```bash
git add src/App.tsx src/App.css
git commit -m "feat: integrate state and complete application logic"
```
