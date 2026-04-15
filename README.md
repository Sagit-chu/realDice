# RealDice - Quantum True Random Dice

A web-based dice roller that uses the **ANU Quantum Numbers API** to generate true random numbers by measuring the quantum fluctuations of the vacuum.

## Features

- **True Randomness**: Unlike pseudo-random number generators, this uses physical quantum processes.
- **Fairness (Rejection Sampling)**: Implements rejection sampling to eliminate modulo bias, ensuring a perfectly uniform distribution (1/6 for each side).
- **Efficiency (Batching & Buffering)**: Fetches random numbers in batches of 100 to minimize API calls and prevent rate limiting.
- **Modern UI**: Built with React, TypeScript, and features smooth CSS animations for the rolling effect.

## Tech Stack

- **Frontend**: React + Vite
- **Language**: TypeScript
- **Styles**: Vanilla CSS
- **API**: [ANU Quantum Numbers API](https://quantumnumbers.anu.edu.au/)

## Getting Started

### Prerequisites

- Node.js (v20.19+ or v22.12+)
- An API Key from [ANU Quantum Random Numbers](https://quantumnumbers.anu.edu.au/documentation)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/realDice.git
   cd realDice
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory and add your API key:
   ```env
   VITE_AQN_API_KEY=your_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
