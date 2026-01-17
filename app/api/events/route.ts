// app/api/events/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseAbiItem } from 'viem';
import { sepolia } from 'viem/chains';

// 监听智能合约事件的服务
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const accountAddress = searchParams.get('account');
  
  if (!accountAddress) {
    return NextResponse.json(
      { error: '缺少账户地址参数' },
      { status: 400 }
    );
  }
  
  try {
    const client = createPublicClient({
      chain: sepolia,
      transport: http()
    });
    
    // 监听恢复相关事件
    const recoveryInitiatedLogs = await client.getLogs({
      address: accountAddress as `0x${string}`,
      event: parseAbiItem('event RecoveryInitiated(address indexed initiator, address indexed newOwner)'),
      fromBlock: 'latest' // 实际应该存储上次检查的区块
    });
    
    const recoveryCompletedLogs = await client.getLogs({
      address: accountAddress as `0x${string}`,
      event: parseAbiItem('event RecoveryCompleted(address indexed newOwner)'),
      fromBlock: 'latest'
    });
    
    const recoveryConfirmedLogs = await client.getLogs({
      address: accountAddress as `0x${string}`,
      event: parseAbiItem('event RecoveryConfirmed(address indexed guardian, address indexed newOwner)'),
      fromBlock: 'latest'
    });
    
    return NextResponse.json({
      success: true,
      events: {
        initiated: recoveryInitiatedLogs,
        completed: recoveryCompletedLogs,
        confirmed: recoveryConfirmedLogs
      }
    });
    
  } catch (error: any) {
    console.error('事件监听失败:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}