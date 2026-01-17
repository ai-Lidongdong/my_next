import { http, fallback, createConfig } from 'wagmi';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { defineChain } from 'viem';
import { sepolia, polygonAmoy } from 'viem/chains';
import { injected, metaMask } from 'wagmi/connectors'; // 引入多个连接器
// import {
//   metaMaskWallet,    // MetaMask钱包适配器

// } from '@rainbow-me/rainbowkit/wallets';

export const localChain = defineChain({
  id: 31337, // 常见本地链ID，请与你的本地节点配置保持一致
  name: 'my_next',
  // network: 'localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'localhost',
    symbol: 'GO',
  },
  rpcUrls: {
    default: { http: ['http://localhost:8545'] }, // 本地节点的RPC地址
  },
  // 可选：配置区块浏览器（本地网络通常没有）
  blockExplorers: {
    default: {
      name: 'Local Explorer',
      url: 'http://localhost:3000', // 假设本地运行一个浏览器
    },
  },
});

// const chains = [sepolia, polygonAmoy];


// 2. 创建 wagmi 配置对象
export const config = createConfig({
  chains:  [localChain, sepolia, polygonAmoy] as const, // 定义支持的区块链。建议将主链放在首位作为默认链。
  // appName: 'my_next',
  ssr: true, // 如果你在Next.js等框架中使用服务端渲染，请设为true
  // 3. 配置连接器（钱包）

  // 自动连接配置：优先尝试上次连接的钱包
  // projectId: '363df17662ebb6c606322643b13cd59d', // 从cloud.walletconnect.com获取
  // autoConnect: true,
  // 可选：同步连接状态到 localStorage
  syncConnectedChain: true,
  // connectors: [ // 定义支持的钱包。顺序决定了钱包在前端列表中的显示顺序
  //   injected(), // 支持任何EIP-1193标准的浏览器扩展钱包（如MetaMask、Rabby）
  //   metaMask(), // 专门为MetaMask优化
  //   // 可以继续添加 walletConnect() 等
  // ],
  batch: { multicall: true },
  // 4. 配置传输层（指定各链的RPC节点）
  transports: {
    [polygonAmoy.id]: http('https://rpc-amoy.polygon.technology'),
    [localChain.id]: http('http://localhost:8545'), // 替换为真实API
    [sepolia.id]: fallback([
      http('https://sepolia.infura.io/v3/fa962aafbec041adb087971619a3d26d', {
        fetchOptions: {
          // 关键：声明这是一个跨域请求，并尝试携带凭据（如果你的Infura计划允许）
          mode: 'cors', // 或 'no-cors'，但后者会限制响应内容访问
          credentials: 'omit', // 对于Infura公开端点，通常设为 'omit'
          headers: {

          }
        },
      }),
      http('https://backup-1.example.com/rpc'),
    ])
  },

  // 5. 开启自动连接（可选但推荐）
});