'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSignMessage } from 'wagmi';
import { createSiweMessage } from 'viem/siwe';

// 定义会话状态类型
interface SIWEUser {
  address: `0x${string}`;
  chainId: number;
  issuedAt: string;
  expirationTime?: string;
}

interface SIWEStatus {
  isAuthenticated: boolean;
  user: SIWEUser | null;
  isLoading: boolean;
  isLogining: boolean;
  error: string | null;
  checkStatus: () => Promise<void>; // 手动重新检查状态的函数
  handleLogin: (messageInfo: any) => Promise<any>;
}

export function useSIWEStatus(): SIWEStatus {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<SIWEUser | null>(null);
  const [isLoading, setIsLoading] = useState(true); // 初始为加载中
  const [error, setError] = useState<string | null>(null);
  const [isLogining, setIsLogining] = useState(false); // 是否登录中

  const { signMessageAsync } = useSignMessage();

  // 核心函数：检查会话状态
  const checkStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/siwe/session');
      console.log('-response', response)

      if (!response.ok) {
        // 如果服务器返回非200状态码，视为未登录（或会话无效）
        throw new Error(`会话检查失败: ${response.status}`);
      }

      const data = await response.json();
      console.log('-data', data)

      if (data.authenticated && data.user) {
        // 已登录且有用户信息
        setIsAuthenticated(true);
        setUser(data.user);
      } else {
        // 未登录
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (err) {
      console.error('检查SIWE会话状态时出错:', err);
      setError(err instanceof Error ? err.message : '未知错误');
      // 出错时默认为未登录状态
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLogin = async (messageInfo: any) => {
    setIsLogining(true);
    setError(null);

    try {

      // 创建 siwe 消息
      const message = createSiweMessage(messageInfo);
      console.log('前端创建的siwe消息：', typeof message);

      // 对消息进行用户签名
      const signature = await signMessageAsync({
        message
      });

      // 步骤4: 发送到后端验证
      const verifyRes = await fetch('/api/siwe/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, signature }),
      });
      const result = await verifyRes.json();
      console.log('验证结果', result);

      const { success, user, error: verifyError, redirected } = result;

      if (success) {
        console.log('登录成功:', user);
        // 触发全局状态更新
        window.dispatchEvent(new CustomEvent('auth-change', { detail: { loggedIn: true } }));
        // 可选：刷新页面或跳转
        if (redirected) window.location.reload();
      } else {
        setError(verifyError || '验证失败');
      }
      setIsLogining(false)
    } catch (err: any) {
      setIsLogining(false)
      console.error('登录错误:', err);
      // 处理用户拒绝签名的特定错误
      if (err?.code === 4001 || err?.message?.includes('rejected')) {
        setError('用户拒绝了签名请求');
      } else {
        setError(err?.message || '登录过程出错');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // 组件挂载时立即检查一次状态
    checkStatus();

    // 监听登录/登出成功时触发的全局事件，实时更新状态
    const handleAuthChange = (event: CustomEvent) => {
      console.log('登录/登出成功---event', event)
      // 根据事件详情更新状态
      if (event.detail.loggedIn) {
        // 登录成功，重新获取完整的用户信息
        checkStatus();
      } else {
        // 登出成功，直接更新本地状态
        setIsAuthenticated(false);
        setUser(null);
        setIsLoading(false);
      }
    };

    // 添加事件监听器
    window.addEventListener('auth-change', handleAuthChange as EventListener);

    // 组件卸载时清理
    return () => {
      window.removeEventListener('auth-change', handleAuthChange as EventListener);
    };
  }, [checkStatus]); // 依赖 checkStatus

  return {
    isAuthenticated,
    user,
    isLoading,
    error,
    isLogining,
    checkStatus, // 暴露出去，允许手动触发检查
    handleLogin
  };
}