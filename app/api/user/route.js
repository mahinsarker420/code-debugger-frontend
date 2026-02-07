import { NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8000";

export async function GET(req) {
  return NextResponse.json({ message: "User API endpoint. Use POST for operations." });
}
