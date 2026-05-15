import axios from 'axios';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data } = await axios.post('http://localhost:8000/user/login', body); // ← 8000 not 8080

    const response = NextResponse.json({ message: 'Login successful', user: data.user }, { status: 200 });

    // Set the token as a secure httpOnly cookie
    response.cookies.set('token', data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Login failed' }, { status: 401 });
  }
}