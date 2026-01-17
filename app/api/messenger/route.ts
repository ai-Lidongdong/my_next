import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';
import MessengerAbi from '../../abi/MessengerModule#Messenger.json';
import { MESSENGER_CONTRACT_ADDRESS } from '../../constants';
import { sepolia } from 'wagmi/chains';


export async function POST(request: NextRequest) {
    // 2. 创建Viem公共客户端以读取链上数据
    const client = createPublicClient({
        chain: sepolia,
        transport: http()
    });
    // 3. 调用NFT合约的 balanceOf 方法
    const messageCount = await client.readContract({
        address: MESSENGER_CONTRACT_ADDRESS,
        abi: MessengerAbi.abi,
        functionName: 'getMessageCount',
        args: []
    });

    return NextResponse.json({
        messageCount: Number(messageCount)
    });
}