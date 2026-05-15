import axios from "axios";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { data } = await axios.post('http://localhost:8080/user/register', body);
        return NextResponse.json({ message: 'Registration successful', data: data }, { status: 200 });
    }
    catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ message: 'Registration failed' }, { status: 400 });
    }
}