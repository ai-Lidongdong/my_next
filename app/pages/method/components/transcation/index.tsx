import { useState } from 'react'
// import { ethers } from 'ethers'
import { parseEther, toHex } from 'viem';
// 0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266

export default function Transcation() {
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [txHash, setTxHash] = useState('')
  const [error, setError] = useState('')

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!window.ethereum) {
      setError('请安装 MetaMask')
      return
    }

    if (!toAddress || !amount) {
      setError('请填写完整信息')
      return
    }

    try {
      setIsLoading(true)
      setError('')

      // 1. 请求账户连接
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })
      const from = accounts[0]

      // 2. 获取当前网络 Gas 价格
      const gasPrice = await window.ethereum.request({
        method: 'eth_gasPrice',
      })

      // 3. 构建交易参数
      const params = [{
        from,
        to: toAddress,
        value: toHex(parseEther(amount)), // parseEther转为 BigInt，toHex转为 十六进制字符串
        gas: '0x5208', // 21000 in hex
        gasPrice,
      }]

      // 4. 发送原生交易
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params,
      })

      setTxHash(txHash)
      
      // 5. 等待交易确认（可选轮询）
      await waitForTransaction(txHash)

    } catch (err: any) {
      setError(err.message || '交易失败')
    } finally {
      setIsLoading(false)
    }
  }

  // 轮询等待交易确认
  const waitForTransaction = async (hash: string) => {
    return new Promise<void>((resolve, reject) => {
      const checkInterval = setInterval(async () => {
        try {
          const receipt = await window.ethereum.request({
            method: 'eth_getTransactionReceipt',
            params: [hash],
          })
          
          if (receipt) {
            clearInterval(checkInterval)
            if (receipt.status === '0x1') {
              resolve()
            } else {
              reject(new Error('交易失败'))
            }
          }
        } catch (err) {
          clearInterval(checkInterval)
          reject(err)
        }
      }, 2000) // 每2秒检查一次
    })
  }

  return (
    <div className="p-6 border rounded-lg">
      <h2 className="text-xl font-bold mb-4">原生 sendTransaction 方式</h2>
      
      <form onSubmit={handleSend} className="space-y-4">
        {/* 表单输入与上面相同 */}
        <div>
          <label className="block text-sm font-medium mb-1">
            接收地址
          </label>
          <input
            type="text"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="0x..."
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">
            金额 (ETH)
          </label>
          <input
            type="number"
            step="0.001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="0.1"
          />
        </div>
        
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2 px-4 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
        >
          {isLoading ? '发送中...' : '发送交易'}
        </button>
      </form>

      {/* 状态显示 */}
      <div className="mt-4 space-y-2">
        {isLoading && <p>🔄 交易处理中...</p>}
        {txHash && (
          <p className="text-green-600">
            ✅ 交易成功！哈希: {txHash.slice(0, 10)}...
          </p>
        )}
        {error && <p className="text-red-600">❌ 错误: {error}</p>}
      </div>
    </div>
  )
}
