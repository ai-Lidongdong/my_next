// app/api/check-nft/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';
import { getSession } from '@/app/lib/session';
import { localChain } from '@/app/wagmi/config';
import { NFT_CONTRACT_ADDRESS } from '@/app/constants';
import type { SIWESession } from '../index.d.ts';
import { fetchNFTMetadata } from '@/app/utils/util';
// 配置：目标NFT合约地址

export async function GET(request: NextRequest) {
    // 1. 验证SIWE会话
    const cookie = request.cookies.get('siwe-session')?.value || '';
    const session = await getSession(cookie) as SIWESession || {};

    if (!session.siwe?.address) {
        return NextResponse.json(
            { error: '未授权' },
            { status: 401 }
        );
    }
    const userAddress = session.siwe.address;

    try {
        // 2. 创建Viem公共客户端以读取链上数据
        const client = createPublicClient({
            chain: localChain,
            transport: http()
        });

        // 3. 调用NFT合约的 balanceOf 方法
        const balance = await client.readContract({
            address: NFT_CONTRACT_ADDRESS,
            abi: [
                {
                    name: 'balanceOf',
                    type: 'function',
                    stateMutability: 'view',
                    inputs: [{ name: 'owner', type: 'address' }],
                    outputs: [{ name: '', type: 'uint256' }]
                }
            ],
            functionName: 'balanceOf',
            args: [userAddress]
        });

        // 4. 返回检查结果 (balance > 0 表示持有)
        const hasNFT = Number(balance) > 0;

        const tokenIdList = [];
        let nfts = null;
        if(hasNFT) {
            for (let i = 0; i < Number(balance); i++) {

                const tokenId = await client.readContract({
                    address: NFT_CONTRACT_ADDRESS,
                    abi: [
                        {
                            name: 'tokenOfOwnerByIndex',
                            type: 'function',
                            stateMutability: '',
                            inputs: [{ name: 'owner', type: 'address' }, { name: 'index', type: 'uint256' }],
                            outputs: [{ name: '', type: 'uint256' }]
                        }
                    ],
                    functionName: 'tokenOfOwnerByIndex',
                    args: [userAddress, i]
                });
                const tokenIdNum = Number(tokenId);
                tokenIdList.push(tokenIdNum);
            }
            nfts = await Promise.all(tokenIdList.map(async (item: string | number) => {
                // const cid = await myNFT?.tokenURI(item);
                const cid = await client.readContract({
                    address: NFT_CONTRACT_ADDRESS,
                    abi: [
                        {
                            name: 'tokenURI',
                            type: 'function',
                            stateMutability: '',
                            inputs: [{ name: 'tokenId', type: 'uint256' }],
                            outputs: [{ name: '', type: 'string' }]
                        }
                    ],
                    functionName: 'tokenURI',
                    args: [item]
                }) as string;

                const metadata: any = await fetchNFTMetadata(cid);
                return {
                    tokenId: item,
                    metadata: metadata
                }
            }))
        }




        return NextResponse.json({
            hasNFT,
            nfts,
            balance: Number(balance),
            userAddress,
            nftContract: NFT_CONTRACT_ADDRESS
        });

    } catch (error) {
        console.error('检查NFT时出错:', error);
        return NextResponse.json(
            { error: '无法验证NFT所有权' },
            { status: 500 }
        );
    }
}