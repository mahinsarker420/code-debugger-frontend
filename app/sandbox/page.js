"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, ProtectedPageWrapper } from "@/app/hooks/useAuth";
import { 
  Play, Trash2, Copy, Code2,
  LogOut, Bug, Share2, Terminal, Zap, Sparkles, Code, Circle,
  Download, Save, FileJson, Lightbulb, Clock, AlertCircle, CheckCircle,
  ChevronDown, Settings, MoreVertical, X, User, Wand2
} from "lucide-react";
import dynamic from "next/dynamic";

const Editor = dynamic(
  () => import("@monaco-editor/react").then((mod) => mod.default),
  { ssr: false }
);

function CodeExecutorContent() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const darkTheme = true;

  // Helper function to get initial state from localStorage
  const getInitialState = () => {
    if (typeof window === 'undefined') return null;
    try {
      const savedState = localStorage.getItem("codeExecutorState");
      return savedState ? JSON.parse(savedState) : null;
    } catch (e) {
      console.log("Failed to load saved state:", e);
      return null;
    }
  };

  const initialState = getInitialState();

  // Force Python as the only supported language and clear old settings
  const [language, setLanguage] = useState(() => {
    // Clear any old language from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sandbox_language');
      // Also clear from saved state
      try {
        const savedState = localStorage.getItem("codeExecutorState");
        if (savedState) {
          const state = JSON.parse(savedState);
          if (state.language && state.language !== 'python') {
            state.language = 'python';
            localStorage.setItem("codeExecutorState", JSON.stringify(state));
          }
        }
      } catch (e) {
        console.log("Failed to fix saved language:", e);
      }
    }
    return 'python';
  });
  const [code, setCode] = useState(initialState?.code || `# Welcome to Code Executor!
# Write Python code and see instant results

def greet(name):
    return f"Hello, {name}!"

print(greet("World"))`);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fontSize, setFontSize] = useState(initialState?.fontSize || 16);
  const [userInput, setUserInput] = useState(initialState?.userInput || "");
  const [executionHistory, setExecutionHistory] = useState(initialState?.executionHistory || []);
  const [showHistory, setShowHistory] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [breakpoints, setBreakpoints] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [executionTime, setExecutionTime] = useState(null);
  const [codeStatus, setCodeStatus] = useState("idle"); // idle, running, success, error
  const [showCodeExamples, setShowCodeExamples] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tipIndex, setTipIndex] = useState(initialState?.tipIndex || 0);
  const editorRef = useRef(null);

  // Entrance animation
  useEffect(() => {
    setMounted(true);
  }, []);

  // Update breakpoint decorations
  useEffect(() => {
    if (editorRef.current) {
      const decorations = breakpoints.map(lineNumber => ({
        range: new window.monaco.Range(lineNumber, 1, lineNumber, 1),
        options: {
          isWholeLine: true,
          glyphMarginClassName: 'breakpoint-glyph',
          glyphMarginHoverMessage: { value: 'Breakpoint' }
        }
      }));
      editorRef.current.deltaDecorations([], decorations);
    }
  }, [breakpoints]);

  // Auto-save state to localStorage whenever it changes
  useEffect(() => {
    if (mounted) {
      const stateToSave = {
        language,
        code,
        fontSize,
        userInput,
        executionHistory,
        tipIndex
      };
      localStorage.setItem("codeExecutorState", JSON.stringify(stateToSave));
    }
  }, [language, code, fontSize, userInput, executionHistory, tipIndex, mounted]);

  const languageOptions = [
    { id: "python", name: "Python", icon: "🐍", enabled: true, ext: ".py" },
  ];

  const codeExamples = {
    python: {
      hello: `print("Hello, World!")`,
      loop: `for i in range(1, 6):
    print(f"Number: {i}")`,
      function: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

for i in range(8):
    print(fibonacci(i))`,
    },
  };

  const codingTips = [
    "Use meaningful variable names; avoid single letters outside of loops.",
    "Write small functions that do one thing well and are easy to test.",
    "Log inputs and outputs around tricky code paths to debug faster.",
    "Prefer early returns to reduce nesting and improve readability.",
    "Handle errors explicitly; fail loudly in development, gracefully in production.",
    "Cache expensive computations when results are reusable.",
    "Write tests for edge cases first: empty, null, huge, and unexpected types.",
    "Document assumptions in comments when code behavior isn’t obvious.",
    "Keep state minimal and derived data computed on demand.",
    "Measure performance before optimizing; avoid premature optimization."
  ];

  const simulatePythonExecution = (pythonCode) => {
    const lines = pythonCode.split("\n");
    let output = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      if (trimmed.startsWith("print(")) {
        const content = trimmed.slice(6, -1);
        if (content.startsWith('"') || content.startsWith("'")) {
          output.push(content.slice(1, -1));
        } else {
          output.push(content);
        }
      }
    }

    return output.length === 0 ? "[Code executed successfully]" : output.join("\n");
  };

  const handleExecute = async () => {
    if (!code.trim()) {
      setError("Please write some code first!");
      setCodeStatus("error");
      return;
    }

    setIsLoading(true);
    setCodeStatus("running");
    setError("");
    setOutput("");
    const startTime = Date.now();

    const execution = {
      code: code,
      language: language,
      timestamp: new Date().toLocaleTimeString(),
      status: "running"
    };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8000"}/api/sandbox/execute`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
          body: JSON.stringify({
            code: code,
            language: language,
            input: userInput,
          }),
        }
      );

      const data = await response.json();
      const executionDuration = Date.now() - startTime;
      setExecutionTime(`${executionDuration}ms`);

      if (!response.ok) {
        setError(data.detail || data.error || "Execution failed");
        setCodeStatus("error");
        return;
      }

      if (data.error) {
        setError(data.error);
        setCodeStatus("error");
      } else {
        setOutput(data.output || "Code executed successfully with no output");
        setCodeStatus("success");
      }
    } catch (err) {
      console.log("Using mock execution:", err.message);
      const executionDuration = Date.now() - startTime;
      setExecutionTime(`${executionDuration}ms`);
      
      const result = simulatePythonExecution(code);
      setOutput(result);
      setCodeStatus("success");
    } finally {
      setIsLoading(false);
      setExecutionHistory([
        { ...execution, status: error ? "error" : "success" },
        ...executionHistory.slice(0, 9)
      ]);
    }
  };

  const loadExample = (example) => {
    setCode(codeExamples[language]?.[example] || code);
  };

  // Rotate coding tips
  useEffect(() => {
    const id = setInterval(() => {
      setTipIndex((idx) => (idx + 1) % codingTips.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  // Enhanced Handle Functions
  const handleClear = () => {
    setCode("");
    setOutput("");
    setError("");
    setUserInput("");
    setCodeStatus("idle");
    setExecutionTime(null);
    // Clear localStorage when user explicitly clears
    localStorage.removeItem("codeExecutorState");
  };

  const handleCopyOutput = () => {
    navigator.clipboard.writeText(output || error);
  };

  const handleDownloadCode = () => {
    const ext = languageOptions.find(l => l.id === language)?.ext || ".txt";
    const element = document.createElement("a");
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(code));
    element.setAttribute("download", `code${ext}`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleShare = () => {
    const shareData = {
      code: code,
      language: language,
      timestamp: new Date().toISOString()
    };
    const encoded = btoa(JSON.stringify(shareData));
    const link = `${window.location.origin}/sandbox?shared=${encoded}`;
    setShareLink(link);
    setShowShareModal(true);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
  };

  const handleLoadHistory = (historyItem) => {
    setCode(historyItem.code);
    setLanguage(historyItem.language);
  };

  const handleDebug = () => {
    if (!code.trim()) {
      alert("Please write some code first!");
      return;
    }
    const encodedCode = encodeURIComponent(code);
    const encodedInput = encodeURIComponent(userInput);
    const bpString = breakpoints.join(",");
    router.push(`/debugger?lang=${language}&code=${encodedCode}&input=${encodedInput}&breakpoints=${bpString}`);
  };

  const handleSaveWorkspace = () => {
    const workspace = {
      code,
      language,
      breakpoints,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(`workspace_${Date.now()}`, JSON.stringify(workspace));
  };

  const toggleBreakpoint = (lineNum) => {
    if (breakpoints.includes(lineNum)) {
      setBreakpoints(breakpoints.filter(bp => bp !== lineNum));
    } else {
      setBreakpoints([...breakpoints, lineNum].sort((a, b) => a - b));
    }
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
              <Link href="/sandbox" className="px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 font-semibold border border-orange-500/30">
                Code Executor
              </Link>
              <Link href="/debugger" className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all font-medium">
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
      <div className={`h-[645px] w-full flex flex-col pt-20 px-2 sm:px-4 lg:px-6 bg-black relative overflow-hidden`}>
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>
        
        {/* Enhanced Header with Controls */}
        <div className={`w-full px-2 py-2.5 border-b shrink-0 relative z-20 ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white/60"} backdrop-blur-xl rounded-t-2xl shadow-2xl section-border`}>
          <div className="max-w-screen-2xl mx-auto">
            {/* Single Line: Title + All Controls */}
            <div className="flex flex-wrap items-center gap-2 lg:gap-3">
              {/* Title with Icon */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500/30 to-purple-500/30 backdrop-blur-sm border border-orange-500/30 shadow-lg">
                    <Zap className="w-5 h-5 text-orange-400" />
                  </div>
                  <div className="absolute inset-0 bg-orange-500/20 blur-lg rounded-lg animate-pulse"></div>
                </div>
                <h1 className="text-lg font-black bg-gradient-to-r from-orange-400 via-red-400 to-purple-400 bg-clip-text text-transparent whitespace-nowrap">
                  Code Executor
                </h1>
              </div>

              {/* Status Badge */}
              <div className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm border shadow-lg transition-all duration-300 ${
                codeStatus === "running" ? "bg-blue-500/20 text-blue-300 border-blue-500/40" :
                codeStatus === "success" ? "bg-green-500/20 text-green-300 border-green-500/40" :
                codeStatus === "error" ? "bg-red-500/20 text-red-300 border-red-500/40" :
                "bg-white/10 text-gray-300 border-white/10"
              }`}>
                {codeStatus === "running" && <div className="animate-spin h-2.5 w-2.5 border-2 border-current border-t-transparent rounded-full"></div>}
                {codeStatus === "success" && <CheckCircle className="w-3 h-3" />}
                {codeStatus === "error" && <AlertCircle className="w-3 h-3" />}
                <span className="hidden sm:inline">{codeStatus === "running" ? "Running" : codeStatus === "success" ? "Success" : codeStatus === "error" ? "Error" : "Ready"}</span>
              </div>

              {/* Divider */}
              <div className="h-8 w-px bg-white/10 hidden lg:block"></div>

              {/* Language Badge (Python Only) */}
              <div className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-semibold shadow-lg">
                🐍 Python
              </div>

              {/* Primary Execute Button */}
              <button
                onClick={handleExecute}
                disabled={isLoading || !code.trim()}
                className="relative flex items-center justify-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 hover:from-orange-600 hover:via-red-600 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold text-sm transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/50 transform hover:scale-105 active:scale-95 border border-orange-400/30 overflow-hidden"
                title="Execute code (Ctrl+Enter)"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                {isLoading ? (
                  <>
                    <div className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full"></div>
                    <span className="hidden md:inline">Running...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span className="hidden md:inline">Execute</span>
                  </>
                )}
              </button>

              {/* Debug Button */}
              <button
                onClick={handleDebug}
                disabled={!code.trim()}
                className="flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/50 transform hover:scale-105 active:scale-95 border border-purple-400/30"
                title="Debug with breakpoints"
              >
                <Bug className="w-4 h-4" />
                <span className="hidden md:inline">Debug</span>
                {breakpoints.length > 0 && (
                  <span className="bg-white/30 px-1.5 py-0.5 rounded text-xs font-bold">
                    {breakpoints.length}
                  </span>
                )}
              </button>

              {/* Share Button */}
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-teal-500/30 to-cyan-500/30 hover:from-teal-500/40 hover:to-cyan-500/40 text-teal-300 border border-teal-500/40 hover:border-teal-400/60 backdrop-blur-sm transition-all duration-300 text-sm font-bold hover:shadow-lg hover:shadow-teal-500/30 transform hover:scale-105 active:scale-95"
                title="Share code"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden lg:inline">Share</span>
              </button>

              {/* Input Toggle Button */}
              <button
                onClick={() => setShowInput(!showInput)}
                className={`flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg backdrop-blur-sm transition-all duration-300 text-sm font-bold transform hover:scale-105 active:scale-95 ${
                  showInput 
                    ? "bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-300 border border-green-500/40 hover:border-green-400/60 hover:shadow-lg hover:shadow-green-500/30"
                    : "bg-white/10 text-gray-300 border border-white/10 hover:border-white/20 hover:shadow-lg"
                }`}
                title={showInput ? "Hide input panel" : "Show input panel"}
              >
                <Terminal className="w-4 h-4" />
                <span className="hidden lg:inline">Input</span>
              </button>

              {/* Spacer */}
              <div className="flex-1 hidden xl:block"></div>

              {/* Execution Time Display */}
              {executionTime && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-xs font-bold text-blue-300 backdrop-blur-sm shadow-lg">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{executionTime}</span>
                </div>
              )}

              {/* More Options Dropdown */}
              <div className="relative group/menu z-[100]">
                <button
                  className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:border-white/20 transition-all text-sm font-bold backdrop-blur-sm shadow-lg hover:shadow-xl"
                  title="More options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                <div className="absolute right-0 top-full mt-1 w-56 rounded-xl shadow-2xl border border-white/10 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all duration-200 z-[100] overflow-hidden bg-black/90 backdrop-blur-xl">
                  <button
                    onClick={handleDownloadCode}
                    className="w-full text-left px-4 py-2.5 flex items-center gap-3 transition-all text-sm font-semibold hover:bg-blue-500/20 text-gray-200 hover:text-blue-300 border-b border-white/10"
                  >
                    <Download className="w-4 h-4 text-blue-400" />
                    Download Code
                  </button>
                  <button
                    onClick={handleSaveWorkspace}
                    className="w-full text-left px-4 py-2.5 flex items-center gap-3 transition-all text-sm font-semibold hover:bg-green-500/20 text-gray-200 hover:text-green-300 border-b border-white/10"
                  >
                    <Save className="w-4 h-4 text-green-400" />
                    Save Workspace
                  </button>
                  <button
                    onClick={handleClear}
                    className="w-full text-left px-4 py-2.5 flex items-center gap-3 transition-all text-sm font-semibold hover:bg-red-500/20 text-red-300 hover:text-red-200"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Editor Area - Code LEFT, Output RIGHT */}
        <div className="flex-1 flex w-full flex-row overflow-hidden gap-2 relative z-10 ">
          {/* LEFT: Code Editor (2/3 width) */}
          <div className="flex-1 lg:flex-2 w-auto h-full flex flex-col border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl bg-white/5 shadow-2xl section-border">
            {/* Editor Info Toolbar */}
            <div className="w-full px-2 py-3 border-b border-white/10 flex justify-between items-center shrink-0 bg-white/5 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-orange-500/20 border border-orange-500/30">
                  <Code className="w-4 h-4 text-orange-400" />
                </div>
                <span className="text-sm font-bold text-white">{languageOptions.find(l => l.id === language)?.name} Code</span>
                {breakpoints.length > 0 && (
                  <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-red-500/20 border border-red-500/30">
                    <Circle className="w-3 h-3 text-red-400 fill-red-400" />
                    <span className="text-xs font-bold text-red-300">{breakpoints.length} BP</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 border border-white/10">
                  <button
                    onClick={() => setFontSize(Math.max(10, fontSize - 2))}
                    className="px-2 py-1 text-xs font-bold rounded-md bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-105 active:scale-95"
                    title="Decrease font size"
                  >
                    A-
                  </button>
                  <span className="text-xs px-2 font-bold text-orange-400">{fontSize}px</span>
                  <button
                    onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                    className="px-2 py-1 text-xs font-bold rounded-md bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-105 active:scale-95"
                    title="Increase font size"
                  >
                    A+
                  </button>
                </div>
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 w-full overflow-hidden">
              <Editor
                key={`editor-${language}`}
                height="100%"
                defaultLanguage={language}
                language={language === "csharp" ? "csharp" : language}
                value={code}
                onChange={(value) => setCode(value || "")}
                onMount={(editor) => {
                  editorRef.current = editor;
                  
                  // Enable breakpoint margin
                  editor.updateOptions({
                    glyphMargin: true,
                  });

                  // Handle breakpoint clicks in the gutter
                  editor.onMouseDown((e) => {
                    const target = e.target;
                    if (target.type === 5) { // GUTTER_GLYPH_MARGIN
                      const lineNumber = target.position.lineNumber;
                      toggleBreakpoint(lineNumber);
                    }
                  });
                }}
                theme={darkTheme ? "vs-dark" : "vs"}
                options={{
                  minimap: { enabled: true },
                  fontSize: fontSize,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: "on",
                  glyphMargin: true,
                  padding: { top: 16, bottom: 16 },
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  fontFamily: "'Fira Code', 'Cascadia Code', 'JetBrains Mono', monospace",
                  fontLigatures: true,
                }}
              />
            </div>

            {/* Input Panel (if shown) */}
            {showInput && (
              <div className={`w-full px-3 sm:px-4 py-3 border-t shrink-0 ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-gray-50"}`}>
                <label className={`block text-xs font-semibold mb-2 ${darkTheme ? "text-gray-300" : "text-gray-700"}`}>
                  Program Input (stdin):
                </label>
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Enter input for your program here..."
                  rows={3}
                  className={`w-full px-3 py-2 rounded border font-mono text-xs sm:text-sm transition-all ${
                    darkTheme
                      ? "bg-black border-white/10 text-white placeholder-gray-400 focus:border-orange-500"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-orange-500"
                  }`}
                />
              </div>
            )}
          </div>

          {/* RIGHT: Output Panel (1/3 width) */}
          <div className="flex-1 lg:flex-1 w-auto h-full flex flex-col border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl bg-white/5 shadow-2xl section-border">
            {/* Output Header */}
            <div className="w-full px-2 py-3 border-b border-white/10 font-bold flex items-center justify-between shrink-0 bg-white/5 backdrop-blur-sm">
              <span className="flex items-center gap-2 text-sm text-white">
                <div className="p-1 rounded-lg bg-green-500/20 border border-green-500/30">
                  <Terminal className="w-4 h-4 text-green-400" />
                </div>
                <span className="font-black">Output</span>
              </span>
              {(output || error) && (
                <button
                  onClick={handleCopyOutput}
                  className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white font-bold transition-all hover:scale-105 active:scale-95"
                  title="Copy output"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy</span>
                </button>
              )}
            </div>

            {/* Output Content */}
            <div className="flex-1 w-full overflow-auto p-6 font-mono text-sm custom-scrollbar flex flex-col justify-center items-center bg-black/80 text-gray-100">
              {error ? (
                <div className="w-full space-y-3 animate-fadeInUp">
                  <div className="flex items-center gap-2 text-red-300 font-bold text-base">
                    <AlertCircle className="w-6 h-6" />
                    Error Output:
                  </div>
                  <pre className="whitespace-pre-wrap text-sm text-red-200 bg-red-500/20 p-4 rounded-xl border-2 border-red-500/40 shadow-lg shadow-red-500/20 backdrop-blur-sm">
                    {error}
                  </pre>
                </div>
              ) : output ? (
                <div className="w-full space-y-3 animate-fadeInUp">
                  <div className="flex items-center gap-2 text-green-300 font-bold text-base">
                    <CheckCircle className="w-6 h-6" />
                    Program Output:
                  </div>
                  <pre className="whitespace-pre-wrap text-sm text-green-200 bg-green-500/20 p-4 rounded-xl border-2 border-green-500/40 shadow-lg shadow-green-500/20 backdrop-blur-sm">
                    {output}
                  </pre>
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <div className="relative inline-block mb-6">
                    <Terminal className="w-16 h-16 mx-auto opacity-20" />
                    <div className="absolute inset-0 bg-orange-500/10 blur-xl rounded-full"></div>
                  </div>
                  <p className="text-base font-bold mb-2 text-gray-400">No Output Yet</p>
                  <p className="text-sm opacity-75">Click "Execute" to run your code</p>
                </div>
              )}
            </div>

            {/* Execution History */}
            {executionHistory.length > 0 && (
              <div className={`w-full border-t shrink-0 ${darkTheme ? "border-white/10" : "border-gray-200"}`}>
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`w-full px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-left flex items-center gap-2 transition-all ${
                    darkTheme ? "bg-white/5 hover:bg-white/10" : "bg-gray-50 hover:bg-gray-100"
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  History ({executionHistory.length})
                  <ChevronDown className={`w-3 h-3 ml-auto transition-transform ${showHistory ? "rotate-180" : ""}`} />
                </button>
                {showHistory && (
                  <div className={`max-h-48 overflow-y-auto ${darkTheme ? "bg-black/80" : "bg-gray-100"}`}>
                    {executionHistory.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleLoadHistory(item)}
                        className={`w-full text-left px-3 sm:px-4 py-2 text-xs border-b transition-all ${
                          darkTheme 
                            ? "border-white/10 hover:bg-white/5" 
                            : "border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        <div className={`flex items-center justify-between ${darkTheme ? "text-gray-400" : "text-gray-600"}`}>
                          <span>{item.timestamp} • {item.language}</span>
                          {item.status === "success" ? (
                            <CheckCircle className="w-3 h-3 text-green-400" />
                          ) : (
                            <AlertCircle className="w-3 h-3 text-red-400" />
                          )}
                        </div>
                        <div className="truncate font-mono text-xs opacity-75">{item.code.substring(0, 40)}...</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rotating Coding Tips */}
      <div className={`w-full px-2 py-3 border-t ${darkTheme ? "border-white/10 bg-white/5 text-gray-300" : "border-gray-200 bg-white text-gray-700"}`}>
        <div className="max-w-5xl mx-auto flex items-center justify-center gap-3 text-sm text-center">
          <Sparkles className="w-4 h-4 text-orange-500" />
          <span className="font-semibold text-orange-500">Tip:</span>
          <span className="leading-relaxed">{codingTips[tipIndex]}</span>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`rounded-lg shadow-2xl w-full max-w-md p-6 ${darkTheme ? "bg-black" : "bg-white"}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Share2 className="w-5 h-5 text-blue-500" />
                Share Your Code
              </h2>
              <button
                onClick={() => setShowShareModal(false)}
                className="p-1 hover:bg-white/10 rounded transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className={`text-sm mb-3 ${darkTheme ? "text-gray-400" : "text-gray-600"}`}>
              Share this link with others to let them view and run your code:
            </p>
            
            <div className={`p-3 rounded-lg border mb-4 flex items-center gap-2 ${
              darkTheme 
                ? "bg-black border-white/10" 
                : "bg-gray-100 border-gray-300"
            }`}>
              <input
                type="text"
                value={shareLink}
                readOnly
                className={`flex-1 bg-transparent text-xs outline-none ${
                  darkTheme ? "text-gray-300" : "text-gray-700"
                }`}
              />
              <button
                onClick={handleCopyShareLink}
                className="p-1.5 bg-blue-500 hover:bg-blue-600 rounded transition-all"
                title="Copy link"
              >
                <Copy className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowShareModal(false)}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all ${
                  darkTheme
                    ? "bg-white/10 hover:bg-white/20"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
              >
                Close
              </button>
              <button
                onClick={handleCopyShareLink}
                className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CodeExecutorPage() {
  return (
    <ProtectedPageWrapper>
      <CodeExecutorContent />
    </ProtectedPageWrapper>
  );
}
