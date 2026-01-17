// app/components/GuardianPanel.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAccount, useSignMessage, useWalletClient } from 'wagmi';
import { encodeFunctionData } from 'viem';
import SocialRecoveryAccountAbi from '../../abi/SocialRecoveryAccountModule#SocialRecoveryAccount.json';

interface GuardianPanelProps {
  accountAddress: string;
  guardianAddress: string;
}

export default function GuardianPanel({ accountAddress, guardianAddress }: GuardianPanelProps) {
  const { address: currentAddress, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { data: walletClient } = useWalletClient();
  
  const [recoveryInfo, setRecoveryInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [hasConfirmed, setHasConfirmed] = useState(false);

  // 检查当前用户是否是守护者
  const isCurrentUserGuardian = currentAddress?.toLowerCase() === guardianAddress.toLowerCase();

  // 获取恢复信息
  const fetchRecoveryInfo = async () => {
    if (!accountAddress) return;
    
    try {
      // 这里应该调用合约的getRecoveryStatus函数
      // 为简化，我们模拟一个API调用
      const response = await fetch(`/api/recovery-status?account=${accountAddress}`);
      const data = await response.json();
      
      if (data.inRecovery) {
        setRecoveryInfo(data);
        // 检查是否已确认
        setHasConfirmed(data.confirmedGuardians?.includes(guardianAddress.toLowerCase()) || false);
      }
    } catch (error) {
      console.error('获取恢复信息失败:', error);
    }
  };

  // 确认恢复
  const confirmRecovery = async () => {
    if (!isCurrentUserGuardian || !walletClient || !recoveryInfo) {
      setMessage('只有指定的守护者才能确认恢复');
      return;
    }
    
    setLoading(true);
    setMessage('');
    
    try {
      // 1. 对新所有者地址签名
      const messageHash = encodeFunctionData({
        abi: [{ type: 'bytes32' }],
        functionName: '',
        args: [recoveryInfo.newOwner]
      });
      
      const signature = await signMessageAsync({
        message: { raw: messageHash as `0x${string}` }
      });
      
      // 2. 调用合约的confirmRecovery函数
      const hash = await walletClient.writeContract({
        address: accountAddress as `0x${string}`,
        abi: SocialRecoveryAccountAbi.abi,
        functionName: 'confirmRecovery',
        args: [signature],
      });
      
      setMessage(`确认成功！交易哈希: ${hash}`);
      setHasConfirmed(true);
      
      // 更新状态
      setTimeout(fetchRecoveryInfo, 3000);
      
    } catch (error: any) {
      console.error('确认恢复失败:', error);
      setMessage(`确认失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 定期检查恢复状态
  useEffect(() => {
    fetchRecoveryInfo();
    const interval = setInterval(fetchRecoveryInfo, 8000);
    return () => clearInterval(interval);
  }, [accountAddress, guardianAddress]);

  if (!isCurrentUserGuardian) {
    return (
      <div className="bg-gray-50 rounded-xl p-6 text-center">
        <p className="text-gray-500">
          当前钱包地址不是指定的守护者
        </p>
        <p className="text-sm text-gray-400 mt-1">
          请使用地址 {guardianAddress.slice(0, 8)}...{guardianAddress.slice(-6)} 的钱包连接
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">🛡️ 守护者控制面板</h2>
      <p className="text-gray-600 mb-6">你正在作为账户的守护者</p>
      
      {/* 恢复请求信息 */}
      {recoveryInfo ? (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2">📋 恢复请求详情</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">账户地址:</span>
                <code className="bg-blue-50 px-2 py-1 rounded">
                  {accountAddress.slice(0, 8)}...{accountAddress.slice(-6)}
                </code>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">新所有者:</span>
                <code className="bg-blue-50 px-2 py-1 rounded">
                  {recoveryInfo.newOwner.slice(0, 8)}...{recoveryInfo.newOwner.slice(-6)}
                </code>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">当前进度:</span>
                <span className="font-medium">
                  {recoveryInfo.confirmations} / {recoveryInfo.threshold}
                </span>
              </div>
            </div>
          </div>
          
          {/* 确认按钮 */}
          <div className="text-center">
            {hasConfirmed ? (
              <div className="p-4 bg-green-100 text-green-800 rounded-lg">
                <div className="text-xl mb-2">✅</div>
                <p className="font-medium">你已确认此恢复请求</p>
                <p className="text-sm mt-1">等待其他守护者确认...</p>
              </div>
            ) : (
              <>
                <button
                  onClick={confirmRecovery}
                  disabled={loading}
                  className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      处理中...
                    </span>
                  ) : (
                    '✅ 确认账户恢复'
                  )}
                </button>
                <p className="text-xs text-gray-500 mt-3">
                  点击确认表示你验证了新所有者的身份，并同意此次账户恢复
                </p>
              </>
            )}
          </div>
          
          {/* 进度条 */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-1">
              <span>恢复进度</span>
              <span>{Math.round((recoveryInfo.confirmations / recoveryInfo.threshold) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-700"
                style={{ width: `${(recoveryInfo.confirmations / recoveryInfo.threshold) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">🛌</div>
          <p className="text-gray-500">当前没有待处理的恢复请求</p>
          <p className="text-sm text-gray-400 mt-1">账户状态正常，无需恢复操作</p>
        </div>
      )}
      
      {/* 消息显示 */}
      {message && (
        <div className={`mt-4 p-3 rounded-lg ${message.includes('失败') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message}
        </div>
      )}
    </div>
  );
}