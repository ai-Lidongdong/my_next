'use client';
import { useRouter } from 'next/navigation';
import SiweNavBar from '@/app/components/SiweNavBar';
const pageList = [
  {
    name: '常用方法',
    path: '/pages/method'
  },
  {
    name: 'nft',
    path: '/pages/nft'
  },
  {
    name: '安全使用前端方法',
    path: '/pages/safeWeb'
  },
  {
    name: 'AA抽象账户',
    path: '/pages/account'
  },
  {
    name: 'graph',
    path: '/pages/graph'
  },
  {
    name: 'comment',
    path: '/pages/comment'
  },
]
export default function App() {
  const router = useRouter();
  const onJump = ({
    path
  }: {
    path: string
  }) => {
    router.push(path)
  }
  return (
    <div className="space-y-2">
      <SiweNavBar/>
      {
        pageList.map((item) => {
          return (
            <div className="bg-blue-500 w-40 rounded-xl text-center mb-15" onClick={()=>{onJump(item)}}>{item.name}</div>
          )
        })
      }
    </div>
  );
}
