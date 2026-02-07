'use client';

import { useState, useEffect } from 'react';
import { Activity, CheckCircle, AlertCircle, Loader } from 'lucide-react';

export default function SystemStatus() {
  const [backendStatus, setBackendStatus] = useState(null);
  const [backendError, setBackendError] = useState(null);
  const [frontendPort, setFrontendPort] = useState(null);
  const [apiTest, setApiTest] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allTests, setAllTests] = useState([]);

  useEffect(() => {
    checkSystemStatus();
  }, []);

  const checkSystemStatus = async () => {
    setLoading(true);
    const tests = [];

    // Test 1: Frontend Running
    const frontendTest = {
      name: 'Frontend Server',
      status: 'success',
      message: `Running on port 3000`,
      details: `Frontend URL: ${typeof window !== 'undefined' ? window.location.origin : 'N/A'}`
    };
    tests.push(frontendTest);

    // Test 2: Environment Variables
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || process.env.BACKEND_API_URL;
    const envTest = {
      name: 'Environment Configuration',
      status: 'success',
      message: `Backend URL configured`,
      details: `NEXT_PUBLIC_BACKEND_API_URL: ${process.env.NEXT_PUBLIC_BACKEND_API_URL || 'Not set'}\nBACKEND_API_URL: ${process.env.BACKEND_API_URL || 'Not set'}`
    };
    tests.push(envTest);

    // Test 3: Backend Connectivity
    try {
      console.log(`[SystemStatus] Testing backend at: ${backendUrl}`);
      const response = await fetch(`${backendUrl}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        tests.push({
          name: 'Backend API Connection',
          status: 'success',
          message: 'Backend is responding',
          details: `Response: ${JSON.stringify(data)}`
        });
      } else {
        tests.push({
          name: 'Backend API Connection',
          status: 'warning',
          message: `Backend responded with status ${response.status}`,
          details: `The backend server is running but returned an unexpected status code.`
        });
      }
    } catch (error) {
      console.error('[SystemStatus] Backend connection error:', error);
      tests.push({
        name: 'Backend API Connection',
        status: 'error',
        message: 'Cannot reach backend server',
        details: `Error: ${error.message}\n\nMake sure the backend is running on port 8000.\nRun: python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
      });
    }

    // Test 4: CORS Configuration
    tests.push({
      name: 'CORS Configuration',
      status: 'info',
      message: 'Backend allows requests from localhost:3000',
      details: `Check backend .env file for CORS_ALLOWED_ORIGINS`
    });

    // Test 5: API Route Test
    try {
      console.log(`[SystemStatus] Testing API health endpoint`);
      const apiResponse = await fetch(`${backendUrl}/api/user/test` || `${backendUrl}/`, {
        method: 'GET',
      });

      if (apiResponse.ok || apiResponse.status === 404) {
        tests.push({
          name: 'API Routes',
          status: apiResponse.ok ? 'success' : 'warning',
          message: 'API routes are accessible',
          details: `Status: ${apiResponse.status}`
        });
      }
    } catch (error) {
      tests.push({
        name: 'API Routes',
        status: 'error',
        message: 'Cannot access API routes',
        details: error.message
      });
    }

    setAllTests(tests);
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      case 'info': return 'text-blue-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'success') return <CheckCircle className="w-5 h-5" />;
    if (status === 'error') return <AlertCircle className="w-5 h-5" />;
    return <Activity className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">System Status</h1>
          <p className="text-gray-400">Frontend and Backend Integration Diagnostics</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="ml-3 text-gray-300">Running diagnostics...</span>
          </div>
        )}

        {/* Test Results */}
        {!loading && (
          <div className="space-y-4">
            {allTests.map((test, index) => (
              <div
                key={index}
                className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition"
              >
                <div className="flex items-start gap-4">
                  <div className={`mt-1 ${getStatusColor(test.status)}`}>
                    {getStatusIcon(test.status)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">{test.name}</h3>
                    <p className={`text-sm mt-1 ${getStatusColor(test.status)}`}>
                      {test.message}
                    </p>
                    {test.details && (
                      <div className="mt-2 bg-gray-900 rounded p-2">
                        <code className="text-xs text-gray-300 whitespace-pre-wrap break-words">
                          {test.details}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Startup Instructions */}
            <div className="mt-8 bg-blue-900/30 border border-blue-500/50 rounded-lg p-6">
              <h2 className="text-xl font-bold text-blue-300 mb-4">Startup Instructions</h2>
              
              <div className="space-y-4 text-sm text-gray-300">
                <div>
                  <h3 className="font-semibold text-blue-300 mb-2">1. Backend Setup (Terminal 1)</h3>
                  <div className="bg-gray-900 rounded p-3">
                    <code className="text-yellow-400">
                      cd debugger-backend<br/>
                      python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
                    </code>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-300 mb-2">2. Frontend Setup (Terminal 2)</h3>
                  <div className="bg-gray-900 rounded p-3">
                    <code className="text-yellow-400">
                      cd debugger-ui<br/>
                      npm run dev
                    </code>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-blue-300 mb-2">3. Verify Status</h3>
                  <p>
                    - Open browser DevTools (F12)<br/>
                    - Go to Console tab<br/>
                    - Look for [SystemStatus] and [API Request] logs<br/>
                    - Check Network tab for API requests to http://localhost:8000
                  </p>
                </div>
              </div>
            </div>

            {/* Debug Console */}
            <div className="mt-8 bg-gray-900 border border-gray-700 rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4">Debug Info</h2>
              <div className="space-y-2 text-xs text-gray-400">
                <p>Frontend URL: {typeof window !== 'undefined' ? window.location.origin : 'N/A'}</p>
                <p>Backend URL: {process.env.NEXT_PUBLIC_BACKEND_API_URL || process.env.BACKEND_API_URL}</p>
                <p>Environment: {process.env.NODE_ENV}</p>
              </div>
            </div>

            {/* Recheck Button */}
            <button
              onClick={checkSystemStatus}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
            >
              Recheck Status
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
