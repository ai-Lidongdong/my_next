'use client';
import { useQuery } from '@tanstack/react-query';

// 模拟异步请求（实际项目中替换为真实接口）
const fetchUsers = async () => {
  const res = await fetch('/api/graph');
  if (!res.ok) throw new Error('请求失败'); // 手动抛出错误，让 useQuery 捕获
  return res.json();
};

function UserList() {
  // 核心：useQuery 接收两个参数：查询键 + 请求函数
  const {
    data: users, // 请求成功的返回数据
    isLoading,   // 加载状态
    error,       // 错误信息
    refetch,     // 手动重新请求的方法
  } = useQuery({
    queryKey: ['users'], // 唯一标识（缓存的key），数组形式支持动态参数（如 ['user', id]）
    queryFn: fetchUsers, // 异步请求函数
  });
  console.log('状态', isLoading, error)
  console.log('users', users)

  // 加载中
  if (isLoading) return <div>加载中...</div>;

  // 请求失败
  if (error) return <div>错误：{(error as Error).message}</div>;

  // 请求成功
  return (
    <div>
      <h2>用户列表</h2>
      <button onClick={()=>{
        refetch()
      }}>刷新数据</button>
      <ul>
        {users?.map((user: any) => (
          <li key={user}>{user?.content || '11'}</li>
        ))}
      </ul>
    </div>
  );
}

export default UserList;