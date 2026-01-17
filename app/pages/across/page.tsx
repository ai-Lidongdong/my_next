'use client';
import { Button } from 'antd';
import { useEffect, useState } from 'react';
import { useWriteContract, usePublicClient, useReadContract } from 'wagmi';
import { useSIWEStatus } from '@/app/hooks/useSIWEStatus';
import sourceNftAbi from '../../abi/SourceNftModule#SourceNft.json'
import lockAndRelaseAbi from '../../abi/NFTPoolLockAndReleaseModule#NFTPoolLockAndRelease.json'
import wrappedNtAbi from '../../abi/WrappedNftModule#WrappedNft.json'
import nftPoolBurnMintAbi from '../../abi/NFTPoolBurnAndMintModule#NFTPoolBurnAndMint.json'

const NFT_CONTRACT_ADDRESS = '0x788D3d3A01c7995B915FEfeBf660AC8134c12705';
const LOCKANDSEND_CONTRACT_ADDRESS = '0xd3E8ed135E4e8867A945354d3026335540F9f9AF';
const WRAPPED_NFT_CONTRACT_ADDRESS = '0x6493b48607672121D52470F8353327eB91e3d46b';
const NFT_POOL_BURN_AND_MINT_CONTRACT_ADDRESS = '0x9BD46c0219240d7b69Bfdc21eC808C3FB5FA5071';
const sepoliaChainSelector = '16015286601757825753';
const amoyChainSelector = '16281711391670634445';
const tokenId = BigInt(1);

export default function App() {
    const { isAuthenticated, user, isLoading: authLoading } = useSIWEStatus();
    console.log('--user', user);
    const {
        writeContract,
        data: hash,
        isPending: isWriting,
        error: writeError
    } = useWriteContract();
    const { address } = user || {};

    const {
        data,
        isLoading,
        isError,
        error,
        isSuccess,
        isFetching,
        refetch,
    } = useReadContract({
        abi: sourceNftAbi.abi,
        address: NFT_CONTRACT_ADDRESS,
        functionName: 'balanceOf',
        args: [address]
    })
  console.log('--data', data)
    const mintNft = () =>{
        console.log('---address', address)
        writeContract({
            address: NFT_CONTRACT_ADDRESS,
            abi: sourceNftAbi.abi,
            functionName: 'safeMint', // 调用铸造函数
            args: [address], // 传入接收地址
        }, {
            onSuccess: (hash: `0x${string}`) => {
                console.log('--hash', hash)
            },
        });
    }


    const onApprove = () =>{
        writeContract({
            address: NFT_CONTRACT_ADDRESS,
            abi: sourceNftAbi.abi,
            functionName: 'approve', // 调用铸造函数
            args: [LOCKANDSEND_CONTRACT_ADDRESS, tokenId], // 传入接收地址
        });
    }
    const lockAndRelase = async () => {
        const firstAccount = address
        console.log('firstAccount', firstAccount)
        const id = await writeContract({
            address: LOCKANDSEND_CONTRACT_ADDRESS,
            abi: lockAndRelaseAbi.abi,
            functionName: 'lockAndSendNft', // 调用铸造函数
            args: [
                tokenId,
                firstAccount,
                amoyChainSelector,
                NFT_POOL_BURN_AND_MINT_CONTRACT_ADDRESS

            ], // 传入接收地址
        }, {
            onSuccess: (hash: `0x${string}`) => {
                console.log('--hash', hash)
            },
        });
        console.log('---id', id)
    }

    const burnAndMintNft = async() =>{
        const firstAccount = address
        console.log('firstAccount', firstAccount)
        const id = await writeContract({
            address: NFT_POOL_BURN_AND_MINT_CONTRACT_ADDRESS,
            abi: nftPoolBurnMintAbi.abi,
            functionName: 'burnAndSecondNFT', // 调用铸造函数
            args: [
                tokenId,
                firstAccount,
                sepoliaChainSelector,
                NFT_POOL_BURN_AND_MINT_CONTRACT_ADDRESS

            ], // 传入接收地址
        });
        console.log('---id', id)

    }
    return (
        <div className="space-y-2">
            <Button type='primary' onClick={mintNft}>sourceNfft铸造代币</Button>
            <Button type='primary' onClick={onApprove}>onApprove</Button>
            <Button type='primary' onClick={lockAndRelase}>LockAndRelase</Button>
            <div className="mt-40">
            <Button type='primary' onClick={burnAndMintNft}></Button>
            </div>
        </div>
    );
}