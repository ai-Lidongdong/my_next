import { createKernelAccount, createKernelAccountClient } from "@zerodev/sdk"
import { signerToEcdsaValidator } from "@zerodev/ecdsa-validator"
import { http, createPublicClient, createWalletClient, custom } from "viem";
import { getEntryPoint, KERNEL_V3_3_BETA } from '@zerodev/sdk/constants'
import { privateKeyToAccount } from 'viem/accounts'
import { hardhat } from "viem/chains"

// 1. 创建标准的以太坊客户端
const publicClient = createPublicClient({
  chain: hardhat,
  transport: http("http://localhost:8545"),
})

// 2. 获取浏览器钱包客户端（MetaMask）
export const getWalletClient = async () => {
  if (typeof window === "undefined") {
    throw new Error("这个方法只能在浏览器中使用")
  }
  
  if (!window.ethereum) {
    throw new Error("请安装 MetaMask 或其他以太坊钱包")
  }
  
  // 请求账户连接
  await window.ethereum.request({ method: "eth_requestAccounts" })
  
  // 创建 viem 的 WalletClient
  return createWalletClient({
    chain: hardhat,
    transport: custom(window.ethereum),
  })
}

// 3. 创建智能账户和客户端
export const createAAWallet = async () => {
  try {
    console.log("开始创建智能账户...")
    
    // 获取用户的 EOA 钱包
    const walletClient = await getWalletClient();
    const signer = privateKeyToAccount('0x0B45b5157eD10e44833DE67199D8565E28C2fC6E');
    const [address] = await walletClient.getAddresses();
    
    console.log("用户 EOA 地址:", address)
    const entryPoint = getEntryPoint('0.7') // 获取 0.7 版本 EntryPoint 地址
    const kernelVersion = KERNEL_V3_3_BETA

    // ⭐ 关键：创建 ECDSA 验证器 - 正确的参数格式 // process.env.NEXT_PUBLIC_ENTRYPOINT_ADDRESS as `0x${string}`,
    const ecdsaValidator = await signerToEcdsaValidator(publicClient, {
      signer: signer, // 用户的 EOA 钱包
      entryPoint: entryPoint,
      kernelVersion
    })
    
    console.log("验证器创建成功")
    
    // ⭐ 创建智能账户 - 正确的参数格式
    const account = await createKernelAccount(publicClient, {
      plugins: {
        sudo: ecdsaValidator, // 使用验证器
      },
        entryPoint: entryPoint,
        kernelVersion
      // entryPoint
    })
    
    const accountAddress = account.address
    console.log("智能账户创建成功，地址:", accountAddress)
    
    // 检查智能账户余额
    const balance = await publicClient.getBalance({ address: accountAddress })
    console.log(`智能账户余额: ${balance.toString()} wei`)
    
    // ⭐ 创建内核账户客户端 - 正确的参数格式
    const kernelClient = createKernelAccountClient({
      account, // 智能账户
      chain: hardhat,
      bundlerTransport: http("http://localhost:4337"), // 你的本地 Bundler
    })
    
    console.log("内核账户客户端创建成功")
    
    return {
      kernelClient,
      account,
      accountAddress,
      eoaAddress: address,
    }
  } catch (error) {
    console.error("创建智能账户时出错:", error)
    throw error
  }
}