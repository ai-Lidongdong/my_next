import { NextResponse } from 'next/server';

export async function GET() {
    const message = '这里执行xss攻击脚本';
    console.log('---xss 攻击脚本被执行了----')
    const response = NextResponse.json({ message });
    return response;
}