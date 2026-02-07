"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("processing");

  useEffect(() => {
    const token = searchParams.get("access_token");
    const userInfoParam = searchParams.get("user_info");
    
    if (token) {
      try {
        // Store the access token
        localStorage.setItem("auth_token", token);
        
        // Also store in cookie for server-side middleware
        document.cookie = `auth_token=${token}; path=/; max-age=2592000; samesite=lax`;
        
        // If user_info is provided in the URL, use it directly
        if (userInfoParam) {
          const userData = JSON.parse(decodeURIComponent(userInfoParam));
          localStorage.setItem("user_data", JSON.stringify(userData));
        } else {
          // Fallback: Decode token to get user info from JWT payload
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          
          const payload = JSON.parse(jsonPayload);
          
          // Store user data from JWT payload
          const userData = {
            id: payload.user_id,
            email: payload.user_email,
            username: payload.username || payload.user_email?.split("@")[0] || "user"
          };
          localStorage.setItem("user_data", JSON.stringify(userData));
        }
        
        setStatus("success");
        
        // Redirect to dashboard after 1 second
        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      } catch (error) {
        console.error("Error processing Google login:", error);
        setStatus("error");
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    } else {
      setStatus("error");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="max-w-md w-full text-center space-y-6">
        {status === "processing" && (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500 mx-auto"></div>
            <h2 className="text-2xl font-bold text-white">Processing Google Login...</h2>
            <p className="text-gray-400">Please wait while we sign you in</p>
          </>
        )}
        
        {status === "success" && (
          <>
            <div className="text-green-500 text-6xl">✓</div>
            <h2 className="text-2xl font-bold text-white">Login Successful!</h2>
            <p className="text-gray-400">Redirecting to home page...</p>
          </>
        )}
        
        {status === "error" && (
          <>
            <div className="text-red-500 text-6xl">✗</div>
            <h2 className="text-2xl font-bold text-white">Login Failed</h2>
            <p className="text-gray-400">Redirecting to login page...</p>
          </>
        )}
      </div>
    </div>
  );
}
