"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";
import {
  Code2, ArrowLeft, Upload, LogOut, Mail, User
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const darkTheme = true;
  const [mounted, setMounted] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);
  const [showUsernameForm, setShowUsernameForm] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [usernameSuccess, setUsernameSuccess] = useState("");
  const [isChangingUsername, setIsChangingUsername] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    // Load profile picture from localStorage
    const savedProfilePic = localStorage.getItem("profile_picture");
    if (savedProfilePic) {
      setProfilePicture(savedProfilePic);
    }
  }, []);

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result);
        localStorage.setItem("profile_picture", reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUsernameChange = async (e) => {
    e.preventDefault();
    setUsernameError("");
    setUsernameSuccess("");

    if (!newUsername || !newUsername.trim()) {
      setUsernameError("Username cannot be empty");
      return;
    }

    if (newUsername.trim() === user?.username) {
      setUsernameError("New username must be different from current username");
      return;
    }

    if (newUsername.length < 3) {
      setUsernameError("Username must be at least 3 characters");
      return;
    }

    if (newUsername.length > 30) {
      setUsernameError("Username must be less than 30 characters");
      return;
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(newUsername)) {
      setUsernameError("Username can only contain letters, numbers, underscores, and hyphens");
      return;
    }

    setIsChangingUsername(true);

    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch("/api/user/update-profile", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          username: newUsername.trim(),
        }),
      });

      let data;
      try {
        data = await res.json();
      } catch (jsonError) {
        throw new Error(`Server error: Unable to parse response (Status: ${res.status})`);
      }

      if (!res.ok) {
        throw new Error(data?.detail || data?.error || data?.message || "Failed to change username");
      }

      const oldUserData = JSON.parse(localStorage.getItem("user_data") || "{}");
      localStorage.setItem("user_data", JSON.stringify({...oldUserData, username: newUsername.trim()}));

      setUsernameSuccess("Username changed successfully!");
      setNewUsername("");
      setShowUsernameForm(false);
      setTimeout(() => setUsernameSuccess(""), 3000);
      
      window.location.reload();
    } catch (err) {
      setUsernameError(err.message);
    } finally {
      setIsChangingUsername(false);
    }
  };



  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkTheme ? "bg-black" : "bg-white"}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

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
              <Link href="/debugger" className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-all font-medium">
                Debugger
              </Link>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <Link href="/profile" className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/20 text-orange-400 font-semibold border border-orange-500/30">
                <User className="w-4 h-4" />
                <span className="text-sm">{user?.username || "Profile"}</span>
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
      <div className={`min-h-screen pt-28 pb-12 px-2 sm:px-4 lg:px-6 py-8 sm:py-12 bg-black text-white`}>
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link href="/" className="flex items-center gap-2 text-orange-500 hover:text-orange-600 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          {/* Profile Card */}
          <div className={`rounded-xl border shadow-lg section-border ${darkTheme ? "border-white/10 bg-white/5" : "border-gray-200 bg-white"}`}>
            {/* Profile Header */}
            <div className="px-6 py-8 border-b" style={{ borderColor: darkTheme ? "#374151" : "#e5e7eb" }}>
              <div className="flex items-center gap-6">
                {/* Profile Picture */}
                <div className="relative">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center overflow-hidden ${darkTheme ? "bg-white/10" : "bg-gray-100"} border-2 ${darkTheme ? "border-white/10" : "border-gray-200"}`}>
                    {profilePicture ? (
                      <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-12 h-12 text-gray-500" />
                    )}
                  </div>
                  <label htmlFor="profilePicInput" className="absolute bottom-0 right-0 p-2 bg-orange-500 rounded-full cursor-pointer hover:bg-orange-600 transition-colors shadow-lg">
                    <Upload className="w-4 h-4 text-white" />
                  </label>
                  <input
                    id="profilePicInput"
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    className="hidden"
                  />
                </div>

                {/* User Info */}
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">{user?.first_name || user?.username || "User"}</h1>
                  <div className="flex items-center gap-2 text-gray-400 mb-2">
                    <Mail className="w-4 h-4" />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <User className="w-4 h-4" />
                    <span>@{user?.username}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-6 space-y-6">
              {/* Account Information */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-400" />
                  Account Information
                </h2>
                <div className={`space-y-3 p-4 rounded-lg border section-border ${darkTheme ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-200"}`}>
                  <div>
                    <label className="text-sm text-gray-500 block mb-1">Full Name</label>
                    <p className="text-lg">{user?.first_name || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 block mb-1">Email</label>
                    <p className="text-lg">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 block mb-1">Username</label>
                    <div className="flex items-center justify-between">
                      <p className="text-lg">@{user?.username}</p>
                      <button
                        onClick={() => {
                          setShowUsernameForm(true);
                          setNewUsername(user?.username || "");
                        }}
                        className="text-sm px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg border border-blue-500/30 transition-all"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Username Change Section */}
              {showUsernameForm && (
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-400" />
                    Change Username
                  </h2>
                  <form onSubmit={handleUsernameChange} className={`space-y-4 p-4 rounded-lg border section-border ${darkTheme ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-200"}`}>
                    <div>
                      <label className="text-sm text-gray-500 block mb-1">New Username</label>
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="Enter new username"
                        className={`w-full px-4 py-2 rounded-lg border outline-none transition-all ${
                          darkTheme
                            ? "bg-black border-white/10 text-white focus:border-blue-500"
                            : "bg-white border-gray-300 text-gray-900 focus:border-blue-500"
                        }`}
                      />
                      <p className="text-xs text-gray-400 mt-1">3-30 characters. Letters, numbers, underscores and hyphens only.</p>
                    </div>

                    {usernameError && (
                      <div className="p-3 bg-red-500/20 border border-red-500 text-red-200 rounded-lg text-sm">
                        {usernameError}
                      </div>
                    )}

                    {usernameSuccess && (
                      <div className="p-3 bg-green-500/20 border border-green-500 text-green-200 rounded-lg text-sm">
                        {usernameSuccess}
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={isChangingUsername}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-semibold transition-all"
                      >
                        {isChangingUsername ? "Updating..." : "Update Username"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUsernameForm(false);
                          setNewUsername("");
                          setUsernameError("");
                        }}
                        className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all ${
                          darkTheme
                            ? "bg-white/10 hover:bg-white/20 text-white"
                            : "bg-gray-200 hover:bg-gray-300 text-gray-900"
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}


            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
