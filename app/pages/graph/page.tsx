'use client';
import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWatchContractEvent } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { formatEther } from 'viem';
import { sepolia } from 'wagmi/chains';
import { request } from 'graphql-request';
import MessengerABI from '../../abi/MessengerModule#Messenger.json';

// The Graph 查询端点 (替换为你的子图端点)
const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || '';
// GraphQL 查询
const GET_MESSAGES_QUERY = `
  query GetMessages($first: Int = 10, $skip: Int = 0) {
    messages(
      first: $first
      skip: $skip
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      messageId
      sender
      content
      timestamp
      totalTips
      tips(first: 5) {
        tipper
        amount
      }
      transactionHash
    }
    stats(id: "global-stats") {
      totalMessages
      totalTips
      uniqueSenders
    }
  }
`;
// 智能合约地址 (部署后替换)
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x...'
const headers = { Authorization: 'Bearer {api-key}' }

export default function HomePage() {

  const { address, isConnected } = useAccount();
  const [messages, setMessages] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [newMessage, setNewMessage] = useState('');
  const [tipAmounts, setTipAmounts] = useState<{ [key: number]: string }>({});
  // 1. 查询 The Graph 数据
  const fetchGraphData = async () => {
    try {
      const data = await request(GRAPHQL_ENDPOINT, GET_MESSAGES_QUERY, {
        first: 10,
        skip: 0,
      }, headers);
      console.log('result', data)
      setMessages(data.messages || [])
      setStats(data.stats)
    } catch (error) {
      console.error('Error fetching data from The Graph:', error)
    }
  }

  // 初始加载数据
  useEffect(() => {
    fetchGraphData();
  }, [])


  // 2. 监听合约事件 - 当新事件发生时重新获取数据
  useWatchContractEvent({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: MessengerABI.abi,
    chainId: sepolia.id, // 明确指定监听 Sepolia 网络上的事件
    eventName: 'MessagePosted',
    onLogs(logs) {
      console.log('New message posted!', logs)
      fetchGraphData()
    },
  })

  // 监听合约消息回复事件
  useWatchContractEvent({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: MessengerABI.abi,
    eventName: 'MessageTipped',
    chainId: sepolia.id, // 明确指定监听 Sepolia 网络上的事件
    onLogs(logs) {
      console.log('New tip added!', logs)
      fetchGraphData()
    },
  })

  // 3. 读取合约数据 (直接调用，用于实时数据)
  // const { data: messageCount } = useReadContract({
  //   address: CONTRACT_ADDRESS as `0x${string}`,
  //   abi: MessengerABI.abi,
  //   functionName: 'getMessageCount',
  // })


  // 4. 写入合约 (发送交易)
  const { writeContract: postMessage } = useWriteContract()
  const { writeContract: tipMessage } = useWriteContract()

  // 提交消息
  const handlePostMessage = () => {
    if (!newMessage.trim()) return
    postMessage({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: MessengerABI.abi,
      chainId: sepolia.id, // 明确指定监听 Sepolia 网络上的事件
      functionName: 'postMessage',
      args: [newMessage],
    })
    
    setNewMessage('');
  }

  const handleTipMessage = (messageId: number) => {
    const amount = tipAmounts[messageId]
    if (!amount || parseFloat(amount) <= 0) return
    
    tipMessage({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: MessengerABI.abi,
      functionName: 'tipMessage',
      args: [BigInt(messageId)],
      value: BigInt(parseFloat(amount) * 1e18),
    })
    
    setTipAmounts({ ...tipAmounts, [messageId]: '' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <button onClick={() => open()}>自定义连接钱包按钮</button>
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold">Messenger DApp</h1>
            <p className="text-gray-400 mt-2">
              Powered by The Graph for decentralized data indexing
            </p>
          </div>
          <ConnectButton />
        </div>

        {/* Stats from The Graph */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm mb-2">Total Messages</h3>
              <p className="text-3xl font-bold">{stats.totalMessages}</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm mb-2">Total Tips</h3>
              <p className="text-3xl font-bold">
                {formatEther(BigInt(stats.totalTips))} ETH
              </p>
            </div>
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h3 className="text-gray-400 text-sm mb-2">Unique Senders</h3>
              <p className="text-3xl font-bold">{stats.uniqueSenders}</p>
            </div>
          </div>
        )}

        {/* Post New Message */}
        <div className="bg-gray-800 p-6 rounded-xl mb-8 border border-gray-700">
          <h2 className="text-2xl font-bold mb-4">Post a Message</h2>
          <div className="flex gap-4">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message here..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handlePostMessage}
              disabled={!isConnected}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-medium transition-colors"
            >
              {isConnected ? 'Post Message' : 'Connect Wallet to Post'}
            </button>
          </div>
        </div>

        {/* Messages List from The Graph */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold mb-6">
            Recent Messages ({messages.length})
            <span className="text-sm text-gray-400 ml-4">
              Real-time indexed by The Graph
            </span>
          </h2>
          
          {messages.map((message) => (
            <div
              key={message.id}
              className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-colors"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-lg">{message.content}</p>
                  <p className="text-gray-400 text-sm mt-2">
                    From: {message.sender.slice(0, 6)}...{message.sender.slice(-4)}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(Number(message.timestamp) * 1000).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-bold">
                    {formatEther(BigInt(message.totalTips))} ETH
                  </p>
                  <p className="text-gray-400 text-sm">Total Tips</p>
                </div>
              </div>

              {/* Tips List */}
              {message.tips && message.tips.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <h4 className="text-gray-400 text-sm mb-2">Recent Tips:</h4>
                  <div className="flex flex-wrap gap-2">
                    {message.tips.map((tip: any, index: number) => (
                      <span
                        key={index}
                        className="bg-gray-900 px-3 py-1 rounded-full text-xs"
                      >
                        {tip.tipper.slice(0, 4)}...{tip.tipper.slice(-2)}: {formatEther(BigInt(tip.amount))} ETH
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tip Input */}
              <div className="flex gap-2 mt-4">
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  value={tipAmounts[Number(message.messageId)] || ''}
                  onChange={(e) => setTipAmounts({
                    ...tipAmounts,
                    [Number(message.messageId)]: e.target.value
                  })}
                  placeholder="Tip amount in ETH"
                  className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-green-500"
                />
                <button
                  onClick={() => handleTipMessage(Number(message.messageId))}
                  disabled={!isConnected}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Tip Message
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-12 pt-8 border-t border-gray-700 text-center text-gray-500 text-sm">
          <p>
            Data is indexed in real-time by The Graph subgraph. 
            The Graph queries the blockchain, processes events, and provides this structured data via GraphQL.
          </p>
          <p className="mt-2">
            Contract calls go directly to Ethereum, while queries go to The Graph's decentralized network.
          </p>
        </div>
      </div>
    </div>
  )
}