const WALLET_ACCOUNS: any = {
    '11155111': [
        {
            account: "0x0b45b5157ed10e44833de67199d8565e28c2fc6e",
        },
        {
            account: "0xda2bf82ecd9899cd38c3c74a22f55a58ff944f63",
        }
    ],
    '31337': [
        {
            account: '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
            privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
        },
        {
            account: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
            privateKey: '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d',
        },
        {
            account: '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
            privateKey: '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a',
        },
        {
            account: '0x15d34aaf54267db7d7c367839aaf71a00a2c6a65',
            privateKey: '0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a',
        }
    ]
};

const NFT_CONTRACT_ADDRESS = '0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9';
const ENTRYPOINT_CONTRACT_ADDRESS = '0xa85233c63b9ee964add6f2cffe00fd84eb32338f'; // 0xc6e7DF5E7b4f2A278906862b61205850344D4e7d
const SOCIAL_RECOVERY_ACCOUNT_CONTRACT_ADDERSS  = '0x59b670e9fA9D0A427751Af201D676719a970857b';
const MESSENGER_CONTRACT_ADDRESS  = '0x3b276484b9b4A0418B244E4737a06dbb93aabED6'

const IPFS_GATEWAY = 'https://tan-capable-tiger-275.mypinata.cloud/ipfs/'; // pinata ipfs 地址

export {
    WALLET_ACCOUNS,
    NFT_CONTRACT_ADDRESS,
    IPFS_GATEWAY,
    ENTRYPOINT_CONTRACT_ADDRESS,
    SOCIAL_RECOVERY_ACCOUNT_CONTRACT_ADDERSS,
    MESSENGER_CONTRACT_ADDRESS
}