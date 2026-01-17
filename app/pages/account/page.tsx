// app/page.tsx
'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import OwnerDashboard from '../../components/OwnerDashboard';
import GuardianPanel from '../../components/GuardianPanel';
import SiweNavBar from '@/app/components/SiweNavBar';
import { useSIWEStatus } from '@/app/hooks/useSIWEStatus';
// import { useSIWEStatus } from '@/app/lib/aaUtils';

// 模拟账户数据（实际应该从合约或数据库获取）
const SAMPLE_ACCOUNT = {
  address: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
  owner: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
  guardians: [
    '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
    '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
    '0x90f79bf6eb2c4f870365e785982e1f101e93b906'
  ],
  threshold: 2
};

export default function HomePage() {
  const {
    user
   } = useSIWEStatus() as {
    user: {
      address: `0x${string}`
    }
   };
  const { address: currentAddress, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'owner' | 'guardian'>('owner');
  
  // 检查当前用户角色
  const isOwner = currentAddress?.toLowerCase() === SAMPLE_ACCOUNT.owner.toLowerCase();
  const isGuardian = SAMPLE_ACCOUNT.guardians.some(
    g => g.toLowerCase() === currentAddress?.toLowerCase()
  );
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <SiweNavBar/>
      <header className="max-w-6xl mx-auto mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          🔐 AA账户社交恢复演示
        </h1>
        <p className="text-gray-600">
          体验基于ERC-4337的账户抽象社交恢复功能
        </p>
        
        <div className="mt-6 flex items-center gap-4">
          <div className="flex-1 p-4 bg-white rounded-xl shadow">
            <div className="text-sm text-gray-500">当前账户</div>
            <div className="font-mono text-sm truncate">
              {user?.address}
            </div>
          </div>
          
          <div className="flex-1 p-4 bg-white rounded-xl shadow">
            <div className="text-sm text-gray-500">你的角色</div>
            <div className="font-medium">
              {!isConnected ? '未连接' : isOwner ? '👑 所有者' : isGuardian ? '🛡️ 守护者' : '👤 访客'}
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-6xl mx-auto">
        {!isConnected ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-6">🔑</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              请先连接钱包
            </h2>
            <p className="text-gray-600 mb-6">
              连接钱包后，根据你的角色访问相应功能
            </p>
            <button>连接钱包按钮</button>
          </div>
        ) : (
          <>
            {/* 角色切换标签 */}
            <div className="flex mb-6">
              <button
                onClick={() => setActiveTab('owner')}
                className={`flex-1 py-3 px-4 text-center font-medium rounded-t-lg ${
                  activeTab === 'owner'
                    ? 'bg-white text-blue-600 border-t border-x border-gray-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                👑 所有者面板
              </button>
              <button
                onClick={() => setActiveTab('guardian')}
                className={`flex-1 py-3 px-4 text-center font-medium rounded-t-lg ${
                  activeTab === 'guardian'
                    ? 'bg-white text-blue-600 border-t border-x border-gray-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                🛡️ 守护者面板
              </button>
            </div>
            
            {/* 面板内容 */}
            <div className="bg-white rounded-b-xl rounded-r-xl shadow-xl p-0">
              {activeTab === 'owner' ? (
                // 所有者面板
                <>
                  {user && <OwnerDashboard/>}
                </>
              ) : (
                // 守护者面板
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    选择你要操作的守护者身份
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {SAMPLE_ACCOUNT.guardians.map((guardian, index) => (
                      <div key={guardian} className="border rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all">
                        <GuardianPanel
                          accountAddress={user?.address}
                          guardianAddress={guardian}
                        />
                        <div className="mt-3 text-center text-sm text-gray-500">
                          守护者 #{index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        
        {/* AA流程说明 */}
        <div className="mt-8 bg-gradient-to-r from-blue-900 to-purple-900 text-white rounded-2xl p-6">
          <h3 className="text-xl font-bold mb-4">🔄 AA账户恢复流程</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4">
              <div className="text-3xl mb-2">1️⃣</div>
              <h4 className="font-semibold">所有者发起</h4>
              <p className="text-sm text-blue-200">通过UserOperation启动恢复</p>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">2️⃣</div>
              <h4 className="font-semibold">Bundler处理</h4>
              <p className="text-sm text-blue-200">打包并发送到EntryPoint</p>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">3️⃣</div>
              <h4 className="font-semibold">守护者确认</h4>
              <p className="text-sm text-blue-200">多位守护者签名确认</p>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">4️⃣</div>
              <h4 className="font-semibold">账户恢复</h4>
              <p className="text-sm text-blue-200">达到阈值后自动完成</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}