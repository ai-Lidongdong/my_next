'use client';
import { useWatchContractEvent, useWriteContract, useReadContract, useWalletClient } from 'wagmi';
import { useEffect } from 'react';
import { sepolia } from 'wagmi/chains';
import { request } from 'graphql-request';
import CommentAbi from '../../abi/CommentModule#Comment.json';

import { Button } from 'antd';
const CONTRACT_ADDRESS = '0x46c4F3B49109E13A113F10025Ee177d27dEBb3b9';
const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || '';
const GET_MESSAGES_QUERY = `
  query Comments($first: Int = 10, $skip: Int = 0) {
    comments(
      first: $first
      skip: $skip
    ) {
      id
      textId
      text
      transactionHash
    }
  }
`;
const headers = { Authorization: 'Bearer {api-key}' }

export default function Comment() {
    const { writeContract: postMessage } = useWriteContract()
    const getComment = async () =>{

      const data = await request(GRAPHQL_ENDPOINT, GET_MESSAGES_QUERY, {
        first: 10,
        skip: 0,
      }, headers);
      console.log('result', data)
    }

    useEffect(()=>{
        getComment()
    },[])
    const postComment = () => {
        postMessage({
            address: CONTRACT_ADDRESS as `0x${string}`,
            abi: CommentAbi.abi,
            chainId: sepolia.id, // 明确指定监听 Sepolia 网络上的事件
            functionName: 'postMessage',
            args: ['222333'],
        })
    }

    // 2. 监听合约事件 - 当新事件发生时重新获取数据
    useWatchContractEvent({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CommentAbi.abi,
        chainId: sepolia.id, // 明确指定监听 Sepolia 网络上的事件
        eventName: 'CommentPosted',
        onLogs(logs) {
            console.log('New message posted!', logs);
        },
    })
    return (
        <div>
            <Button onClick={postComment}>提交消息</Button>
        </div>
    );
}