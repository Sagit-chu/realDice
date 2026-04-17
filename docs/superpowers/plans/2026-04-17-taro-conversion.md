# Quantum Dice Taro Conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the React/Vite project to Taro to support Web and WeChat Mini Program.

**Architecture:** Use Taro's cross-platform component library and API bridge. Abstract `fetch` to `Taro.request`.

**Tech Stack:** React, Taro, TypeScript, CSS.

---

### Task 1: Update Dependencies and Project Config

**Files:**
- Modify: `package.json`
- Create: `project.config.json`
- Create: `babel.config.js`

- [ ] **Step 1: Update package.json scripts and dependencies**

```json
{
  "scripts": {
    "dev:weapp": "taro build --type weapp --watch",
    "dev:h5": "taro build --type h5 --watch",
    "build:weapp": "taro build --type weapp",
    "build:h5": "taro build --type h5"
  },
  "dependencies": {
    "@tarojs/components": "^4.0.0",
    "@tarojs/helper": "^4.0.0",
    "@tarojs/plugin-framework-react": "^4.0.0",
    "@tarojs/plugin-platform-h5": "^4.0.0",
    "@tarojs/plugin-platform-weapp": "^4.0.0",
    "@tarojs/runtime": "^4.0.0",
    "@tarojs/shared": "^4.0.0",
    "@tarojs/taro": "^4.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "@tarojs/cli": "^4.0.0",
    "@types/react": "^18.0.0",
    "@types/webpack": "^5.0.0",
    "babel-preset-taro": "^4.0.0"
  }
}
```

- [ ] **Step 2: Create project.config.json**

```json
{
  "miniprogramRoot": "./dist",
  "projectname": "quantum-dice",
  "description": "Quantum Dice Mini Program",
  "appid": "touristappid",
  "setting": {
    "urlCheck": false,
    "es6": true,
    "postcss": true,
    "minified": true
  },
  "compileType": "miniprogram"
}
```

- [ ] **Step 3: Create babel.config.js**

```javascript
module.exports = {
  presets: [
    ['taro', {
      framework: 'react',
      ts: true
    }]
  ]
}
```

- [ ] **Step 4: Commit**

```bash
git add package.json project.config.json babel.config.js
git commit -m "chore: initialize taro configuration and dependencies"
```

### Task 2: Taro Build Configuration

**Files:**
- Create: `config/index.ts`
- Create: `config/dev.ts`
- Create: `config/prod.ts`

- [ ] **Step 1: Create config/index.ts**

```typescript
const config = {
  projectName: 'qdice',
  date: '2026-4-17',
  designWidth: 750,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  plugins: ['@tarojs/plugin-framework-react'],
  framework: 'react',
  compiler: 'webpack5',
  cache: { enable: false },
  mini: {
    postcss: {
      pxtransform: { enable: true, config: {} },
      url: { enable: true, config: { limit: 1024 } }
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: { enable: true, config: {} },
      pxtransform: { enable: true, config: {} }
    }
  }
}
module.exports = function (merge) {
  if (process.env.NODE_ENV === 'development') {
    return merge({}, config, require('./dev'))
  }
  return merge({}, config, require('./prod'))
}
```

- [ ] **Step 2: Commit**

```bash
git add config/
git commit -m "chore: add taro build configurations"
```

### Task 3: Migrate API to Taro.request

**Files:**
- Modify: `src/api/quantum.ts`

- [ ] **Step 1: Replace fetch with Taro.request**

```typescript
import Taro from '@tarojs/taro';

// ... (buffer and processing functions remain same)

export async function fetchQuantumRoll(): Promise<number> {
  if (diceBuffer.length > 0) return diceBuffer.shift()!;

  const apiKey = process.env.TARO_APP_AQN_API_KEY || ''; // Adjust for Taro env
  
  const res = await Taro.request({
    url: 'https://api.quantumnumbers.anu.edu.au?length=100&type=uint8',
    header: { 'x-api-key': apiKey }
  });

  if (res.statusCode !== 200) throw new Error(`API error: ${res.statusCode}`);
  
  const data = res.data;
  const validDice = processQuantumNumbersToDice(data.data);
  diceBuffer = [...diceBuffer, ...validDice];
  return diceBuffer.shift()!;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/api/quantum.ts
git commit -m "refactor: use Taro.request for cross-platform compatibility"
```

### Task 4: Migrate Components to Taro Components

**Files:**
- Modify: `src/components/Dice.tsx`
- Modify: `src/pages/index/index.tsx` (Created from App.tsx)

- [ ] **Step 1: Update Dice.tsx**

```tsx
import { View } from '@tarojs/components';
import './Dice.css';

export function Dice({ value, isRolling }) {
  const displayValue = Math.max(1, Math.min(6, value || 1));
  const dots = Array.from({ length: displayValue });

  return (
    <View className={`dice-container dice-${displayValue} ${isRolling ? 'rolling' : ''}`}>
      {dots.map((_, i) => (
        <View key={i} className="dot"></View>
      ))}
    </View>
  );
}
```

- [ ] **Step 2: Create src/pages/index/index.tsx**

```tsx
import { useState } from 'react';
import { View, Text, Button } from '@tarojs/components';
import { Dice } from '../../components/Dice';
import { fetchQuantumRoll } from '../../api/quantum';
import './index.css';

export default function Index() {
  const [roll, setRoll] = useState(1);
  const [isRolling, setIsRolling] = useState(false);

  const handleRoll = async () => {
    setIsRolling(true);
    try {
      const result = await fetchQuantumRoll();
      setRoll(result);
    } catch (err) {
      Taro.showToast({ title: 'Failed', icon: 'error' });
    } finally {
      setIsRolling(false);
    }
  };

  return (
    <View className="app">
      <Text className="title">Quantum Dice</Text>
      <Dice value={roll} isRolling={isRolling} />
      <Button onClick={handleRoll} disabled={isRolling}>
        {isRolling ? 'Measuring...' : 'Roll Dice'}
      </Button>
    </View>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Dice.tsx src/pages/index/
git commit -m "feat: migrate UI to Taro components"
```

### Task 5: App Entry and Configuration

**Files:**
- Create: `src/app.tsx`
- Create: `src/app.config.ts`

- [ ] **Step 1: Create src/app.tsx**

```tsx
import { PropsWithChildren } from 'react'
import './app.css'

function App({ children }: PropsWithChildren<any>) {
  return children
}

export default App
```

- [ ] **Step 2: Create src/app.config.ts**

```typescript
export default defineAppConfig({
  pages: [
    'pages/index/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'Quantum Dice',
    navigationBarTextStyle: 'black'
  }
})
```

- [ ] **Step 3: Commit**

```bash
git add src/app.tsx src/app.config.ts
git commit -m "chore: setup Taro app entry and config"
```
