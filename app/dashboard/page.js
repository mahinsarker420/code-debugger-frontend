"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, User, Bug, Terminal, ShieldCheck, ArrowRight, LayoutDashboard, Wand2, LogOut, BookOpen, Code2, Zap, Crown, TrendingUp, Activity,Facebook, Instagram, Linkedin, 
  Twitter, Github } from "lucide-react";
import { ProtectedPageWrapper, useAuth } from "@/app/hooks/useAuth";

function DashboardContent() {
  const { user, logout } = useAuth();
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const tools = [
    {
      title: "Profile",
      href: "/profile",
      icon: <User className="w-7 h-7" />,
      description: "Customize your account, manage security, and personalize your experience.",
      gradient: "from-blue-500/20 to-cyan-500/20",
      borderGradient: "from-blue-500/50 to-cyan-500/50",
      iconBg: "bg-gradient-to-br from-blue-500/20 to-cyan-500/20",
      iconColor: "text-cyan-400",
    },
    {
      title: "Debugger",
      href: "/debugger",
      icon: <Bug className="w-7 h-7" />,
      description: "Advanced debugging with breakpoints, step execution, and live variable inspection.",
      gradient: "from-red-500/20 to-pink-500/20",
      borderGradient: "from-red-500/50 to-pink-500/50",
      iconBg: "bg-gradient-to-br from-red-500/20 to-pink-500/20",
      iconColor: "text-pink-400",
    },
    {
      title: "Code Executor",
      href: "/sandbox",
      icon: <Terminal className="w-7 h-7" />,
      description: "Test and execute code snippets in a secure isolated sandbox environment.",
      gradient: "from-green-500/20 to-emerald-500/20",
      borderGradient: "from-green-500/50 to-emerald-500/50",
      iconBg: "bg-gradient-to-br from-green-500/20 to-emerald-500/20",
      iconColor: "text-emerald-400",
    },
  ];

  const stats = [
    { icon: <Activity className="w-5 h-5" />, label: "Status", value: "Active", color: "text-green-400" },
    { icon: <Crown className="w-5 h-5" />, label: "Role", value: user?.role || "Member", color: "text-yellow-400" },
    { icon: <Zap className="w-5 h-5" />, label: "Tools", value: "3 Available", color: "text-orange-400" },
  ];

   const socialLinks = [
    { name: "Facebook", icon: <Facebook className="w-5 h-5" />, url: "#" },
    { name: "Instagram", icon: <Instagram className="w-5 h-5" />, url: "#" },
    { name: "LinkedIn", icon: <Linkedin className="w-5 h-5" />, url: "#" },
    { name: "Twitter", icon: <Twitter className="w-5 h-5" />, url: "#" },
    { name: "GitHub", icon: <Github className="w-5 h-5" />, url: "#" },
  ];
  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Navigation Bar */}
      <nav className={`relative z-50 border-b border-white/10 bg-black/80 backdrop-blur-xl transition-all duration-700 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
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
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 font-semibold border border-orange-500/30"
              >
                Dashboard
              </Link>
              <Link
                href="/sandbox"
                className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all font-medium"
              >
                Code Executor
              </Link>
              <Link
                href="/debugger"
                className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all font-medium"
              >
                Debugger
              </Link>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 transition-all"
              >
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-white">{user?.username || "Profile"}</span>
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-300 hover:text-red-200 transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pt-20 relative z-10">
        {/* Header Section */}
        <header className={`transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-8"}`}>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl section-border">
            {/* Animated gradient border effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-purple-500/20 to-blue-500/20 opacity-50 blur-xl"></div>
            
            <div className="relative p-6 sm:p-10">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                {/* Left: Welcome Section */}
                <div className="space-y-5 flex-1">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500/20 to-purple-500/20 border border-orange-500/30">
                    <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                    <span className="text-sm font-semibold bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent">
                      Dashboard
                    </span>
                  </div>
                  
                  <div>
                    <h1 className="text-4xl sm:text-5xl font-black mb-3 bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                      Welcome back{user?.first_name ? `, ${user.first_name}` : ""}
                      <span className="text-orange-500">!</span>
                    </h1>
                    <p className="text-gray-400 text-lg max-w-2xl leading-relaxed">
                      Your complete debugging suite is ready. Choose a tool below to start analyzing, debugging, or executing code with powerful AI assistance.
                    </p>
                  </div>

                  {/* User Info Pills */}
                  <div className="flex flex-wrap gap-3">
                    <div className="px-4 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur-sm">
                      <span className="text-sm text-gray-400">👤 </span>
                      <span className="text-sm font-medium text-white">{user?.username || "User"}</span>
                    </div>
                    <div className="px-4 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur-sm">
                      <span className="text-sm text-gray-400">✉️ </span>
                      <span className="text-sm font-medium text-white">{user?.email || "Not provided"}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/profile"
                      className="group inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/50 hover:scale-105 active:scale-95"
                    >
                      <User className="w-4 h-4" />
                      My Profile
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      href="/debugger"
                      className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-white/10 bg-white/5 backdrop-blur-sm text-white hover:border-orange-500/50 hover:bg-white/10 transition-all duration-300 font-semibold"
                    >
                      <Bug className="w-4 h-4" />
                      Start Debugging
                    </Link>
                    <button
                      onClick={logout}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-red-500/30 bg-red-500/10 backdrop-blur-sm text-red-300 hover:border-red-500/60 hover:bg-red-500/20 transition-all duration-300 font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>

                {/* Right: Stats Cards */}
                <div className="flex flex-col gap-3 min-w-[240px]">
                  {stats.map((stat, idx) => (
                    <div
                      key={stat.label}
                      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 transition-all duration-500 hover:scale-105 hover:shadow-xl section-border ${isLoaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}
                      style={{ transitionDelay: `${idx * 100}ms` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">{stat.label}</p>
                          <p className="text-xl font-bold text-white">{stat.value}</p>
                        </div>
                        <div className={`${stat.color}`}>
                          {stat.icon}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Tools Grid */}
        <section className={`mt-8 transition-all duration-1000 delay-300 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
              <Code2 className="w-7 h-7 text-orange-500" />
              Your Tools
            </h2>
            <p className="text-gray-400">Select a tool to begin your development workflow</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {tools.map((tool, idx) => (
              <Link
                key={tool.title}
                href={tool.href}
                onMouseEnter={() => setHoveredCard(idx)}
                onMouseLeave={() => setHoveredCard(null)}
                className="group relative overflow-hidden rounded-3xl transition-all duration-500 hover:scale-[1.02] active:scale-95"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                {/* Animated gradient border */}
                <div className={`absolute inset-0 bg-gradient-to-br ${tool.borderGradient} opacity-50 blur-xl group-hover:opacity-100 transition-opacity duration-500`}></div>
                
                {/* Card content */}
                <div className="relative h-full border border-white/10 rounded-3xl bg-white/5 backdrop-blur-xl p-8 transition-all duration-300 section-border">
                  {/* Background pattern */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`}></div>
                  
                  <div className="relative z-10">
                    {/* Icon */}
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${tool.iconBg} ${tool.iconColor} mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                      {tool.icon}
                    </div>

                    {/* Title and Description */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 group-hover:bg-clip-text transition-all">
                          {tool.title}
                        </h3>
                        <ArrowRight className={`w-5 h-5 text-gray-500 group-hover:${tool.iconColor} group-hover:translate-x-1 transition-all duration-300`} />
                      </div>
                      <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                        {tool.description}
                      </p>
                    </div>

                    {/* Hover indicator */}
                    <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-gray-500 group-hover:text-orange-400 transition-colors">
                      <span>Launch Tool</span>
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Tips Section */}
        <section className={`mt-8 transition-all duration-1000 delay-500 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 section-border">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-full blur-3xl"></div>
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30">
                  <ShieldCheck className="w-6 h-6 text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Pro Tips for Efficient Debugging</h2>
              </div>
              
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all duration-300 hover:scale-105 section-border">
                  <div className="text-3xl mb-3">🎯</div>
                  <h3 className="font-semibold text-white mb-2">Keep Profile Updated</h3>
                  <p className="text-sm text-gray-400">Personalized error explanations based on your profile settings.</p>
                </div>
                
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all duration-300 hover:scale-105 section-border">
                  <div className="text-3xl mb-3">⚡</div>
                  <h3 className="font-semibold text-white mb-2">Sandbox First</h3>
                  <p className="text-sm text-gray-400">Reproduce errors in the sandbox, then debug with breakpoints.</p>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-orange-500/20 to-purple-500/20 border border-orange-500/30 text-orange-300 font-semibold hover:scale-105 transition-transform cursor-pointer">
                <BookOpen className="w-5 h-5" />
                Need help? Check our documentation
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className={`relative z-10 border-t border-white/10 bg-black/80 backdrop-blur-xl mt-16 transition-all duration-1000 delay-700 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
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
                    className="bg-white/10 hover:bg-orange-500 text-gray-400 hover:text-white p-3 rounded-lg transition-all duration-300 hover:scale-110 transform"
                    aria-label={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-white/10 pt-8 text-center">
            <p className="text-gray-400">© 2025 CodeDebugger. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedPageWrapper>
      <DashboardContent />
    </ProtectedPageWrapper>
  );
}
