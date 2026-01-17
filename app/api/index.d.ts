// 定义会话状态类型
export interface SIWESession {
      siwe: {
        address: `0x${string}`;
        chainId: number;
        issuedAt: string
        expirationTime?: string
      }
}
