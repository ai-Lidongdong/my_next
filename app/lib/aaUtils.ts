// lib/aaUtils.ts
import { encodeFunctionData, toHex, signatureToHex, encodePacked } from 'viem';

// UserOperation结构（ERC-4337标准）
export interface UserOperation {
  sender: string;           // 账户合约地址
  nonce: number;           // 防止重放
  initCode: string;        // 初始化代码（创建账户时用）
  callData: string;        // 执行数据
  callGasLimit: number;    // 调用Gas限制
  verificationGasLimit: number; // 验证Gas限制
  preVerificationGas: number;   // 预验证Gas
  maxFeePerGas: number;    // 最大每Gas费用
  maxPriorityFeePerGas: number; // 最大优先费
  paymasterAndData: string; // Paymaster数据
  signature: string;       // 签名
}
const packedUserOpData = encodePacked(
  ['uint8', 'address'],          // 类型：uint8 (操作码) 和 address
  [1, '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266']           // 数据：操作码 1 和 新所有者地址
);
// 构造初始化恢复的UserOperation
export async function createRecoveryUserOp(
  accountAddress: string,
): Promise<{
  userOp: UserOperation,
  userOpHash: string
}> {
  // 编码调用数据：调用initiateRecovery函数
  const callData = encodeFunctionData({
    // 注意：这里的 ABI 定义需要与合约中的 executeUserOp 函数签名严格匹配
    abi: [{
      name: 'executeUserOp',
      type: 'function',
      stateMutability: 'nonpayable',
      inputs: [
        { name: 'userOpData', type: 'bytes' },
        { name: 'userOpHash', type: 'bytes32' },
        { name: 'beneficiary', type: 'address' }, // 请注意参数名是否与你的合约一致
        { name: 'context', type: 'uint256' }
      ],
      outputs: []
    }],
    functionName: 'executeUserOp',
    args: [
      packedUserOpData, // 编码好的内部命令（操作码+地址）
      '0x0000000000000000000000000000000000000000000000000000000000000000', // userOpHash 占位符
      '0x0000000000000000000000000000000000000000', // beneficiary 占位符（可改为你的Bundler地址）
      BigInt(0) // context 参数，使用 bigint 类型 (0n)
    ]
  });


  const userOp: UserOperation = {
    sender: accountAddress,
    nonce: Number((await getNonce(accountAddress))), // 需要实现获取nonce的函数
    initCode: '0x', // 已有账户，不需要初始化代码
    callData,
    callGasLimit: 100000,
    verificationGasLimit: 100000,
    preVerificationGas: 21000,
    maxFeePerGas: 1000000000, // 1 Gwei
    maxPriorityFeePerGas: 1000000000,
    paymasterAndData: '0x', // 无Paymaster
    signature: '0x' // 先留空，后续签名
  };

  // 计算UserOperation哈希并签名
  const userOpHash = await UserOpHashFetcher(userOp);



  return {
    userOp,
    userOpHash
  };
}

// 获取UserOperation哈希
// async function getUserOpHash(userOp: UserOperation): Promise<string> {
//   // 实际实现应遵循ERC-4337的哈希计算规则
//   const packedData = encodeFunctionData({
//     abi: [{ type: 'tuple', components: [
//       { name: 'sender', type: 'address' },
//       { name: 'nonce', type: 'uint256' },
//       { name: 'initCode', type: 'bytes' },
//       { name: 'callData', type: 'bytes' },
//       { name: 'callGasLimit', type: 'uint256' },
//       { name: 'verificationGasLimit', type: 'uint256' },
//       { name: 'preVerificationGas', type: 'uint256' },
//       { name: 'maxFeePerGas', type: 'uint256' },
//       { name: 'maxPriorityFeePerGas', type: 'uint256' },
//       { name: 'paymasterAndData', type: 'bytes' },
//     ]}],
//     functionName: '',
//     args: [{
//       sender: userOp.sender as `0x${string}`,
//       nonce: userOp.nonce,
//       initCode: userOp.initCode as `0x${string}`,
//       callData: userOp.callData as `0x${string}`,
//       callGasLimit: userOp.callGasLimit,
//       verificationGasLimit: userOp.verificationGasLimit,
//       preVerificationGas: userOp.preVerificationGas,
//       maxFeePerGas: userOp.maxFeePerGas,
//       maxPriorityFeePerGas: userOp.maxPriorityFeePerGas,
//       paymasterAndData: userOp.paymasterAndData as `0x${string}`,
//     }]
//   });

//   // 简化版哈希计算，实际应包含chainId和entryPoint地址
//   return `0x${Buffer.from(packedData.slice(2), 'hex')
//     .toString('hex')}`;
// }

async function UserOpHashFetcher(userOp: UserOperation) {
  console.log('开始处理')
  const onHashRes = await fetch('/api/onHash', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userOp }),
  });
  const result = await onHashRes.json();
  console.log('result', result);
  const { userOpHash } = result;
  return userOpHash
}
// 签名UserOperation哈希
async function signUserOpHash(hash: string, signer: any): Promise<string> {
  // 使用钱包签名
  const signature = await signer.signMessage({ message: hash });
  return signatureToHex(signature);
}

// 获取账户nonce（简化实现）
async function getNonce(accountAddress: string): Promise<bigint> {
  // 实际应从EntryPoint合约获取
  return BigInt(0);
}