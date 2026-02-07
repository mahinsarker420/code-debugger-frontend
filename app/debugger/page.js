"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth, ProtectedPageWrapper } from "@/app/hooks/useAuth";
import { 
  Code2, Play, Circle, SkipForward, SkipBack, Sparkles, 
  StepForward, ArrowRight, Pause, RotateCcw, Eye, Layers, Code,
  ChevronDown, ChevronRight, Terminal, X, Bug, User, LogOut, Wand2
} from "lucide-react";

function DebuggerContent() {
  const searchParams = useSearchParams();
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const darkTheme = true;
  
  // Get code and breakpoints from URL params or localStorage
  // Force Python as the only supported language
  const [language] = useState('python');
  
  // Default code examples for Python (only supported language currently)
  const defaultCode = {
    python: `# Example: Fibonacci with breakpoints
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

result = fibonacci(6)
print(f"Result: {result}")`
  };
  
  const [code, setCode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedCode = localStorage.getItem('debugger_code');
      const savedLang = localStorage.getItem('debugger_language') || 'python';
      if (savedCode) return savedCode;
      return defaultCode[savedLang] || defaultCode.python;
    }
    return defaultCode.python;
  });
  
  const [breakpoints, setBreakpoints] = useState(() => {
    return [];
  });
  
  const [currentLine, setCurrentLine] = useState(null);
  const [isDebugging, setIsDebugging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [selectedScope, setSelectedScope] = useState("locals");
  const [threads] = useState(["Main Thread", "Worker-1"]);
  const [selectedThread, setSelectedThread] = useState("Main Thread");
  const [variables, setVariables] = useState([
    { name: "n", value: "6", type: "int" },
    { name: "result", value: "8", type: "int" },
  ]);
  const [callStack, setCallStack] = useState([
    { function: "fibonacci", line: 3, file: "main.py" },
    { function: "fibonacci", line: 5, file: "main.py" },
    { function: "<module>", line: 7, file: "main.py" },
  ]);
  const [executionHistory, setExecutionHistory] = useState([]);
  const [fullTrace, setFullTrace] = useState([]);
  const [consoleMessages, setConsoleMessages] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(() => new Date().toLocaleTimeString());
  const [debugSessionId, setDebugSessionId] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [outputLineCount, setOutputLineCount] = useState(0);  // Track how many output lines we've shown
  const [programInput, setProgramInput] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('debugger_input') || '';
    }
    return '';
  });
  const [editorScrollTop, setEditorScrollTop] = useState(0);
  const editorRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const lineHeight = 24;

  useEffect(() => {
    setMounted(true);
    
    // Load from URL params if present
    const codeParam = searchParams.get('code');
    const inputParam = searchParams.get('input');
    
    if (codeParam) {
      try {
        const decodedCode = decodeURIComponent(codeParam);
        setCode(decodedCode);
        localStorage.setItem('debugger_code', decodedCode);
      } catch (e) {
        console.warn('Failed to decode code parameter:', e);
        // Use param as-is if decoding fails
        setCode(codeParam);
        localStorage.setItem('debugger_code', codeParam);
      }
    }
    
    // Language is always Python - remove any old stored language
    if (typeof window !== 'undefined') {
      localStorage.removeItem('debugger_language');
    }
    
    if (inputParam) {
      try {
        const decodedInput = decodeURIComponent(inputParam);
        setProgramInput(decodedInput);
        localStorage.setItem('debugger_input', decodedInput);
      } catch (e) {
        console.warn('Failed to decode input parameter:', e);
        // Use param as-is if decoding fails
        setProgramInput(inputParam);
        localStorage.setItem('debugger_input', inputParam);
      }
    }
  }, [searchParams]);
  
  // Save code to localStorage whenever it changes
  useEffect(() => {
    if (mounted && code) {
      localStorage.setItem('debugger_code', code);
    }
  }, [code, mounted]);
  
  // Save input to localStorage whenever it changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('debugger_input', programInput);
    }
  }, [programInput, mounted]);
  
  // Clear any old language preference from localStorage on mount
  useEffect(() => {
    if (mounted && typeof window !== 'undefined') {
      localStorage.removeItem('debugger_language');
    }
  }, [mounted]);

  const codeLines = code.split("\n");

  const applyDebugState = (debugData, { updateConsole = false } = {}) => {
    if (debugData.session_id) {
      setDebugSessionId(debugData.session_id);
    }

    setIsDebugging(debugData.status !== "stopped");
    setIsPaused(debugData.status !== "stopped");

    if (typeof debugData.current_line === "number") {
      setCurrentLine(debugData.current_line);
    } else {
      setCurrentLine(null);
    }

    if (Array.isArray(debugData.variables)) {
      setVariables(debugData.variables);
    }

    if (Array.isArray(debugData.call_stack)) {
      setCallStack(debugData.call_stack);
    }

    // Store full trace for debugging info
    if (Array.isArray(debugData.trace) && debugData.trace.length > 0) {
      setFullTrace(debugData.trace);
    }

    // Update console output progressively as we step
    if (Array.isArray(debugData.console_output)) {
      // Get all available console output from backend (cumulative)
      const allOutput = debugData.console_output;
      // Only add new lines since last step
      setExecutionHistory(prevHistory => {
        if (allOutput.length > outputLineCount) {
          // New output lines available
          return [...prevHistory, ...allOutput.slice(outputLineCount)];
        }
        // No new output, keep previous history
        return prevHistory;
      });
      // Update the line count
      setOutputLineCount(allOutput.length);
    }

    if (updateConsole && Array.isArray(debugData.console_output)) {
      setConsoleMessages([
        { type: "log", text: "✓ Debugger attached successfully" },
        ...debugData.console_output
      ]);
    }

    setLastUpdated(new Date().toLocaleTimeString());
  };

  const sendControl = async (action) => {
    if (!debugSessionId) return;
    setIsExecuting(true);

    try {
      const token = localStorage.getItem("auth_token");
      const apiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";
      const controlEndpoint = `${apiUrl}/api/debugger/control`;

      const response = await fetch(controlEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: debugSessionId,
          action,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Backend returned error ${response.status}`);
      }

      const debugData = await response.json();
      if (debugData.status === "stopped") {
        setIsDebugging(false);
        setIsPaused(false);
      }
      applyDebugState(debugData);
    } catch (error) {
      setConsoleMessages([{ type: "stderr", text: `Error: ${error.message}` }]);
    } finally {
      setIsExecuting(false);
    }
  };

  const testBackendConnection = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";
      console.log("Testing connection to:", apiUrl);
      
      const response = await fetch(`${apiUrl}/api/debugger/test-connection`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log("✅ Backend connection test passed:", data);
        setConsoleMessages([{ type: "log", text: `✅ Connected to backend at ${apiUrl}` }]);
        return true;
      } else {
        console.error("❌ Backend connection test failed, status:", response.status);
        setConsoleMessages([{ type: "stderr", text: `❌ Backend connection failed (${response.status})` }]);
        return false;
      }
    } catch (error) {
      console.error("❌ Backend connection test error:", error);
      setConsoleMessages([{ type: "stderr", text: `❌ Cannot connect to backend: ${error.message}` }]);
      return false;
    }
  };

  const startDebugging = async () => {
    setIsExecuting(true);
    setConsoleMessages([{ type: "log", text: "Starting debugger..." }]);
    setExecutionHistory([]);  // Clear previous execution history
    setOutputLineCount(0);    // Reset output line count for new session
    
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        const errorMsg = "Error: Not authenticated. Please login first.";
        setConsoleMessages([{ type: "stderr", text: errorMsg }]);
        setIsExecuting(false);
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000";
      const debugEndpoint = `${apiUrl}/api/debugger/start`;
      
      console.log("API URL:", apiUrl);
      console.log("Debug Endpoint:", debugEndpoint);
      console.log("Token present:", !!token);
      console.log("Token length:", token.length);
      console.log("Request payload:", { code, language, breakpoints });

      setConsoleMessages(prev => [
        ...prev,
        { type: "log", text: `Connecting to backend at ${apiUrl}...` }
      ]);

      // Test connection first
      try {
        const testResponse = await fetch(`${apiUrl}/api/debugger/test-connection`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        if (!testResponse.ok) {
          console.warn("Connection test returned status:", testResponse.status);
        }
      } catch (e) {
        console.warn("Connection test failed:", e.message);
      }

      const response = await fetch(debugEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          code,
          language,
          breakpoints,
          input: programInput,
        }),
      });

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Backend error response:", errorText);
        
        let errorMsg = `Backend returned error ${response.status}`;
        try {
          const errorJson = JSON.parse(errorText);
          errorMsg = errorJson.detail || errorJson.error || errorMsg;
        } catch (e) {
          errorMsg = errorText || errorMsg;
        }
        
        throw new Error(errorMsg);
      }

      const debugData = await response.json();
      console.log("Debug data received:", debugData);
      
      applyDebugState(debugData, { updateConsole: true });
      
    } catch (error) {
      console.error("Debugging error details:", error);
      console.error("Error type:", error.type);
      console.error("Error message:", error.message);
      
      let errorMessage = error.message;
      
      if (errorMessage.includes("Failed to fetch")) {
        errorMessage = `❌ Cannot connect to backend server at ${process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000"}.\n\nPossible fixes:\n1. Ensure backend is running: cd debugger-backend && python -m uvicorn app.main:app --reload\n2. Check if port 8000 is being used by another process\n3. Try http://127.0.0.1:8000 instead of http://localhost:8000\n4. Check firewall settings\n\nError: ${error.message}`;
      } else if (errorMessage.includes("401")) {
        errorMessage = `❌ Authentication failed (401).\n\nPossible reasons:\n1. Token has expired - try logging in again\n2. Invalid token format\n3. User not found in database\n\nPlease logout and login again.`;
      }
      
      setConsoleMessages([
        { type: "stderr", text: `Error: ${errorMessage}` }
      ]);
      setIsDebugging(false);
      setIsPaused(false);
    } finally {
      setIsExecuting(false);
    }
  };

  const stopDebugging = async () => {
    if (debugSessionId) {
      try {
        const token = localStorage.getItem("auth_token");
        await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000"}/api/debugger/session/${debugSessionId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } catch (error) {
        console.error("Failed to stop debug session:", error);
      }
    }
    
    setIsDebugging(false);
    setIsPaused(false);
    setCurrentLine(null);
    setDebugSessionId(null);
    setExecutionHistory([]);
    setFullTrace([]);
    setOutputLineCount(0);
    setConsoleMessages([{ type: "log", text: "Debug session stopped." }]);
  };

  const stepBack = () => {
    if (!isPaused) return;
    sendControl("step_back");
  };

  const stepOver = () => {
    if (!isPaused) return;
    sendControl("step_over");
  };

  const stepInto = () => {
    if (!isPaused) return;
    sendControl("step_into");
  };

  const continueExecution = () => {
    if (!isPaused) return;
    sendControl("continue");
  };

  const toggleBreakpoint = (lineNum) => {
    if (breakpoints.includes(lineNum)) {
      setBreakpoints(breakpoints.filter(bp => bp !== lineNum));
    } else {
      setBreakpoints([...breakpoints, lineNum].sort((a, b) => a - b));
    }
  };

  const handleSelectFrame = (idx) => {
    setSelectedFrame(idx);
    const frame = callStack[idx];
    if (frame?.line) {
      setCurrentLine(frame.line);
    }
    setLastUpdated(new Date().toLocaleTimeString());
  };



  return (
    <div className={`min-h-screen transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${darkTheme ? "bg-black text-white" : "bg-white text-gray-900"}`}>
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <Code2 className="w-10 h-10 text-orange-500 group-hover:text-orange-400 transition-colors" />
                <div className="absolute inset-0 bg-orange-500/20 blur-xl group-hover:bg-orange-500/40 transition-all"></div>
              </div>
              <span className="text-2xl font-black bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent group-hover:from-orange-400 group-hover:to-orange-600 transition-all">
                CodeDebugger
              </span>
            </Link>

            {/* Nav Links - Desktop */}
            <div className="hidden md:flex items-center space-x-1">
              <Link href="/dashboard" className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all font-medium">
                Dashboard
              </Link>
              <Link href="/sandbox" className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all font-medium">
                Code Executor
              </Link>
              <Link href="/debugger" className="px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 font-semibold border border-orange-500/30">
                Debugger
              </Link>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <Link href="/profile" className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 transition-all">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-white">{user?.username || "Profile"}</span>
              </Link>
              <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-300 hover:text-red-200 transition-all">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className={`h-[calc(100vh-80px)] w-full flex flex-col pt-20 px-2 sm:px-4 lg:px-6 bg-black`}>
        {/* Debug Controls Header */}
        <div className={`w-full px-2 py-3 border-b shrink-0 ${darkTheme ? "border-white/10" : "border-gray-200"}`}>
              <div className="max-w-screen-2xl mx-auto flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
              
              {/* Debug Control Buttons */}
              <div className="w-full xl:w-auto flex flex-col gap-2">
                {!isDebugging ? (
                  <button
                    onClick={startDebugging}
                    disabled={isExecuting}
                    className="flex items-center justify-center gap-2 px-6 py-2 bg-linear-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg font-semibold text-sm transition-all shadow-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isExecuting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Running...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        Start Debug
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 border border-white/10">F5</span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="flex gap-3 w-auto">
                    <button
                      onClick={continueExecution}
                      disabled={!isPaused}
                      aria-label="Continue"
                      title="Continue (F5)"
                      className={`flex items-center justify-center h-12 min-w-24 px-4 rounded-lg text-sm font-semibold ${darkTheme ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-500 hover:bg-blue-600"} text-white disabled:opacity-50 shadow-sm`}
                    >
                      <Play className="w-6 h-6" />
                    </button>
                    <button
                      onClick={stepBack}
                      disabled={!isPaused}
                      aria-label="Step back"
                      title="Step Back"
                      className={`flex items-center justify-center h-12 min-w-24 px-4 rounded-lg text-sm font-semibold ${darkTheme ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-900"} disabled:opacity-50 shadow-sm`}
                    >
                      <SkipBack className="w-6 h-6" />
                    </button>
                    <button
                      onClick={stepOver}
                      disabled={!isPaused}
                      aria-label="Step over"
                      title="Step Over (F10)"
                      className={`flex items-center justify-center h-12 min-w-24 px-4 rounded-lg text-sm font-semibold ${darkTheme ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-900"} disabled:opacity-50 shadow-sm`}
                    >
                      <SkipForward className="w-6 h-6" />
                    </button>
                    <button
                      onClick={stepInto}
                      disabled={!isPaused}
                      aria-label="Step into"
                      title="Step Into (F11)"
                      className={`flex items-center justify-center h-12 min-w-24 px-4 rounded-lg text-sm font-semibold ${darkTheme ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-900"} disabled:opacity-50 shadow-sm`}
                    >
                      <StepForward className="w-6 h-6" />
                    </button>
                    <button
                      onClick={stopDebugging}
                      aria-label="Stop debugging"
                      title="Stop Debugging (Shift+F5)"
                      className="flex items-center justify-center h-12 min-w-24 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold shadow-sm"
                    >
                      <RotateCcw className="w-6 h-6" />
                    </button>
                  </div>
                )}
              </div>
            {/* Status strip */}
            <div className="w-full mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[9px]">
              <div className={`h-10 px-2.5 rounded-lg border flex flex-col items-center justify-center shadow-sm section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                <div className="text-gray-500 text-[8px]">State</div>
                <div className="font-semibold text-[9px]">{isDebugging ? (isPaused ? "Paused" : "Running") : "Idle"}</div>
              </div>
              <div className={`h-10 px-2.5 rounded-lg border flex flex-col items-center justify-center shadow-sm section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                <div className="text-gray-500 text-[8px]">Line</div>
                <div className="font-mono text-[9px]">{currentLine || "-"}</div>
              </div>
              <div className={`h-10 px-2.5 rounded-lg border flex flex-col items-center justify-center shadow-sm section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                <div className="text-gray-500 text-[8px]">BP</div>
                <div className="font-semibold text-[9px]">{breakpoints.length}</div>
              </div>
              <div className={`h-10 px-2.5 rounded-lg border flex flex-col items-center justify-center shadow-sm section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                <div className="text-gray-500 text-[8px]">Thread</div>
                <div className="font-semibold text-[9px] truncate">{selectedThread}</div>
              </div>
            </div>
            </div>
        </div>

        {/* Main Debugger Layout */}
        <div className="flex-1 flex w-full flex-col md:flex-row min-h-full overflow-hidden">
          {/* Left: Code Editor with Breakpoints */}
          <div className={`flex-1 lg:flex-2 w-auto h-full flex flex-col border-r overflow-hidden min-h-0 ${darkTheme ? "border-white/10" : "border-gray-200"}`}>
            <div className={`w-full px-2 py-2 border-b flex justify-between items-center shrink-0 ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-semibold">
                    Python Code
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Circle className="w-3 h-3 text-red-400" />
                  <span>{breakpoints.length} Breakpoints</span>
                </div>
              </div>

              {/* Code Display with Line Numbers */}
              <div className={`flex-1 w-full overflow-hidden min-h-0 flex relative ${darkTheme ? "bg-black" : "bg-gray-100"}`}>
                {/* Synchronized Scroll Container */}
                <div 
                  className="flex w-full min-h-0"
                  onScroll={(e) => {
                    const scrollTop = e.currentTarget.scrollTop;
                    setEditorScrollTop(scrollTop);
                  }}
                  style={{ overflow: 'hidden' }}
                >
                  {/* Line Numbers with Breakpoints */}
                  <div 
                    className={`shrink-0 w-16 ${darkTheme ? "bg-black" : "bg-gray-100"}`} 
                    style={{ 
                      height: '100%',
                      transform: `translateY(-${editorScrollTop}px)`
                    }}
                  >
                    {codeLines.map((_, idx) => {
                      const lineNum = idx + 1;
                      const hasBreakpoint = breakpoints.includes(lineNum);
                      const isCurrent = currentLine === lineNum;
                      
                      return (
                        <div
                          key={idx}
                          className={`flex items-center justify-center cursor-pointer transition-all select-none ${
                            isCurrent
                              ? darkTheme
                                ? "bg-yellow-900/30"
                                : "bg-yellow-100"
                              : darkTheme
                              ? "hover:bg-gray-800"
                              : "hover:bg-gray-300"
                          }`}
                          onClick={() => toggleBreakpoint(lineNum)}
                          style={{ height: `${lineHeight}px`, flexShrink: 0 }}
                        >
                          <div className="flex items-center justify-center gap-2 w-full">
                            {hasBreakpoint && (
                              <Circle className={`w-2.5 h-2.5 flex-shrink-0 ${darkTheme ? "text-red-400" : "text-red-600"}`} fill="currentColor" />
                            )}
                            <span className={`text-xs font-medium ${darkTheme ? "text-gray-400" : "text-gray-600"}`}>
                              {lineNum}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Editable Code Area */}
                  <div className="flex-1 relative overflow-hidden">
                    {/* Current Line Highlight */}
                    {typeof currentLine === "number" && (
                      <div
                        className="absolute left-0 right-0 bg-yellow-500/10 pointer-events-none z-10"
                        style={{
                          top: `${(currentLine - 1) * lineHeight}px`,
                          height: `${lineHeight}px`
                        }}
                      ></div>
                    )}
                    <textarea
                      ref={editorRef}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      onScroll={(e) => {
                        const scrollTop = e.currentTarget.scrollTop;
                        setEditorScrollTop(scrollTop);
                      }}
                      spellCheck={false}
                      className={`w-full h-full px-4 py-1 font-mono text-sm resize-none outline-none ${
                        darkTheme ? "bg-black text-gray-100" : "bg-gray-100 text-gray-900"
                      }`}
                      style={{
                        lineHeight: `${lineHeight}px`,
                        tabSize: 4
                      }}
                      placeholder="Paste your code here..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Debug Panels */}
            <div className={`flex-1 lg:flex-1 w-full lg:w-auto flex flex-col border-t md:border-t-0 md:border-l min-h-0 overflow-hidden ${darkTheme ? "border-white/10" : "border-gray-200"}`}>
              <div className="flex flex-col gap-3 p-3 overflow-y-auto h-full">
                {/* Variables Panel */}
                <div className={`flex flex-col rounded-xl border section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                  <div className={`px-2 py-2 flex items-center gap-2 font-semibold text-sm border-b ${darkTheme ? "border-gray-700" : "border-gray-200"}`}>
                    <Eye className="w-4 h-4 text-blue-400" />
                    Variables
                    <div className="flex items-center gap-1 ml-auto text-[11px]">
                      {[
                        { id: "locals", label: "Locals" },
                        { id: "globals", label: "Globals" },
                        { id: "this", label: "This" },
                      ].map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedScope(s.id)}
                          className={`px-2 py-0.5 rounded-full border text-[11px] transition-all ${
                            selectedScope === s.id
                              ? darkTheme
                                ? "bg-blue-500/20 border-blue-500 text-blue-200"
                                : "bg-blue-50 border-blue-400 text-blue-700"
                              : darkTheme
                                ? "bg-gray-800 border-gray-700 text-gray-400"
                                : "bg-gray-100 border-gray-200 text-gray-600"
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="w-full p-3 space-y-2 max-h-64 overflow-y-auto text-xs">
                    {variables.length === 0 ? (
                      <div className={darkTheme ? "text-gray-500" : "text-gray-600"}>No variables in current scope</div>
                    ) : (
                      variables.map((v, idx) => (
                        <div key={idx} className={`flex items-start justify-between gap-3 p-2 rounded-lg ${darkTheme ? "bg-white/10" : "bg-gray-50"}`}>
                          <div className="flex flex-col">
                            <span className="font-semibold text-blue-400">{v.name}</span>
                            <span className={`text-[11px] ${darkTheme ? "text-gray-500" : "text-gray-500"}`}>{v.type}</span>
                          </div>
                          <span className={`font-mono px-2 py-1 rounded ${darkTheme ? "bg-black text-gray-100" : "bg-white text-gray-800"}`}>{v.value}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Call Stack */}
                <div className={`flex flex-col rounded-xl border section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                  <div className={`px-2 py-2 flex items-center gap-2 font-semibold text-sm border-b ${darkTheme ? "border-gray-700" : "border-gray-200"}`}>
                    <Layers className="w-4 h-4 text-green-400" />
                    Call Stack
                    <div className="ml-auto flex items-center gap-2 text-[11px]">
                      <ChevronDown className="w-3 h-3" />
                      <select
                        value={selectedThread}
                        onChange={(e) => setSelectedThread(e.target.value)}
                        className={`px-2 py-1 rounded border text-[11px] ${darkTheme ? "bg-black border-white/10" : "bg-white border-gray-300"}`}
                      >
                        {threads.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
                    {callStack.map((frame, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleSelectFrame(idx)}
                        className={`p-3 rounded-lg text-xs border cursor-pointer transition-all ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"} ${idx === selectedFrame ? "ring-1 ring-orange-500/40" : ""}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-green-400">{frame.function}</span>
                          <span className={`text-[11px] ${darkTheme ? "text-gray-400" : "text-gray-600"}`}>line {frame.line}</span>
                        </div>
                        <div className={`text-[11px] mt-1 ${darkTheme ? "text-gray-500" : "text-gray-500"}`}>{frame.file}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Breakpoints & Status */}
                <div className={`flex flex-col rounded-xl border section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                  <div className={`px-2 py-2 flex items-center gap-2 font-semibold text-sm border-b ${darkTheme ? "border-gray-700" : "border-gray-200"}`}>
                    <Circle className="w-4 h-4 text-red-400" />
                    Breakpoints
                    <span className="ml-auto text-[10px] text-gray-500">cond / log / hits</span>
                  </div>
                  <div className="p-3 space-y-2 text-xs max-h-64 overflow-y-auto">
                    {breakpoints.length === 0 ? (
                      <div className={darkTheme ? "text-gray-500" : "text-gray-600"}>Click line numbers to add breakpoints</div>
                    ) : (
                      breakpoints.map((bp) => (
                        <div
                          key={bp}
                          className={`grid grid-cols-12 items-center gap-2 p-2 rounded-lg ${darkTheme ? "bg-white/10" : "bg-gray-50"}`}
                        >
                          <span className="col-span-3 flex items-center gap-2">
                            <Circle className="w-3 h-3 text-red-500 fill-red-500" />
                            Line {bp}
                          </span>
                          <span className="col-span-3 text-gray-500">cond: -</span>
                          <span className="col-span-3 text-gray-500">log: -</span>
                          <span className="col-span-2 text-gray-500">hits: 0</span>
                          <button
                            onClick={() => toggleBreakpoint(bp)}
                            className="col-span-1 text-red-400 hover:text-red-300 flex items-center justify-center"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  <div className={`mt-auto px-2 py-3 border-t text-xs flex flex-col gap-1 ${darkTheme ? "border-gray-800" : "border-gray-200"}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] ${isDebugging ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}`}>
                        {isDebugging ? (isPaused ? "Paused" : "Running") : "Idle"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Current Line</span>
                      <span className="font-mono">{currentLine || "-"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Breakpoints</span>
                      <span className="font-semibold">{breakpoints.length}</span>
                    </div>
                  </div>
                </div>

                {/* Console / Output */}
                <div className={`flex flex-col rounded-xl border section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                  <div className={`px-2 py-2 flex items-center gap-2 font-semibold text-sm border-b ${darkTheme ? "border-gray-700" : "border-gray-200"}`}>
                    <Terminal className="w-4 h-4 text-green-400" />
                    Console
                    <span className="ml-auto text-[10px] text-gray-500">stdout / stderr / logs</span>
                  </div>
                  <div className={`p-3 space-y-2 text-xs max-h-64 overflow-y-auto ${darkTheme ? "bg-black text-gray-100" : "bg-gray-50 text-gray-900"}`}>
                    {consoleMessages.map((msg, idx) => (
                      <div key={idx} className="flex gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                          msg.type === "stderr"
                            ? "bg-red-500/20 text-red-300"
                            : msg.type === "log"
                              ? "bg-blue-500/20 text-blue-300"
                              : "bg-green-500/20 text-green-300"
                        }`}>
                          {msg.type}
                        </span>
                        <span className="leading-relaxed">{msg.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Program Input */}
                <div className={`flex flex-col rounded-xl border section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
                  <div className={`px-2 py-2 flex items-center gap-2 font-semibold text-sm border-b ${darkTheme ? "border-gray-700" : "border-gray-200"}`}>
                    <Terminal className="w-4 h-4 text-blue-400" />
                    Program Input
                    <span className="ml-auto text-[10px] text-gray-500">stdin</span>
                  </div>
                  <div className="p-3">
                    <textarea
                      value={programInput}
                      onChange={(e) => setProgramInput(e.target.value)}
                      placeholder="Enter input for your program (stdin)..."
                      className={`w-full h-24 px-3 py-2 text-xs rounded-lg border resize-none outline-none ${darkTheme ? "bg-black border-white/10 text-white" : "bg-white border-gray-300"}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
      </div>
    </div>              
  );
}

export default function DebuggerPage() {
  return (
    <ProtectedPageWrapper>
      <DebuggerContent />
    </ProtectedPageWrapper>
  );
}
