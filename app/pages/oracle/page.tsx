'use client';
import { useState } from 'react';
import { useWriteContract, usePublicClient, useReadContract } from 'wagmi';
import { parseEther, toHex } from 'viem';
import oracleAbi from '../../abi/OracleModule#Oracle.json';
import feedsDataAbi from '../../abi/FeedsDataModule#FeedsData.json';
import feedsAbi from '../../abi/FeedsModule#Feeds.json';

const ORACLE_CONTRACT_ADDRESS = '0xdE90078C5791f2a86A12877c10a6447F929D80b4';
const FEEDS_DATA_CONTRACT_ADDRESS = '0xdE90078C5791f2a86A12877c10a6447F929D80b4';
const FEEDS_CONTRACT_ADDRESS = '0x6F2435FA423F9a3a7d49eD07248a6Dd1b855437E';

const BTC_USDC = '0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43';
const BTC_ETH = '0x5fb1616F78dA7aFC9FF79e0371741a747D2a7F22';
const ETH_BENIT = '0xceA6Aa74E6A86a7f85B571Ce1C34f1A60B77CD29'

export default function Transcation() {
  const { writeContract } = useWriteContract();
    const {
        data: usdc,        // 查询结果，即 x 的值
        refetch,
    } = useReadContract({
        address: FEEDS_CONTRACT_ADDRESS,
        abi: feedsAbi.abi,
        functionName: 'getChainlinkDataFeedLatestAnswer',
        args: [BTC_USDC]
    });
    const {
        data: ethBenfit      // 查询结果，即 x 的值
    } = useReadContract({
        address: FEEDS_CONTRACT_ADDRESS,
        abi: feedsAbi.abi,
        functionName: 'getChainlinkDataFeedLatestAnswer',
        args: [ETH_BENIT]
    });
    const {
        data: eth      // 查询结果，即 x 的值
    } = useReadContract({
        address: FEEDS_CONTRACT_ADDRESS,
        abi: feedsAbi.abi,
        functionName: 'getChainlinkDataFeedLatestAnswer',
        args: [BTC_ETH]
    });
    console.log('--usdc', usdc)
    console.log('--eth', eth)
    console.log('--ethBenfit', ethBenfit)
    const onSetBtcToUsdcInstance = ()=> {
            writeContract({
                address: FEEDS_CONTRACT_ADDRESS,
                abi: feedsAbi.abi,
                functionName: 'setChainlinkDataFeedAggregator', // 调用铸造函数
                args: [BTC_USDC],
            }, {
                onSuccess: (onHash) => {
                    console.log('onHash', onHash);
                }
            });
    }

    const onSetBtcToEthInstance = () =>{
            writeContract({
                address: FEEDS_CONTRACT_ADDRESS,
                abi: feedsAbi.abi,
                functionName: 'setChainlinkDataFeedAggregator', // 调用铸造函数
                args: [BTC_USDC],
            }, {
                onSuccess: (onHash) => {
                    console.log('onHash', onHash);
                }
            });
    }
    const onBenfit = () =>{
            writeContract({
                address: FEEDS_CONTRACT_ADDRESS,
                abi: feedsAbi.abi,
                functionName: 'setChainlinkDataFeedAggregator', // 调用铸造函数
                args: [ETH_BENIT],
            }, {
                onSuccess: (onHash) => {
                    console.log('onHash', onHash);
                }
            });
    }
    return (
        <div className="p-6 border rounded-lg">
            <h2 className="text-xl font-bold mb-4">原生 sendTransaction 方式</h2>
            <button className="bg-blue-500 p-4 mr-10" onClick={onSetBtcToUsdcInstance}>设置btc兑usdc 汇率</button>
            <button className="bg-blue-500 p-4 mr-10" onClick={onSetBtcToEthInstance}>设置btc兑eth 汇率</button>

            <button className="bg-blue-500 p-4 mr-10" onClick={onBenfit}>30 天 ETH 年化收益率</button>
        </div>
    )
}
