import { NextRequest, NextResponse } from 'next/server';
// import { useReadContract } from 'wagmi';
import { createPublicClient, http } from 'viem';
import EntryPointAbi from '../../abi/EntryPointModule#SimplifiedEntryPoint.json';
import { ENTRYPOINT_CONTRACT_ADDRESS } from '../../constants';
import { localChain } from '@/app/wagmi/config';


export async function POST(request: NextRequest) {
    // 2. 创建Viem公共客户端以读取链上数据
    const client = createPublicClient({
        chain: localChain,
        transport: http()
    });
    const { userOp } = await request.json();

    // 3. 调用NFT合约的 balanceOf 方法
    const userOpHash = await client.readContract({
        address: ENTRYPOINT_CONTRACT_ADDRESS,
        abi: EntryPointAbi.abi,
        functionName: 'getUserOpHash',
        args: [userOp]
    });

    return NextResponse.json({
        userOpHash
    });
}