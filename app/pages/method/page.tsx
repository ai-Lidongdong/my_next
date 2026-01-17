'use client';
import { Button } from 'antd';
import { useWatchContractEvent, useWriteContract, useReadContract, useWalletClient, useConnect, useAccount } from 'wagmi';
import { useRef } from 'react';
import Transcation from './components/transcation';
import EthTxTracker from './components/trackTransaction';
const TOKEN_ADDRESS = '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6';
import CounterJson from '../../abi/CounterModule#Counter.json';

export default function Method() {
  const hasProcessedInitialLogs = useRef(false);
  const { data: walletClient } = useWalletClient();
  const { connect, connectors } = useConnect();
  const { address } = useAccount();
  const {
    writeContract,
    data: hash,
    isPending: isWriting,
    error: writeError
  } = useWriteContract();
  console.log('-connect', connect)
  console.log('-connectors', connectors);

  useWatchContractEvent({
    address: TOKEN_ADDRESS,
    abi: CounterJson.abi,
    eventName: 'CountEvent',
    // 收到日志时的回调
    onLogs: (logs) => {
      // 如果是首次调用（历史事件回放），忽略它们
      if (!hasProcessedInitialLogs.current) {
        console.log(`已跳过初始历史事件，共`, logs.length, '条');
        hasProcessedInitialLogs.current = true;
        return; // 直接返回，不处理
      }
      console.log('实时监听到 CountEvent 事件:', logs);
      // 假设我们取最新的一条日志
    },
    // 错误处理
    onError: (error) => {
      console.error('监听事件时出错:', error);
    },
    // 可选：设置轮询参数（如果因故无法使用 WebSocket，作为降级方案）
    // poll: true,
    // pollingInterval: 4000, // 4秒轮询一次（不推荐，有延迟）
  });

  useWatchContractEvent({
    address: TOKEN_ADDRESS,
    abi: CounterJson.abi,
    eventName: 'Increment',
    onLogs: (logs) => {
      console.log('监听到新的 Increment 事件:', logs);
      // logs 是一个数组，每个 log 包含 args, eventName, address, transactionHash 等
      logs.forEach((log) => {
        console.log('log', log);
        // const { args } = log;
        // console.log(`从 ${args.from} 转账 ${args.value} 到 ${args.to}`);
      });
    },
    onError: (error) => {
      console.error('监听事件出错:', error);
    },
  })

  const {
    data: xValue,        // 查询结果，即 x 的值
    isLoading, // 新增：读取加载状态
    isError, // 新增：读取错误状态
    refetch,
  } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: CounterJson.abi,
    functionName: 'count',
    args: []
  });


  // 获取钱包账户列表
  const requestAccount = async () => {
    const accounts = window?.ethereum !== 'undefined' && await window.ethereum.request({ method: 'eth_requestAccounts' });
    console.log('钱包账户列表', accounts);
    return accounts
  }

  // 切换区块链
  const changeChain = async (chainId: string) => {
    try {
      window?.ethereum !== 'undefined' && await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainId }]
      });
      console.log('切换成功');
      await requestAccount();
    } catch (error) {
      console.log('error', error)
    }
  }

  // 发送交易
  const sendTransaction = async () => {
    const gasPrice = window?.ethereum !== 'undefined' && await window.ethereum.request({
      method: 'eth_gasPrice',
    })
    console.log('---gasPrice', Number(BigInt(gasPrice)) * 21000)
  }

  const watchContractEvent = () => {
    writeContract({
      address: TOKEN_ADDRESS,
      abi: CounterJson.abi,
      functionName: 'inc', // 调用铸造函数
      args: [], // 传入接收地址
    }, {
      onSuccess: (hash) => {
        console.log('交易哈希:', hash);
      },
    });

  }
  const setCount = () => {
    writeContract({
      address: TOKEN_ADDRESS,
      abi: CounterJson.abi,
      functionName: 'onCount', // 调用铸造函数
      args: [1], // 传入接收地址
    }, {
      onSuccess: (hash) => {
        console.log('交易哈希1:', hash);
      },
    });
  }
  async function readCount() {
    const { data } = await refetch();
    console.log(data);
  }


  // // 2. 监听特定条件的 Transfer 事件（例如，只监听转给某个地址）
  // useWatchContractEvent({
  //   address: TOKEN_ADDRESS,
  //   abi: erc20Abi,
  //   eventName: 'Transfer',
  //   // 使用 filters 进行过滤
  //   args: { to: '0x1234567890123456789012345678901234567890' }, // 替换为目标地址
  //   onLogs: (logs) => {
  //     console.log('监听到向特定地址的转账:', logs);
  //   },
  // });

  const safeOnContractFun = () => {

  }


  const signEIP712Message = async () => {
    // 示例：签署一条消息
    const signature = await walletClient?.signMessage({
      account: walletClient?.account, // 从客户端中获取当前账户
      message: 'Hello from my dApp!',
    });
    console.log('签名结果:', signature);
  };
  return (
    <div>
      <div className="mb-30">
        <h2 className="text-blue-500 text-3xl pl-8">一（2）、MetaMask 怎么和 Dapp 交互的？</h2>
        {connectors.map((connector) => (
        <>
          <button
          className="bg-blue-400 pt-2 pb-2 pl-5 pr-5 mt-10"
          key={connector.uid} 
          onClick={() => connect({ connector })}
        >
          通过 {connector.name} 连接
        </button>
        <br/>
        </>
      ))}
        <div className="pb-4 pl-4">
          <Button onClick={requestAccount}>获取钱包账户列表</Button>
        </div>
        <div className="pb-4 pl-4">
          <Button onClick={() => { changeChain('0x7A69') }}>切换到localhost</Button>
          <Button style={{ marginLeft: '10px' }} onClick={() => { changeChain('0xaa36a7') }}>切换到sepolia</Button>
          <Button style={{ marginLeft: '10px' }} onClick={() => { changeChain('0x13882') }}>切换到amoy</Button>
        </div>
        <div className="pb-4 pl-4">
          <Button onClick={sendTransaction}>获取钱包账户列表</Button>
        </div>
        <h2 className="text-blue-500 text-1xl">发送一笔交易</h2>
        <>
          <Transcation />
        </>
      </div>
      <div>
        <h2 className="text-blue-500 text-3xl pl-8 mt-40">二（1）以太坊交易状态追踪实现方案？</h2>
        <EthTxTracker />

        <h2 className="text-blue-500 text-3xl pl-8 mt-40">三（1）怎么监听链上事件？</h2>
        <Button type="primary" onClick={watchContractEvent}>调用合约并触发监听</Button>
        <Button type="primary" onClick={setCount}>修改Count</Button>
        <Button type="primary" onClick={readCount}>查询count</Button>

        <h2 className="text-blue-500 text-3xl pl-8 mt-40">五(4)前端如何安全调用合约</h2>
        <Button type="primary" onClick={safeOnContractFun}>安全调用</Button>


        <h2 className="text-blue-500 text-3xl pl-8 mt-40">八(2)签名消息被篡改咋办</h2>
        <Button type="primary" onClick={signEIP712Message}>结构化签名</Button>
      </div>
    </div>
  );
}