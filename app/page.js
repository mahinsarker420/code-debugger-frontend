"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Code2, Bug, Play, Eye, CheckCircle, Save, AlertCircle, 
  Zap, Database, Terminal, Facebook, Instagram, Linkedin, 
  Twitter, Github, ArrowRight, BookOpen, LogOut, Sparkles, User, ChevronDown
} from "lucide-react";
import { useAuth } from "@/app/hooks/useAuth";

export default function HomePage() {
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [runOutput, setRunOutput] = useState("Sum: 15");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const runTimer = useRef(null);
  // Removed demoTimer/demoStep; using real debugger flow
  const [vars, setVars] = useState({ numbers: [1, 2, 3, 4, 5], total: "-", result: "-" });
  const [loopIndex, setLoopIndex] = useState(0);
  const [currentLineIdx, setCurrentLineIdx] = useState(0);
  const [breakpoints, setBreakpoints] = useState(new Set());
  const dbgTimer = useRef(null);
  const { isAuthenticated, isLoading, user, logout } = useAuth();

  const lineOrder = [1, 2, 3, 4, 5, 7, 8];
  const lineLabels = {
    1: "Define function",
    2: "Initialize total",
    3: "Loop header",
    4: "Accumulate",
    5: "Return total",
    7: "Call function",
    8: "Print result",
  };

  const features = [
    {
      icon: <Bug className="w-12 h-12" />,
      title: "Step-by-Step Debugging",
      description: "Execute code line by line and understand what happens at each step",
    },
    {
      icon: <Database className="w-12 h-12" />,
      title: "Variable Tracking",
      description: "Watch variable changes in real-time as your code executes",
    },
    {
      icon: <AlertCircle className="w-12 h-12" />,
      title: "Error Explanation",
      description: "Human-readable error messages that help you learn and fix issues",
    },
    {
      icon: <Save className="w-12 h-12" />,
      title: "Session Save",
      description: "Resume debugging anytime - your progress is automatically saved",
    },
  ];

  const howItWorks = [
    {
      icon: <Code2 className="w-10 h-10" />,
      title: "Write or Paste Code",
      description: "Drop your snippet into the editor or start from scratch in seconds.",
    },
    {
      icon: <Play className="w-10 h-10" />,
      title: "Run in Playground",
      description: "Execute instantly to get a feel for the output and errors.",
    },
    {
      icon: <Bug className="w-10 h-10" />,
      title: "Step Through Visually",
      description: "Walk line by line with a visual timeline and breakpoints.",
    },
    {
      icon: <Eye className="w-10 h-10" />,
      title: "Track Variables Live",
      description: "Watch values mutate in real-time with a side-by-side variable panel.",
    },
    {
      icon: <CheckCircle className="w-10 h-10" />,
      title: "Fix, Save, Repeat",
      description: "Apply fixes, save sessions, and rerun until everything is green.",
    },
  ];

  const languages = [
    { name: "Python", icon: "🐍", enabled: true, color: "from-blue-500 to-yellow-500" },
    { name: "C", icon: "🔤", enabled: false, color: "from-gray-500 to-gray-600", comingSoon: true },
    { name: "C++", icon: "⚡", enabled: false, color: "from-gray-500 to-gray-600", comingSoon: true },
    { name: "Java", icon: "☕", enabled: false, color: "from-gray-500 to-gray-600", comingSoon: true },
  ];


  const socialLinks = [
    { name: "Facebook", icon: <Facebook className="w-5 h-5" />, url: "#" },
    { name: "Instagram", icon: <Instagram className="w-5 h-5" />, url: "#" },
    { name: "LinkedIn", icon: <Linkedin className="w-5 h-5" />, url: "#" },
    { name: "Twitter", icon: <Twitter className="w-5 h-5" />, url: "#" },
    { name: "GitHub", icon: <Github className="w-5 h-5" />, url: "#" },
  ];

  useEffect(() => {
    setIsLoaded(true);
    const sliderInterval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % howItWorks.length);
    }, 3200);

    return () => {
      clearInterval(sliderInterval);
      if (runTimer.current) clearTimeout(runTimer.current);
    };
  }, [howItWorks.length]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, router]);

  const isLineActive = (lineNumber) => lineOrder[currentLineIdx] === lineNumber;

  const toggleBreakpoint = (line) => {
    setBreakpoints((prev) => {
      const next = new Set(prev);
      if (next.has(line)) next.delete(line);
      else next.add(line);
      return next;
    });
  };

  const initDebugger = () => {
    if (dbgTimer.current) clearTimeout(dbgTimer.current);
    if (runTimer.current) clearTimeout(runTimer.current);
    setIsRunning(false);
    setVars({ numbers: [1, 2, 3, 4, 5], total: "-", result: "-" });
    setLoopIndex(0);
    setCurrentLineIdx(0);
    setRunOutput("Waiting...");
  };

  const stepOnce = () => {
    setVars((currentVars) => {
      setLoopIndex((currentLoop) => {
        setCurrentLineIdx((currentIdx) => {
          const line = lineOrder[currentIdx];
          const numbersLen = currentVars.numbers.length;
          let newVars = currentVars;
          let newLoop = currentLoop;
          let newOutput = "";

          // Execute current line
          switch (line) {
            case 1:
              newOutput = "Define function";
              break;
            case 2:
              newVars = { ...currentVars, total: 0 };
              newOutput = "Initialize total = 0";
              break;
            case 3:
              newOutput = currentLoop < numbersLen ? `Loop iteration ${currentLoop + 1}` : "Loop complete";
              break;
            case 4:
              const prevTotal = typeof currentVars.total === "number" ? currentVars.total : 0;
              const add = currentVars.numbers[currentLoop] ?? 0;
              const nextTotal = prevTotal + add;
              newVars = { ...currentVars, total: nextTotal };
              newLoop = currentLoop + 1;
              newOutput = `total += ${add} → ${nextTotal}`;
              break;
            case 5:
              newVars = { ...currentVars, result: currentVars.total };
              newOutput = `Return ${currentVars.total}`;
              break;
            case 7:
              newOutput = "Call calculate_sum([1,2,3,4,5])";
              break;
            case 8:
              const finalValue = typeof currentVars.result === "number" ? currentVars.result : currentVars.total;
              newOutput = `Sum: ${finalValue}`;
              break;
          }

          setRunOutput(newOutput);

          // Calculate next line
          let tempLoop = line === 4 ? newLoop : currentLoop;
          let nextIdx = currentIdx;

          switch (line) {
            case 1:
              nextIdx = lineOrder.indexOf(2);
              break;
            case 2:
              nextIdx = lineOrder.indexOf(3);
              break;
            case 3:
              nextIdx = tempLoop < numbersLen ? lineOrder.indexOf(4) : lineOrder.indexOf(5);
              break;
            case 4:
              nextIdx = tempLoop < numbersLen ? lineOrder.indexOf(3) : lineOrder.indexOf(5);
              break;
            case 5:
              nextIdx = lineOrder.indexOf(7);
              break;
            case 7:
              nextIdx = lineOrder.indexOf(8);
              break;
            case 8:
              nextIdx = currentIdx; // stay at end
              break;
          }

          const done = line === 8;
          const nextLine = lineOrder[nextIdx];
          const paused = breakpoints.has(nextLine) && !done;

          if (paused || done) {
            setIsRunning(false);
          }

          // Store result for return
          setTimeout(() => {
            if (newVars !== currentVars) setVars(newVars);
            if (newLoop !== currentLoop) setLoopIndex(newLoop);
          }, 0);

          return nextIdx;
        });
        return currentLoop;
      });
      return currentVars;
    });

    return { done: false, paused: false };
  };

  const handleNextStep = () => {
    if (!isRunning) {
      stepOnce();
    }
  };

  const handleResetSteps = () => {
    if (runTimer.current) clearTimeout(runTimer.current);
    if (dbgTimer.current) clearTimeout(dbgTimer.current);
    setBreakpoints(new Set());
    initDebugger();
  };

  const handleDemoRun = () => {
    // Prevent multiple runs
    if (isRunning) return;
    
    // Reset to fresh state
    initDebugger();
    
    // Small delay to let reset complete
    setTimeout(() => {
      setIsRunning(true);
      
      // Recursive execution tick
      const executeTick = () => {
        stepOnce();
        
        // Continue after a delay
        dbgTimer.current = setTimeout(() => {
          // Check if we should continue
          setCurrentLineIdx((idx) => {
            const currentLine = lineOrder[idx];
            if (currentLine === 8) {
              // End of execution
              setIsRunning(false);
              if (dbgTimer.current) clearTimeout(dbgTimer.current);
              return idx;
            }
            
            // Continue ticking
            executeTick();
            return idx;
          });
        }, 600);
      };
      
      executeTick();
    }, 50);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      {/* 1️⃣ Header / Navigation Bar */}
      <nav className={`fixed top-0 w-full bg-gray-900/95 backdrop-blur-lg border-b border-gray-800 z-50 transition-all duration-700 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2 group">
              <Code2 className="w-8 h-8 text-orange-500 group-hover:scale-110 transition-transform duration-300" />
              <span className="text-2xl font-bold text-white">CodeDebugger</span>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-1">
              <Link href="/" className="text-white px-4 py-2 rounded-md bg-orange-500/10 font-medium">
                Home
              </Link>
              <a href="#demo" className="text-gray-300 hover:text-white hover:bg-gray-800 px-4 py-2 rounded-md transition-all duration-300 cursor-pointer">
                Play Demo
              </a>
              {/* Only show these if authenticated */}
              {isAuthenticated && (
                <>
                  <Link href="/dashboard" className="text-gray-300 hover:text-white hover:bg-gray-800 px-4 py-2 rounded-md transition-all duration-300 font-semibold">
                    Dashboard
                  </Link>
                  <Link href="/sandbox" className="text-gray-300 hover:text-white hover:bg-gray-800 px-4 py-2 rounded-md transition-all duration-300">
                    Code Executor
                  </Link>
                  <Link href="/debugger" className="text-gray-300 hover:text-white hover:bg-gray-800 px-4 py-2 rounded-md transition-all duration-300">
                    Debugger
                  </Link>
                </>
              )}
              {!isAuthenticated && (
                <>
                  <Link href="/login" className="text-gray-300 hover:text-white hover:bg-gray-800 px-4 py-2 rounded-md transition-all duration-300">
                    Login
                  </Link>
                  <Link href="/register" className="text-gray-300 hover:text-white hover:bg-gray-800 px-4 py-2 rounded-md transition-all duration-300">
                    Register
                  </Link>
                </>
              )}
              {isAuthenticated && (
                <span className="text-gray-300 px-4 py-2">Welcome, {user?.username || "User"}</span>
              )}
            </div>

            {/* CTA Button */}
            {!isAuthenticated ? (
              <Link
                href="/register"
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-md transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/50 hover:scale-105 transform font-semibold"
              >
                Get Started
              </Link>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-md transition-all duration-300 font-semibold"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{user?.username || "Profile"}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {/* Profile Dropdown Menu */}
                {showProfileMenu && (
                  <div className="absolute top-12 right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-700 py-2 z-50">
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 px-4 py-2 text-gray-200 hover:bg-gray-700 hover:text-white transition-colors"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User className="w-4 h-4" />
                      Profile Settings
                    </Link>
                    <button
                      onClick={logout}
                      className="w-full text-left flex items-center gap-3 px-4 py-2 text-gray-200 hover:bg-red-600/20 hover:text-red-400 transition-colors border-t border-gray-700 mt-2 pt-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* 2️⃣ Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className={`transition-all duration-1000 ${isLoaded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"}`}>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight">
                Debug Your Code <span className="bg-clip-text text-transparent bg-linear-to-r from-orange-400 to-orange-600">Line by Line</span> — Visually
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 mb-8">
                Interactive code execution and debugging for learners and developers.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/debugger"}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/50 hover:scale-105 transform inline-flex items-center justify-center gap-2"
                >
                  {isAuthenticated ? "Open Dashboard" : "Start Debugging"}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/playground"
                  className="border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105 transform inline-flex items-center justify-center gap-2"
                >
                  View Playground
                  <Play className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Right Illustration */}
            <div className={`transition-all duration-1000 delay-300 ${isLoaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"}`}>
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 shadow-2xl">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-2 text-gray-400 text-sm">debugger.py</span>
                </div>
                <pre className="text-sm font-mono overflow-x-auto">
                  <code>
                    <span className="text-gray-500">1</span> <span className="text-purple-400">def</span> <span className="text-yellow-400">debug_code</span>(<span className="text-blue-400">value</span>):
                    {"\n"}
                    <span className="text-gray-500">2</span>     <span className="text-gray-400"># Step through execution</span>
                    {"\n"}
                    <span className="text-gray-500 bg-orange-500/20">3</span> <span className="bg-orange-500/20">    result = value * 2</span>
                    {"\n"}
                    <span className="text-gray-500">4</span>     <span className="text-purple-400">return</span> result
                    {"\n\n"}
                    <span className="text-gray-400">→ Variables:</span>
                    {"\n"}
                    <span className="text-green-400">  value = 5</span>
                    {"\n"}
                    <span className="text-green-400">  result = 10</span>
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3️⃣ Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-400">Everything you need to master debugging</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:bg-gray-800 hover:border-orange-500 hover:shadow-2xl hover:shadow-orange-500/50 hover:scale-105 transform cursor-pointer transition-all duration-300 ease-in-out ${
                  isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                }`}
                style={{ 
                  transitionDelay: isLoaded ? '0ms' : `${400 + index * 100}ms`
                }}
              >
                <div className="text-orange-500 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4️⃣ How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-xl text-gray-400">A smooth, visual flow without the clutter of step numbers</p>
          </div>

          <div className="relative max-w-5xl mx-auto">
            {/* Ambient glows */}
            <div className="pointer-events-none absolute -inset-10 -z-10">
              <div className="absolute -left-10 top-0 h-40 w-40 bg-orange-500/20 blur-3xl" />
              <div className="absolute right-0 bottom-0 h-48 w-48 bg-purple-500/10 blur-3xl" />
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-gray-800 bg-linear-to-br from-gray-900/80 via-gray-900/50 to-gray-800/70 backdrop-blur-xl shadow-[0_20px_80px_-30px_rgba(0,0,0,0.8)]">
              {/* Decorative grid */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.04),transparent_25%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.04),transparent_20%),radial-gradient(circle_at_50%_100%,rgba(255,255,255,0.04),transparent_25%)]" />

              {howItWorks.map((item, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 px-8 sm:px-12 py-12 flex flex-col justify-center transition-all duration-700 ease-out ${
                    index === currentStep
                      ? "opacity-100 translate-x-0"
                      : index < currentStep
                        ? "opacity-0 -translate-x-10"
                        : "opacity-0 translate-x-10"
                  }`}
                  aria-hidden={index !== currentStep}
                >
                  <div className="inline-flex items-center gap-4 mb-6 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-300">
                    {item.icon}
                    <span className="uppercase tracking-[0.2em] text-xs">Flow {index + 1}/{howItWorks.length}</span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-semibold text-white mb-4 leading-tight">{item.title}</h3>
                  <p className="text-lg text-gray-200 leading-relaxed max-w-3xl">{item.description}</p>
                </div>
              ))}

              {/* Spacer to preserve height */}
              <div className="invisible px-8 sm:px-12 py-12">
                <div className="inline-flex items-center gap-4 mb-6 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-300">
                  <Code2 className="w-10 h-10" />
                  <span className="uppercase tracking-[0.2em] text-xs">Flow</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-semibold mb-4">Placeholder</h3>
                <p className="text-lg leading-relaxed">Keeps layout stable during transitions.</p>
              </div>

              {/* Slider Controls */}
              <div className="relative flex items-center justify-between px-6 pb-8 pt-4">
                <button
                  onClick={() => setCurrentStep((prev) => (prev - 1 + howItWorks.length) % howItWorks.length)}
                  className="flex items-center gap-2 rounded-full border border-gray-700 bg-gray-800/80 px-4 py-2 text-sm text-white hover:border-orange-500 hover:text-orange-300 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300"
                >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                  Prev
                </button>

                <div className="flex items-center gap-3">
                  {howItWorks.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className={`h-3 rounded-full transition-all duration-300 ${
                        index === currentStep ? "w-10 bg-orange-500" : "w-3 bg-gray-600"
                      }`}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => setCurrentStep((prev) => (prev + 1) % howItWorks.length)}
                  className="flex items-center gap-2 rounded-full border border-gray-700 bg-gray-800/80 px-4 py-2 text-sm text-white hover:border-orange-500 hover:text-orange-300 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5️⃣ Supported Languages Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Supported Languages</h2>
            <p className="text-xl text-gray-400">Start with Python, more languages coming soon</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {languages.map((lang, index) => (
              <div
                key={index}
                className={`relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-8 ${
                  lang.enabled 
                    ? "hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/20 cursor-pointer hover:scale-110" 
                    : "opacity-50 cursor-not-allowed"
                } transform transition-all duration-300 ease-in-out ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
                style={{ 
                  transitionDelay: isLoaded ? '0ms' : `${700 + index * 100}ms`
                }}
              >
                {!lang.enabled && (
                  <div className="absolute top-2 right-2 bg-gray-700 text-gray-400 text-xs px-2 py-1 rounded">
                    Coming Soon
                  </div>
                )}
                <div className="text-center">
                  <div className="text-5xl mb-3">{lang.icon}</div>
                  <h3 className="text-xl font-semibold text-white">{lang.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6️⃣ Demo / Preview Section */}
      <section id="demo" className="py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">See It In Action</h2>
            <p className="text-xl text-gray-400">Experience our powerful debugging interface</p>
          </div>
          <div className={`transition-all duration-1000 delay-300 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            <div className="bg-gray-800/50 backdrop-blur-sm border-2 border-gray-700 rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center space-x-2 bg-gray-900 px-4 py-3 border-b border-gray-700">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="ml-4 text-gray-400 text-sm font-medium">CodeDebugger Interface</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-700">
                {/* Code Editor */}
                <div className="lg:col-span-2 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                      <Code2 className="w-5 h-5 text-orange-500" />
                      Code Editor
                    </h3>
                    <button
                      onClick={handleDemoRun}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1 rounded text-sm flex items-center gap-2 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/30 disabled:opacity-60"
                      disabled={isRunning}
                    >
                      {isRunning ? (
                        <span className="h-4 w-4 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      {isRunning ? "Running" : "Run"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between mb-2 text-xs text-gray-400">
                    <span>Step: {lineLabels[lineOrder[currentLineIdx]]}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleResetSteps}
                        className="px-3 py-1 rounded bg-gray-800 border border-gray-700 hover:border-orange-500 text-gray-300 hover:text-white transition-colors"
                      >
                        Reset
                      </button>
                      <button
                        onClick={handleNextStep}
                        className="px-3 py-1 rounded bg-gray-800 border border-gray-700 hover:border-orange-500 text-gray-300 hover:text-white transition-colors"
                      >
                        Next line
                      </button>
                    </div>
                  </div>
                  <pre className="text-sm font-mono bg-gray-900 p-4 rounded-lg overflow-x-auto">
                    <code>
                      <button onClick={() => toggleBreakpoint(1)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(1) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(1) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        1
                      </span>{"  "}<span className="text-purple-400">def</span> <span className="text-yellow-400">calculate_sum</span>(<span className="text-blue-400">numbers</span>):
                      {"\n"}
                      <button onClick={() => toggleBreakpoint(2)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(2) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(2) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        2
                      </span>{"      "}total = <span className="text-green-400">0</span>
                      {"\n"}
                      <button onClick={() => toggleBreakpoint(3)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(3) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(3) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        3
                      </span>{"      "}<span className="text-purple-400">for</span> num <span className="text-purple-400">in</span> numbers:
                      {"\n"}
                      <button onClick={() => toggleBreakpoint(4)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(4) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(4) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        4
                      </span>{"          "}total += num
                      {"\n"}
                      <button onClick={() => toggleBreakpoint(5)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(5) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(5) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        5
                      </span>{"      "}<span className="text-purple-400">return</span> total
                      {"\n\n"}
                      <button onClick={() => toggleBreakpoint(7)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(7) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(7) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        7
                      </span>{"  "}result = calculate_sum([<span className="text-green-400">1, 2, 3, 4, 5</span>])
                      {"\n"}
                      <button onClick={() => toggleBreakpoint(8)} className={`inline-flex items-center mr-2 align-middle cursor-pointer hover:scale-125 transition-transform ${breakpoints.has(8) ? "text-red-500" : "text-gray-600 hover:text-red-400"}`} title="Toggle breakpoint">●</button>
                      <span className={`text-gray-500 ${isLineActive(8) ? "bg-orange-500/10 border-l-2 border-orange-500 pl-2" : "pl-2"}`}>
                        8
                      </span>{"  "}<span className="text-purple-400">print</span>(<span className="text-green-400">"Sum:"</span>, result)
                    </code>
                  </pre>
                </div>
                {/* Variable Panel & Console */}
                <div className="p-6 space-y-6">
                  {/* Variable Panel */}
                  <div>
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <Database className="w-5 h-5 text-orange-500" />
                      Variable Panel
                    </h3>
                    <div className="bg-gray-900 p-4 rounded-lg space-y-2">
                      <div className="text-sm">
                        <span className="text-blue-400">numbers:</span>
                        <span className="text-gray-300 ml-2">[{vars.numbers.join(", ")}]</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-blue-400">total:</span>
                        <span className="text-green-400 ml-2">{typeof vars.total === "number" ? vars.total : "-"}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-blue-400">result:</span>
                        <span className="text-green-400 ml-2">{typeof vars.result === "number" ? vars.result : "-"}</span>
                      </div>
                    </div>
                  </div>
                  {/* Console Output */}
                  <div>
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-orange-500" />
                      Console Output
                    </h3>
                    <div className="bg-gray-900 p-4 rounded-lg space-y-2">
                      <div className={`text-sm ${isRunning ? "text-orange-300" : "text-green-400"}`}>
                        {runOutput}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-2">
                        {isRunning ? (
                          <span className="h-3 w-3 border-2 border-gray-400/70 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <span className="text-green-400">✓</span>
                        )}
                        {isRunning ? "Executing..." : "Executed successfully"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7️⃣ Call To Action Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-linear-to-r from-orange-600/20 to-orange-500/20">
        <div className="max-w-4xl mx-auto text-center">
          <div className={`transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
            {!isAuthenticated ? (
              <>
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to debug smarter?</h2>
                <p className="text-xl text-gray-300 mb-8">Join developers who are mastering code debugging with our interactive platform</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href="/register"
                    className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-12 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/50 hover:scale-110 transform"
                  >
                    Create Free Account
                  </Link>
                  <Link
                    href="/login"
                    className="inline-block border-2 border-white text-white hover:bg-white hover:text-gray-900 px-12 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:scale-110 transform"
                  >
                    Login
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">You're in! Explore every feature.</h2>
                <p className="text-xl text-gray-300 mb-8">All tools are unlocked — jump straight into your workflow.</p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
                  <Link
                    href="/debugger"
                    className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-10 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/50 hover:scale-110 transform"
                  >
                    Open Debugger
                  </Link>
                  <Link
                    href="/sandbox"
                    className="inline-block border-2 border-white text-white hover:bg-white hover:text-gray-900 px-10 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:scale-110 transform"
                  >
                    Run Code Sandbox
                  </Link>
                  <Link
                    href="/profile"
                    className="inline-block bg-gray-900/70 border-2 border-white text-white hover:bg-white hover:text-gray-900 px-10 py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:scale-110 transform"
                  >
                    Profile & Settings
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 8️⃣ Footer */}
      <footer className="bg-gray-900/95 border-t border-gray-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand Column */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Code2 className="w-8 h-8 text-orange-500" />
                <span className="text-2xl font-bold text-white">CodeDebugger</span>
              </div>
              <p className="text-gray-400">
                Interactive code execution and debugging for learners and developers.
              </p>
            </div>


            {/* Social Links Column */}
            <div>
              <h3 className="text-white font-semibold mb-4">Follow Us</h3>
              <div className="flex flex-wrap gap-3 ">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gray-800 hover:bg-orange-500 text-gray-400 hover:text-white p-3 rounded-lg transition-all duration-300 hover:scale-110 transform"
                    aria-label={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400">© 2025 CodeDebugger. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
