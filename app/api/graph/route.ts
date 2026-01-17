import { NextRequest, NextResponse } from 'next/server';
import { request } from 'graphql-request';

const GRAPHQL_ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || '';
// GraphQL 查询
const GET_MESSAGES_QUERY = `
  query GetMessages($first: Int = 10, $skip: Int = 0) {
    messages(
      first: $first
      skip: $skip
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      messageId
      sender
      content
      timestamp
      totalTips
      tips(first: 5) {
        tipper
        amount
      }
      transactionHash
    }
    stats(id: "global-stats") {
      totalMessages
      totalTips
      uniqueSenders
    }
  }
`;
const headers = { Authorization: 'Bearer {api-key}' }

// 监听智能合约事件的服务
export async function GET(requests: NextRequest) {
    try {
        const data = await request(GRAPHQL_ENDPOINT, GET_MESSAGES_QUERY, {
            first: 20,
            skip: 0,
        }, headers);

        return NextResponse.json({
            success: true,
            data
        });

    } catch (error: any) {
        console.error('事件监听失败:', error);
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        );
    }
}