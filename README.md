# Blockchain To-Do DApp

A decentralized To-Do application built with Solidity, React, TypeScript, and Ethers.js. This project allows users to create and complete tasks stored on the blockchain through smart contracts.

## Features

- Connect wallet using MetaMask
- Add tasks directly to the blockchain
- Mark tasks as completed
- View stored tasks from the smart contract
- Sepolia testnet integration
- Smart contract event handling
- Responsive frontend built with React + Vite

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Ethers.js

### Blockchain
- Solidity
- Ethereum Sepolia Testnet
- MetaMask Wallet

## Project Structure

```bash
src/
├── components/
│   └── App.tsx
├── contract/
│   ├── TodoList.sol
│   └── TodoList.json
├── style/
├── utils/
└── index.tsx
```

## Smart Contract Overview

The smart contract manages tasks using a struct and mapping.

### Task Structure

```solidity
struct Task {
    uint256 id;
    string content;
    bool completed;
}
```

### Functions

- `addTask(string content)` → Adds a new task
- `completeTask(uint taskId)` → Marks a task complete
- `getTask(uint taskId)` → Returns task details

## Requirements

Before running the project, install:

- Node.js
- MetaMask extension
- Git
- Sepolia test ETH

## Installation

Clone the repository:

```bash
git clone <your-repository-url>
cd blockchain-todo-dapp
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Build production version:

```bash
npm run build
```

## Configure MetaMask

1. Install MetaMask
2. Connect to **Sepolia Test Network**
3. Add Sepolia ETH from a faucet
4. Connect wallet when launching the app

## Smart Contract Deployment

Deploy the contract using Remix or your preferred deployment tool.

After deployment:

1. Copy deployed contract address
2. Open:

```bash
src/components/App.tsx
```

3. Replace:

```ts
const contractAddress = "YOUR_CONTRACT_ADDRESS"
```

with your deployed contract address.

## Contract Address

Current configured address:

```text
0x8f02E0C53Ac8503859477CE92873285e5d0A042A
```

## Usage

1. Connect MetaMask wallet
2. Ensure Sepolia network is selected
3. Add a task
4. Confirm transaction
5. View tasks loaded from blockchain
6. Complete tasks when finished

## Events

The contract emits:

```solidity
event TaskCreated(uint256 id, string content);
event TaskCompleted(uint256 id);
```

These events help track blockchain activity.

## Future Improvements

- Delete tasks
- Edit task content
- User-specific task ownership
- Better UI/UX
- Gas optimization
- Task filtering and search
