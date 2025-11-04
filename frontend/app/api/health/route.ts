import { NextResponse } from 'next/server';

export async function GET() {
  const backend = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';
  try {
    const response = await fetch(`${backend}/health`);
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json({ status: 'error' }, { status: 503 });
  }
}
