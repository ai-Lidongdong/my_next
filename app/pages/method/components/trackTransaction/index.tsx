'use client'
import { useState, useEffect } from 'react';
import { useWalletClient, usePublicClient } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { Button } from 'antd';
import { sepolia } from 'wagmi/chains';
import { localChain } from '@/app/wagmi/config';
import { WALLET_ACCOUNS } from '@/app/constants'

// 定义交易状态类型
type TxStatus = 'idle' | 'pending' | 'success' | 'failed' | 'timeout';

const EthTxTracker = () => {
  // 状态管理
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');
  const [txReceipt, setTxReceipt] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmations, setConfirmations] = useState<BigInt>(BigInt(0));

  // 获取钱包客户端（发起交易）和公共客户端（查询链上数据）
  const { data: walletClient } = useWalletClient({ chainId: sepolia.id });
  const publicClient = usePublicClient({
    chainId: sepolia.id
  });

  // 发起 ETH 转账交易
  const sendTransaction = async () => {
    if (!walletClient) {
      setError('请先连接钱包（如 MetaMask）');
      return;
    }

    try {
      // 重置状态
      setTxStatus('pending');
      setError(null);
      setTxReceipt(null);
      setConfirmations(BigInt(0));         

      // 交易参数（替换为实际接收地址）
      const txParams: {
        to: `0x${string}`,
        value: any,
        chain: any
      } = {
        to: WALLET_ACCOUNS[sepolia.id][1].account || '', // 接收地址
        value: parseEther('0.001'), // 转账 0.001 ETH（测试网）
        chain: sepolia,
      };

      // 发起交易，获取 txHash
      const hash = await walletClient.sendTransaction(txParams);
      setTxHash(hash);
      console.log('交易已提交，哈希：', hash);

      // 开始追踪交易状态
      await trackTransaction(hash);
    } catch (err: any) {
      setTxStatus('failed');
      setError(`交易发起失败：${err.message}`);
      console.error('发起失败：', err);
    }
  };

  // 核心：追踪交易状态（推荐实时监听方案）
  const trackTransaction = async (hash: `0x${string}`) => {
    if (!publicClient) return;
    console.log('11');
    // 超时保护（5分钟），避免无限等待
    const timeoutTimer = setTimeout(() => {
      if (txStatus === 'pending') {
        setTxStatus('timeout');
        setError('交易等待超时，请手动在区块浏览器查询');
      }
    }, 5 * 60 * 1000);

    console.log('22');
    try {
      // viem 实时监听交易收据（交易上链后立即触发） // waitForTransactionReceipt
      const unwatch = await publicClient.waitForTransactionReceipt({
        hash: hash,
      });
    } catch (err: any) {
      console.log('err', err);
      clearTimeout(timeoutTimer);
      setTxStatus('failed');
      setError(`追踪异常：${err.message}`);
    }
  };

  // 可选：实时更新交易确认数（确认数越高越安全）
  useEffect(() => {
    if (!txReceipt || !publicClient) return;

    const interval = setInterval(async () => {
      const latestBlock = await publicClient.getBlockNumber();
      const confirmCount = latestBlock - txReceipt.blockNumber;
      setConfirmations(confirmCount);
      // 确认数达到6个后停止更新（以太坊通常6个确认视为最终确认）
      if (confirmCount >= 6) clearInterval(interval);
    }, 5000);

    return () => clearInterval(interval);
  }, [txReceipt, publicClient]);


  const onTest = () => {
    console.log('walletClient', walletClient);
    trackTransaction('0xed96e7dacbfbf723bb2e6043f62d8d706f14382fb05f9316f8aecce6eea9ab1e')
    // 0xed96e7dacbfbf723bb2e6043f62d8d706f14382fb05f9316f8aecce6eea9ab1e
  }

  // 状态文案映射
  const getStatusText = () => {
    switch (txStatus) {
      case 'idle': return '未发起交易';
      case 'pending': return '交易已提交，等待上链确认...';
      case 'success': return `交易成功！区块高度：${txReceipt.blockNumber}，确认数：${confirmations}`;
      case 'failed': return `交易失败：${error || '未知原因'}`;
      case 'timeout': return '交易等待超时';
      default: return '未知状态';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px' }}>
      <h3>以太坊交易状态追踪（Sepolia 测试网）</h3>

      {/* 发起交易按钮 */}
      <button
        onClick={sendTransaction}
        disabled={txStatus === 'pending'}
        style={{
          padding: '10px 24px',
          cursor: txStatus === 'pending' ? 'not-allowed' : 'pointer',
          backgroundColor: txStatus === 'pending' ? '#ccc' : '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
        }}
      >
        发起 0.001 ETH 转账
      </button>
      <Button type="primary" style={{ marginLeft: '20px' }} onClick={onTest}>test</Button>

      {/* 交易信息展示 */}
      {txHash && (
        <div style={{ marginTop: '20px' }}>
          <p>
            交易哈希：
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#0070f3', marginLeft: '8px' }}
            >
              {txHash.slice(0, 10)}...{txHash.slice(-6)}
            </a>
          </p>
          <p
            style={{
              color: txStatus === 'success' ? 'green' : txStatus === 'failed' ? 'red' : 'orange',
              fontWeight: '500',
            }}
          >
            状态：{getStatusText()}
          </p>
        </div>
      )}

      {/* 错误提示 */}
      {error && <p style={{ color: 'red', marginTop: '10px' }}>❌ {error}</p>}
    </div>
  );
};

export default EthTxTracker;