// lib/contracts.ts
import { Abi } from 'viem';

export const SOCIAL_RECOVERY_ACCOUNT_ABI = [
  {
    "inputs": [{"internalType": "address", "name": "_entryPoint", "type": "address"}],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "cancelRecovery",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "bytes", "name": "signature", "type": "bytes"}],
    "name": "confirmRecovery",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "currentConfirmations",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes", "name": "userOpData", "type": "bytes"},
      {"internalType": "bytes32", "name": "userOpHash", "type": "bytes32"},
      {"internalType": "address payable", "name": "refund", "type": "address"},
      {"internalType": "uint256", "name": "context", "type": "uint256"}
    ],
    "name": "executeUserOp",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getRecoveryStatus",
    "outputs": [
      {"internalType": "bool", "name": "inRecovery", "type": "bool"},
      {"internalType": "address", "name": "newOwner", "type": "address"},
      {"internalType": "uint256", "name": "confirmations", "type": "uint256"},
      {"internalType": "uint256", "name": "threshold", "type": "uint256"},
      {"internalType": "address[]", "name": "confirmedGuardians", "type": "address[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_owner", "type": "address"},
      {"internalType": "address[]", "name": "_guardians", "type": "address[]"},
      {"internalType": "uint256", "name": "_threshold", "type": "uint256"}
    ],
    "name": "initialize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "isRecoveryMode",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "recoveryThreshold",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes", "name": "userOpData", "type": "bytes"},
      {"internalType": "bytes32", "name": "userOpHash", "type": "bytes32"},
      {"internalType": "uint256", "name": "", "type": "uint256"}
    ],
    "name": "validateUserOp",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;
