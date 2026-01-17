// app/components/OwnerDashboard.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAccount, useSignMessage, usePublicClient, useWalletClient } from 'wagmi';
import { createRecoveryUserOp } from '@/app/lib/aaUtils';
import SocialRecoveryAccountAbi from '../../abi/SocialRecoveryAccountModule#SocialRecoveryAccount.json';
import { SOCIAL_RECOVERY_ACCOUNT_CONTRACT_ADDERSS } from '@/app/constants';

interface RecoveryStatus {
  inRecovery: boolean;
  newOwner: string;
  confirmations: number;
  threshold: number;
  confirmedGuardians: string[];
}

export default function OwnerDashboard() {
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { signMessageAsync } = useSignMessage();
  
  const [newOwner, setNewOwner] = useState('');
  const [recoveryStatus, setRecoveryStatus] = useState<RecoveryStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // 获取恢复状态
  const fetchRecoveryStatus = async () => {
    if (!publicClient) return;
    try {
      const status = await publicClient.readContract({
        address: SOCIAL_RECOVERY_ACCOUNT_CONTRACT_ADDERSS as `0x${string}`,
        abi: SocialRecoveryAccountAbi.abi,
        functionName: 'getRecoveryStatus',
      }) as RecoveryStatus;
      setRecoveryStatus(status);
    } catch (error) {
      console.error('获取恢复状态失败:', error);
    }
  };

  // 初始化恢复流程
  const initiateRecovery = async () => {
    if (!isConnected || !walletClient || !newOwner) {
      setMessage('请连接钱包并输入新所有者地址');
      return;
    }
    
    setLoading(true);
    setMessage('');
    
    try {
      // 1. 创建UserOperation
      const {
        userOp,
        userOpHash
      } = await createRecoveryUserOp(
        SOCIAL_RECOVERY_ACCOUNT_CONTRACT_ADDERSS
      );
      const signature = await signMessageAsync({
        message: userOpHash
      });
      const finalUserOp = {
        ...userOp,
        signature,
      }
      
      // 2. 发送到Bundler（我们的后端API）
      const response = await fetch('/api/bundler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userOp: finalUserOp }),
      });
      
      const result = await response.json();
      console.log('--result', result)
      
      if (result.success) {
        setMessage(`恢复流程已启动！交易哈希: ${result.txHash}`);
        // 开始轮询状态
        setTimeout(fetchRecoveryStatus, 5000);
      } else {
        setMessage(`启动失败: ${result.error}`);
      }
    } catch (error: any) {
      console.error('启动恢复失败:', error);
      setMessage(`错误: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 取消恢复流程
  const cancelRecovery = async () => {
    if (!walletClient) return;
    
    setLoading(true);
    
    try {
      // 直接调用合约（不需要UserOperation，因为由当前所有者发起）
      const hash = await walletClient.writeContract({
        address: SOCIAL_RECOVERY_ACCOUNT_CONTRACT_ADDERSS as `0x${string}`,
        abi: SocialRecoveryAccountAbi.abi,
        functionName: 'cancelRecovery',
        args: [],
      });
      
      setMessage(`取消请求已发送！交易哈希: ${hash}`);
      setTimeout(fetchRecoveryStatus, 5000);
    } catch (error: any) {
      setMessage(`取消失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 定期更新状态
  useEffect(() => {
    fetchRecoveryStatus();
    const interval = setInterval(fetchRecoveryStatus, 10000);
    return () => clearInterval(interval);
  }, []);



  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">🔐 账户恢复控制面板</h2>
      
      {/* 当前状态显示 */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        {recoveryStatus ? (
          <div className="space-y-2">
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${recoveryStatus.inRecovery ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
              <span className="font-medium">
                {recoveryStatus.inRecovery ? '⚠️ 恢复进行中' : '✅ 账户正常'}
              </span>
            </div>
            
            {recoveryStatus.inRecovery && (
              <>
                <div className="text-sm">
                  新所有者: <code className="bg-gray-100 px-2 py-1 rounded">{recoveryStatus.newOwner}</code>
                </div>
                <div className="text-sm">
                  确认进度: {recoveryStatus.confirmations} / {recoveryStatus.threshold}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(recoveryStatus.confirmations / recoveryStatus.threshold) * 100}%` }}
                  ></div>
                </div>
                {recoveryStatus.confirmedGuardians.length > 0 && (
                  <div className="text-sm">
                    已确认守护者: {recoveryStatus.confirmedGuardians.map(g => 
                      <span key={g} className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-1 mb-1">
                        {g.slice(0, 6)}...{g.slice(-4)}
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <p className="text-gray-500">加载中...</p>
        )}
      </div>
      
      {/* 启动恢复表单 */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">启动账户恢复</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              新所有者地址
            </label>
            <input
              type="text"
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={recoveryStatus?.inRecovery}
            />
          </div>
          
          <button
            onClick={initiateRecovery}
            disabled={loading || !isConnected || recoveryStatus?.inRecovery}
            className="w-full px-4 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white font-medium rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '处理中...' : '🚨 启动账户恢复流程'}
          </button>
          
          <p className="text-xs text-gray-500">
            注意：启动后，需要至少 {recoveryStatus?.threshold || 'N'} 位守护者确认才能完成恢复
          </p>
        </div>
      </div>
      
      {/* 取消恢复按钮 */}
      {recoveryStatus?.inRecovery && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={cancelRecovery}
            disabled={loading}
            className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 disabled:opacity-50"
          >
            {loading ? '取消中...' : '取消恢复流程'}
          </button>
        </div>
      )}
      
      {/* 消息显示 */}
      {message && (
        <div className={`mt-4 p-3 rounded-lg ${message.includes('失败') || message.includes('错误') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message}
        </div>
      )}
    </div>
  );
}