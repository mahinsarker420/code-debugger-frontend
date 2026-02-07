"use client";

import { useState, useEffect } from "react";

export default function HealthCheckPage() {
  const [frontendStatus, setFrontendStatus] = useState("checking");
  const [backendStatus, setBackendStatus] = useState("checking");
  const [backendUrl, setBackendUrl] = useState("http://localhost:8000");
  const [details, setDetails] = useState("");

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setFrontendStatus("✅ Running on port 3000");
    
    try {
      const response = await fetch(`${backendUrl}/`);
      if (response.ok) {
        const data = await response.json();
        setBackendStatus("✅ Running on port 8000");
        setDetails(`Backend: ${JSON.stringify(data, null, 2)}`);
      } else {
        setBackendStatus(`❌ Error: ${response.status}`);
        setDetails(`Backend returned status: ${response.status}`);
      }
    } catch (error) {
      setBackendStatus("❌ Cannot reach backend");
      setDetails(`Error: ${error.message}\n\nMake sure:\n1. Backend is running on port 8000\n2. Run: python -m uvicorn app.main:app --reload\n3. Check CORS settings in backend`);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "monospace" }}>
      <h1>🔍 Frontend & Backend Health Check</h1>
      
      <div style={{ 
        marginTop: "20px",
        padding: "15px",
        border: "1px solid #ddd",
        borderRadius: "5px",
        backgroundColor: "#f5f5f5"
      }}>
        <h2>Frontend Status</h2>
        <p style={{ fontSize: "16px" }}>{frontendStatus}</p>
      </div>

      <div style={{ 
        marginTop: "20px",
        padding: "15px",
        border: "1px solid #ddd",
        borderRadius: "5px",
        backgroundColor: "#f5f5f5"
      }}>
        <h2>Backend Status</h2>
        <p style={{ fontSize: "16px" }}>{backendStatus}</p>
        <p style={{ marginTop: "10px", whiteSpace: "pre-wrap", fontSize: "12px" }}>
          {details}
        </p>
      </div>

      <button 
        onClick={checkStatus}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "14px"
        }}
      >
        🔄 Recheck Status
      </button>

      <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#fff3cd", borderRadius: "5px" }}>
        <h3>How to Start Services:</h3>
        <p><strong>Backend (Terminal 1):</strong></p>
        <code>cd debugger-backend && python -m uvicorn app.main:app --reload</code>
        
        <p style={{ marginTop: "10px" }}><strong>Frontend (Terminal 2):</strong></p>
        <code>cd debugger-ui && npm run dev</code>

        <p style={{ marginTop: "10px" }}><strong>Then visit:</strong></p>
        <code>http://localhost:3000</code>
      </div>
    </div>
  );
}
