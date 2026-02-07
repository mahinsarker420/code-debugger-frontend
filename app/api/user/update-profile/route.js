import { NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8000";

export async function POST(req) {
  try {
    const body = await req.json();
    const authHeader = req.headers.get("authorization");
    
    if (!authHeader) {
      return NextResponse.json({ error: "Missing authorization header" }, { status: 401 });
    }

    const headers = {
      "Content-Type": "application/json",
      "Authorization": authHeader
    };

    const backendUrl = `${BASE_URL}/api/user/update-profile`;
    console.log(`[Update Profile] Proxying to: ${backendUrl}`);
    console.log(`[Update Profile] Body:`, body);

    const response = await fetch(backendUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));
    
    console.log(`[Update Profile] Backend response: ${response.status}`, data);

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(`[Update Profile Error]:`, error.message);
    return NextResponse.json(
      { error: "Internal server error", detail: error.message },
      { status: 500 }
    );
  }
}
