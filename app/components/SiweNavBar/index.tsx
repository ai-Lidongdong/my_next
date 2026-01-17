'use client';
import { Button, Input } from 'antd';
import { useSIWEStatus } from '@/app/hooks/useSIWEStatus';
import { useAccount } from 'wagmi';

export default function SiweNavBar() {
    const { isAuthenticated, user, isLoading, isLogining, handleLogin } = useSIWEStatus();
    const { isConnected, address, chain } = useAccount();

    // 根据状态渲染不同的UI
    const renderAuthState = () => {
        if (isLoading) {
            // 检查登录状态中...
            return <span className="text-gray-500">检查登录状态...</span>;
        }

        if (!isConnected) {
            // 未练连接钱包
            return <div>未练连接钱包</div>; // 或其他连接按钮
        }
        // 点击登录触发
        const onSiweLogin = async () => {
            // 步骤1: 从后端获取nonce
            const nonceRes = await fetch('/api/siwe/nonce');
            const { nonce } = await nonceRes.json();
            const message = {
                domain: window.location.host,   // 必填：RFC 3986 权威域名
                address,   // 必填：Ethereum 地址（EIP-55 格式
                uri: window.location.origin,    // 必填：RFC 3986 URI
                version: '1',   // 必填：SIWE 消息版本，目前固定为 "1"
                chainId: chain?.id, // 必填：区块链网络ID，必须与签名链匹配
                nonce,  // 必填：防重放攻击的随机数，每次请求必须唯一
                issuedAt: new Date(),   // 必填：消息创建时间
                expirationTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),     // 选填：7天后过期
                statement: '人类可读的声明'   // 选填：人类可读的声明
            }
            handleLogin(message);
        }

        // 退出登录
        const handleLogout = async () => {
            await fetch('/api/siwe/logout', { method: 'POST' });
            window.dispatchEvent(new CustomEvent('auth-change', { detail: { loggedIn: false } }));
            window.location.reload();
        };

        if (isConnected && !isAuthenticated) {
            // 钱包已连接但未SIWE登录
            return <>
                <div>钱包已连接但未SIWE登录</div>
                <button className="text-medium bg-blue-500 px-4 py-2 rounded-md" disabled={isLogining} onClick={onSiweLogin}>{isLogining ? '登录中...' : 'SIWE登录'}</button>
            </>;
        }
        // 已连接且已SIWE登录
        return (
            <div className="flex items-center gap-3">
                <div className="text-sm">
                    <div className="font-medium">
                        {user?.address?.slice(0, 6)}...{user?.address?.slice(-4)}
                    </div>
                    <div className="text-xs text-gray-500">已登录</div>
                </div>
                <button
                    onClick={handleLogout}
                    className="px-3 py-1 text-sm bg-blue-500 rounded hover:bg-blue-200"
                >
                    退出
                </button>
            </div>
        );
    };
      // 切换区块链
  const changeChain = async (chainId: string) => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainId }]
      });
      console.log('切换成功');
    } catch (error) {
      console.log('error', error)
    }
  }

    return (
        <nav className="border-b px-6 py-4">

                      <Button onClick={() => { changeChain('0x7A69') }}>切换到localhost</Button>
                      <Button style={{ marginLeft: '10px' }} onClick={() => { changeChain('0xaa36a7') }}>切换到sepolia</Button>
                      <Button style={{ marginLeft: '10px' }} onClick={() => { changeChain('0x13882') }}>切换到amoy</Button>
            <div className="flex justify-between items-center">
                <div className="font-bold">SIWE 登录 NavBar</div>
                <div>{renderAuthState()}</div>
            </div>
        </nav>
    );
}