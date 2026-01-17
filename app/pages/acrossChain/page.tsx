'use client';
import { useState, useMemo } from 'react';
import { Button } from 'antd';
import { useWriteContract, useReadContract } from 'wagmi';
import sendMessageAbi from '../../abi/SendMessageModule#SendMessage.json';
import receiveMessageAbi from '../../abi/ReceiveMessageModule#ReceiveMessage.json';

const SEND_MESSAGE_CONTTRACT_ADDRESS = '0x8899A7D32A11c07a4e64AAb404364Ceb5829A877'; // sepolia contract
const RECEIVE_MESSAGE_CONTRACT_ADDRESS = '0x5cBc7a8D9429B70B99A1E87d38883E17074A9a80';  // amoy contarct
const SEPOLIA_SELECTOR = '16015286601757825753'
const AMOY_SLECTOR = '16281711391670634445'

export default function App() {
    const {
        writeContract,
        data: hash,
        isPending: isWriting,
        error: writeError
    } = useWriteContract();
    const [sendMessageText, setSendMessageText] = useState<string>('');

    const {
        data = [],        // 查询结果，即 x 的值
        isLoading, // 新增：读取加载状态
        isError, // 新增：读取错误状态
    } = useReadContract({
        address: RECEIVE_MESSAGE_CONTRACT_ADDRESS,
        abi: receiveMessageAbi.abi,
        functionName: 'getLastReceivedMessageDetails',
        args: []
    });

    const messageDetail = useMemo(() => {
        // 1. 首先检查 data 是否存在，并且是一个数组
        // 2. 根据你的ABI，确认 `getLastReceivedMessageDetails` 返回的数组结构
        // 3. 这里假设第二个元素是消息文本，请根据你的合约实际情况调整
        if (Array.isArray(data) && data.length > 1) {
            return data[1];
        }
        // 如果数据不满足条件，返回一个安全的默认值（如空字符串）
        return '';
    }, [data]);
    /* 选择跨链目标链
    */
    const onAllowlistDestinationChain = () => {
        writeContract({
            address: SEND_MESSAGE_CONTTRACT_ADDRESS,
            abi: sendMessageAbi.abi,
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

    /* 发送消息
    入参
    uint64 _destinationChainSelector,
    address _receiver,
    string calldata _text
    */
    const onSendMessage = async () => {
        const messageId = await writeContract({
            address: SEND_MESSAGE_CONTTRACT_ADDRESS,
            abi: sendMessageAbi.abi,
            functionName: 'sendMessagePayLINK', // 调用铸造函数
            args: [
                AMOY_SLECTOR,
                RECEIVE_MESSAGE_CONTRACT_ADDRESS,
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

    const onAllowlistSourceChain = async () => {
        await writeContract({
            address: RECEIVE_MESSAGE_CONTRACT_ADDRESS,
            abi: receiveMessageAbi.abi,
            functionName: 'allowlistSourceChain', // 调用铸造函数
            args: [
                SEPOLIA_SELECTOR,
                true,
            ],
        }, {
            onSuccess: (onHash) => {
                console.log('onHash', onHash)
            }
        });
    }
    const onAllowlistSender = async () => {
        await writeContract({
            address: RECEIVE_MESSAGE_CONTRACT_ADDRESS,
            abi: receiveMessageAbi.abi,
            functionName: 'allowlistSender', // 调用铸造函数
            args: [
                SEND_MESSAGE_CONTTRACT_ADDRESS,
                true,
            ],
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
                <h2>Send Message</h2>
                <Button onClick={onAllowlistDestinationChain}>allowlistDestinationChain</Button>
                <br />
                <input style={{
                    width: 200, border: 'solid 1px red',
                    background: '#fff', color: '#000',
                    marginRight: '20px', borderRadius: '4px'
                }}
                    onChange={onInputText} />
                <Button type='primary' onClick={onSendMessage}>onSendMessage</Button>
            </div>
            <div className="mt-40">
                <h2>Receive Message</h2>
                <div>获得消息：{messageDetail}</div>
                <Button onClick={onAllowlistSourceChain}>allowlistSourceChain</Button>
                <br />
                <Button onClick={onAllowlistSender}>allowlistSender</Button>
                <br />
            </div>
        </div>
    );
}