'use client';
import { Button, Input } from 'antd';
import { useEffect, useState } from 'react';
import { useWriteContract, usePublicClient, useReadContract } from 'wagmi';
import { useSIWEStatus } from '@/app/hooks/useSIWEStatus';
import messageTrackerAbi from '../../abi/MessageTrackerModule#MessageTracker.json';
import acknowledgerAbi from '../../abi/AcknowledgerModule#Acknowledger.json';

const MESSAGE_TRACKEER_CONTTRACT_ADDRESS = '0x45b99183ecd30ADB4b34a4c7FE6eB5dEe24452eB'; // sepolia contract
const ACKNOW_LEDGER_CONTRACT_ADDRESS = '0xb8478FeEDfa9de80870270A533Ee5554B9e20122';  // amoy contarct
const SEPOLIA_SELECTOR = '16015286601757825753';
const AMOY_SLECTOR = '16281711391670634445';
let messageDetail = ''

export default function App() {
    const { isAuthenticated, user, isLoading: authLoading } = useSIWEStatus();
    const {
        writeContract,
        data: hash,
        isPending: isWriting,
        error: writeError
    } = useWriteContract();
    const [sendMessageText, setSendMessageText] = useState<string>('');

    const {
        data,        // 查询结果，即 x 的值
        refetch,
    } = useReadContract({
        address: MESSAGE_TRACKEER_CONTTRACT_ADDRESS,
        abi: messageTrackerAbi.abi,
        functionName: 'messagesInfo',
        args: ['0x6cf369fcf9141d1f54fd620bb4644b2d832f04e649087e9f60bd1180264fd62d']
    });
    console.log('------data', data)


    // messageDetail = data[1];
    /* 选择跨链目标链
    */
    const onMessageAllowlistDestinationChain = () => {
        writeContract({
            address: MESSAGE_TRACKEER_CONTTRACT_ADDRESS,
            abi: messageTrackerAbi.abi,
            functionName: 'allowlistDestinationChain', // 调用铸造函数
            args: [
                AMOY_SLECTOR,
                true
            ],
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash);
            }
        });
    }
    /*
    选择amoy可作为源链
    */
    const onMessageAllowlistSourceChain = async () => {
        await writeContract({
            address: MESSAGE_TRACKEER_CONTTRACT_ADDRESS,
            abi: messageTrackerAbi.abi,
            functionName: 'allowlistSourceChain', // 调用铸造函数
            args: [
                AMOY_SLECTOR,
                true,
            ],
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash)
            }
        });
    }

    /* 发送消息
    入参
    uint64 _destinationChainSelector,
    address _receiver,
    string calldata _text
    */
    const onSendMessage = async () => {
        const messageId = await writeContract({
            address: MESSAGE_TRACKEER_CONTTRACT_ADDRESS,
            abi: messageTrackerAbi.abi,
            functionName: 'sendMessagePayLINK', // 调用铸造函数
            args: [
                AMOY_SLECTOR,
                ACKNOW_LEDGER_CONTRACT_ADDRESS,
                sendMessageText
            ],
            gas: BigInt(15000000),
        }, {
            onSuccess: (hash) => {
                console.log('sendMessagePayLINK Hash', hash);
            }
        });
        console.log('messageId', messageId)
    }

    const onMessageAllowlistSender = async () => {
        await writeContract({
            address: MESSAGE_TRACKEER_CONTTRACT_ADDRESS,
            abi: messageTrackerAbi.abi,
            functionName: 'allowlistSender', // 调用铸造函数
            args: [
                ACKNOW_LEDGER_CONTRACT_ADDRESS,
                true,
            ],
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash)
            }
        });
    }
    /*
    ------------------------------------------------合约分界线----------------------------------------------
    */
    const onAllowlistSourceChain = async () => {
        await writeContract({
            address: ACKNOW_LEDGER_CONTRACT_ADDRESS,
            abi: acknowledgerAbi.abi,
            functionName: 'allowlistSourceChain', // 调用铸造函数
            args: [
                SEPOLIA_SELECTOR,
                true,
            ],
            gas: BigInt(15000000),
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash)
            }
        });
    }
    const onAllowlistSender = async () => {
        await writeContract({
            address: ACKNOW_LEDGER_CONTRACT_ADDRESS,
            abi: acknowledgerAbi.abi,
            functionName: 'allowlistSender', // 调用铸造函数
            args: [
                MESSAGE_TRACKEER_CONTTRACT_ADDRESS,
                true,
            ],
            gas: BigInt(15000000),
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash)
            }
        });
    }
    const onAllowlistDestinationChain = async () =>{
        await writeContract({
            address: ACKNOW_LEDGER_CONTRACT_ADDRESS,
            abi: acknowledgerAbi.abi,
            functionName: 'allowlistDestinationChain', // 调用铸造函数
            args: [
                SEPOLIA_SELECTOR,
                true,
            ],
            gas: BigInt(15000000),
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash)
            }
        });

    }

    const onInputText = (e: any) => {
        setSendMessageText(e.target.value)
    }
    return (
        <div className="space-y-2">
            <div>
                <h2>Message Tracker</h2>
                <Button onClick={onMessageAllowlistDestinationChain}>MessageAllowlistDestinationChain</Button>
                <Button onClick={onMessageAllowlistSourceChain}>MessageAllowlistSourceChain</Button>
                <Button onClick={onMessageAllowlistSender}>MessageAllowlistSender</Button>
                <br />
                <input style={{
                    width: 200, border: 'solid 1px red',
                    background: '#fff', color: '#000',
                    marginRight: '20px', borderRadius: '4px' }}
                onChange={onInputText}/>
                <Button type='primary' onClick={onSendMessage}>onSendMessage</Button>
            </div>
            <div className="mt-40">
                <h2>Acknow Ledger</h2>
                <div>获得消息：{messageDetail || ''}</div>
                <Button onClick={onAllowlistSourceChain}>allowlistSourceChain</Button>
                <br />
                <Button onClick={onAllowlistSender}>allowlistSender</Button>
                <br />
                <Button onClick={onAllowlistDestinationChain}>allowlistDestinationChain</Button>
                <br />
            </div>
        </div>
    );
}