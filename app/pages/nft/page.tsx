'use client';
import { useEffect, useState } from 'react';
import { useWriteContract, usePublicClient, useReadContract } from 'wagmi';
import SiweNavBar from '@/app/components/SiweNavBar'
import MyNFTJson from '../../abi/MyNFTModule#MyNFT.json';
import { useSIWEStatus } from '@/app/hooks/useSIWEStatus';
import { NFT_CONTRACT_ADDRESS } from '@/app/constants';
import { localChain } from '@/app/wagmi/config';

const cid = 'bafkreifnyhgkm64jz562h5trw5fqkpujvafsfvxhu2bvpd5py4rymo5cci';
type NftMetadataList =  {
  tokenId: string | number,
  metadata: any
}

export default function App() {
    const { isAuthenticated, user, isLoading: authLoading } = useSIWEStatus();
    const {
        writeContract,
        data: hash,
        isPending: isWriting,
        error: writeError
    } = useWriteContract();
    
    const [nftCheck, setNftCheck] = useState<{
        loading: boolean;
        hasNFT: boolean | null;
        nfts?: NftMetadataList[],
        balance?: number;
    }>({ loading: false, hasNFT: null });
      const publicClient = usePublicClient({
        chainId: localChain.id
      });
    const [txStatus, setTxStatus] = useState('idle');

    // 检查NFT持有状态
    const checkNFTOwnership = async () => {
        if (!user?.address) return;
        setNftCheck({ loading: true, hasNFT: null });
        try {
            const res = await fetch('/api/check-nft');
            const data = await res.json();
            setNftCheck({ loading: false, hasNFT: data.hasNFT, balance: data.balance , nfts: data.nfts});


        } catch (error) {
            console.error('检查NFT失败:', error);
            setNftCheck({ loading: false, hasNFT: false });
        }
    };
    useEffect(() => {
        if (isAuthenticated && user) {
            checkNFTOwnership();
        }
    }, [isAuthenticated, user]);



    const onCreateNft = async () => {
        writeContract({
            address: NFT_CONTRACT_ADDRESS,
            abi: MyNFTJson.abi,
            functionName: 'safeMintToAddress', // 调用铸造函数
            args: ['0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266', `ipfs://${cid}`], // 传入接收地址
        }, {
            onSuccess: (hash: `0x${string}`) => {
                trackTransaction(hash);
            },
        });
    }

  // 核心：追踪交易状态（推荐实时监听方案）
  const trackTransaction = async (hash: `0x${string}`) => {
    if (!publicClient) return;
    // 超时保护（5分钟），避免无限等待
    const timeoutTimer = setTimeout(() => {
      if (txStatus === 'pending') {
        setTxStatus('timeout');
        console.log('交易等待超时，请手动在区块浏览器查询');
      }
    }, 5 * 60 * 1000);

    try {
      // viem 实时监听交易收据（交易上链后立即触发） // waitForTransactionReceipt
      const watchData = await publicClient.waitForTransactionReceipt({
        hash,
      }) || {};
      console.log('watchData', watchData);
      const{ status } = watchData
      if(status === 'success') {
        checkNFTOwnership()
      }
    } catch (err: any) {
      console.log('err', err);
      clearTimeout(timeoutTimer);
      setTxStatus('failed');
      console.log(`追踪异常：${err.message}`);
    }
  };
    return (
        <div className="space-y-2">
            <SiweNavBar />
            <button className="px-4 py-4 bg-blue-500 rounded-lg" onClick={onCreateNft}>创建nft</button>
            <div className="mt-30">
                <h2 className="text-2xl text-blue-400">NFT列表</h2>
                {
                    nftCheck?.nfts?.map((item, i)=>{
                        const { metadata } = item;
                        return (
                            <div key={i}>
                                <h3>{metadata.name}</h3>
                                <img className="w-30 h-30" src={metadata.image}/>
                                <p>{metadata.description}</p>
                            </div>
                        )
                    })
                }
            </div>
        </div>
    );
}