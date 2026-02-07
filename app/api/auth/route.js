import { NextResponse } from "next/server";

const BASE_URL = process.env.BACKEND_API_URL || "http://localhost:8000";

async function proxyJson(url, payload, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  try {
    console.log(`[API Request] POST ${url}`);
    console.log(`[Payload]`, payload);
    
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    
    const data = await res.json().catch(() => ({}));
    
    console.log(`[API Response] Status: ${res.status}`);
    console.log(`[Response Data]`, data);
    
    return { res, data };
  } catch (error) {
    console.error(`[API Error] ${url}:`, error.message);
    throw error;
  }
}

function formatError(data, fallback = "Request failed") {
  if (!data) return fallback;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => d?.msg || d?.message || (typeof d === "string" ? d : JSON.stringify(d)))
      .join("; ");
  }
  return data.message || data.error || fallback;
}

export async function POST(req) {
  const action = req.nextUrl.searchParams.get("action");

  if (!action) {
    return NextResponse.json({ error: "Missing action" }, { status: 400 });
  }

  try {
    console.log(`[Auth API] Action: ${action}`);
    
    const body = await req.json();
    console.log(`[Auth API] Request body received`);

    switch (action) {
      case "login": {
        const { loginMethod, identifier, password } = body || {};
        if (!identifier || !password) {
          return NextResponse.json({ error: "Identifier and password are required" }, { status: 400 });
        }

        const payload = {
          password,
          email: loginMethod === "email" ? identifier : undefined,
          username: loginMethod === "username" ? identifier : undefined,
        };

        const { res, data } = await proxyJson(`${BASE_URL}/api/user/login`, payload);
        if (!res.ok) {
          return NextResponse.json({ error: formatError(data, "Login failed") }, { status: res.status });
        }
        return NextResponse.json(data);
      }

      case "register": {
        const { name, email, username, password } = body || {};
        if (!name || !email || !username || !password) {
          return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        const parts = name.trim().split(/\s+/);
        const first_name = parts[0] || "";
        const last_name = parts.slice(1).join(" ") || "-";

        const payload = { first_name, last_name, username, email, password };
        
        console.log("Register payload being sent:", payload);

        const { res, data } = await proxyJson(`${BASE_URL}/api/user/register`, payload);
        
        console.log("Register response status:", res.status);
        console.log("Register response data:", data);
        
        if (!res.ok) {
          return NextResponse.json({ error: formatError(data, "Registration failed") }, { status: res.status });
        }
        return NextResponse.json(data);
      }

      case "reset-request": {
        const email = body?.email?.trim();
        if (!email) {
          return NextResponse.json({ error: "Email is required" }, { status: 400 });
        }

        const { res, data } = await proxyJson(`${BASE_URL}/api/user/forget-password`, { email });
        if (!res.ok) {
          console.warn("Reset request failed", data);
        }
        return NextResponse.json({
          message: "If an account exists for this email, a reset link has been sent.",
        });
      }

      case "reset":
      case "reset-password": {
        const token = body?.token?.trim();
        const password = body?.password;
        const confirmPassword = body?.confirmPassword;

        if (!token || !password || !confirmPassword) {
          return NextResponse.json({ error: "Token, password, and confirmation are required" }, { status: 400 });
        }

        if (password !== confirmPassword) {
          return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
        }

        const { res, data } = await proxyJson(`${BASE_URL}/api/user/reset-password`, {
          token,
          password,
          confirm_password: confirmPassword,
        });

        if (!res.ok) {
          console.warn("Password reset failed", { status: res.status, data });
          return NextResponse.json({ error: formatError(data, "Password reset failed") }, { status: res.status });
        }

        return NextResponse.json({ message: "Password reset successful" });
      }

      case "logout": {
        // Clear auth on client side, backend doesn't need to do anything
        return NextResponse.json({ message: "Logged out successfully" });
      }

      case "change-password": {
        const { current_password, new_password } = body || {};
        if (!current_password || !new_password) {
          return NextResponse.json({ error: "Current password and new password are required" }, { status: 400 });
        }

        const token = req.headers.get("authorization")?.split(" ")[1];
        if (!token) {
          return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        }

        const { res, data } = await proxyJson(`${BASE_URL}/api/user/change-password`, {
          current_password,
          new_password,
        }, token);

        if (!res.ok) {
          return NextResponse.json({ error: formatError(data, "Password change failed") }, { status: res.status });
        }

        return NextResponse.json({ message: "Password changed successfully" });
      }

      default:
        return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
    }
  } catch (error) {
    console.error("[Auth API Error]", error.message);
    console.error("[Stack]", error.stack);
    return NextResponse.json({ 
      error: error.message || "Invalid request",
      details: process.env.NODE_ENV === 'development' ? error.toString() : undefined
    }, { status: 400 });
  }
}
