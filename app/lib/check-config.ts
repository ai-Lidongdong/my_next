// 运行: node check-config.js

async function checkConfig() {
  console.log("🔍 检查本地 Bundler 配置...\n")
  
  // 1. 检查 Bundler 是否在线
  try {
    const response = await fetch('http://localhost:4337', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'eth_chainId',
        params: [],
        id: 1
      })
    })
    
    const result = await response.json()
    console.log(`✅ Bundler 在线 (Chain ID: ${result.result})`)
  } catch (error) {
    console.log("   请运行: docker run -p 4337:4337 ...")
  }
  
  // 2. 检查 EntryPoint 支持
  try {
    const response = await fetch('http://localhost:4337', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'eth_supportedEntryPoints',
        params: [],
        id: 2
      })
    })
    
    const result = await response.json()
    console.log(`✅ Bundler 支持的 EntryPoint: ${JSON.stringify(result.result)}`)
  } catch (error) {
    console.log(`❌ 无法获取 EntryPoint 列表: ${error}`)
  }
  
  // 3. 检查 Hardhat 节点
  try {
    const response = await fetch('http://localhost:8545', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'eth_getCode',
        params: ['0x5FbDB2315678afecb367f032d93F642f64180aa3', 'latest'],
        id: 3
      })
    })
    
    const result = await response.json()
    const codeLength = result.result.length
    console.log(`✅ EntryPoint 合约代码长度: ${codeLength} (${codeLength > 2 ? '✅ 已部署' : '❌ 未部署'})`)
  } catch (error) {
    console.log(`❌ Hardhat 节点无法连接: ${error}`)
    console.log("   请运行: npx hardhat node")
  }
}

checkConfig()

