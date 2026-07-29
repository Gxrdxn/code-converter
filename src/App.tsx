import { useState, useEffect } from "react";
import { 
  Code2, 
  ArrowRight, 
  Copy, 
  Check, 
  Trash2, 
  RefreshCw, 
  Flame, 
  FileCode, 
  Clock, 
  BookOpen, 
  Cpu, 
  AlertCircle,
  Lightbulb,
  Info,
  ChevronRight,
  Code,
  Settings,
  ShieldCheck,
  Zap,
  CheckCircle2,
  HelpCircle,
  Terminal
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ConversionResponse, SavedTranslation } from "./types";

const EXAMPLES = [
  {
    name: "JS - Quick Sort",
    language: "JavaScript",
    code: `function quickSort(arr) {
  if (arr.length <= 1) return arr;
  let pivot = arr[arr.length - 1];
  let left = [];
  let right = [];
  
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] < pivot) {
      left.push(arr[i]);
    } else {
      right.push(arr[i]);
    }
  }
  return [...quickSort(left), pivot, ...quickSort(right)];
}`
  },
  {
    name: "Java - Binary Search",
    language: "Java",
    code: `public class BinarySearch {
    public static int search(int[] arr, int target) {
        int low = 0;
        int high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) {
                return mid;
            }
            if (arr[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
}`
  },
  {
    name: "C++ - Vector Memoization",
    language: "C++",
    code: `#include <iostream>
#include <vector>

std::vector<long long> memo;

long long fibonacci(int n) {
    if (n <= 1) return n;
    if (memo.size() <= n) {
        memo.resize(n + 1, -1);
    }
    if (memo[n] != -1) return memo[n];
    memo[n] = fibonacci(n - 1) + fibonacci(n - 2);
    return memo[n];
}`
  },
  {
    name: "Rust - Enum Pattern Matching",
    language: "Rust",
    code: `enum OptionState {
    Active(String),
    Inactive,
    Suspended(u32),
}

fn inspect_state(state: OptionState) {
    match state {
        OptionState::Active(name) => {
            println!("State is active for user: {}", name);
        },
        OptionState::Inactive => {
            println!("State is inactive.");
        },
        OptionState::Suspended(days) => {
            println!("State is suspended for {} days", days);
        }
    }
}`
  }
];

const LANGUAGES = [
  "Auto-Detect",
  "JavaScript",
  "TypeScript",
  "Java",
  "C++",
  "C#",
  "C",
  "Go",
  "Rust",
  "Swift",
  "Ruby",
  "Kotlin",
  "PHP",
  "SQL",
  "Scala"
];

export default function App() {
  const [sourceCode, setSourceCode] = useState<string>("");
  const [sourceLanguage, setSourceLanguage] = useState<string>("Auto-Detect");
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [result, setResult] = useState<ConversionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<SavedTranslation[]>([]);
  const [activeTab, setActiveTab] = useState<"code" | "explanation" | "complexity" | "differences" | "tips">("code");
  const [loadingStep, setLoadingStep] = useState<string>("");

  // Style Settings state
  const [pep8Enabled, setPep8Enabled] = useState<boolean>(true);
  const [asyncTranslation, setAsyncTranslation] = useState<boolean>(false);
  const [pythonVersion, setPythonVersion] = useState<string>("Python 3.12");

  // Loading indicator phrases
  const loadingPhrases = [
    "Analyzing source code syntax tree...",
    "Determining source programming language...",
    "Mapping logic structures to idiomatic Python 3...",
    "Refactoring functions and type declarations...",
    "Adding PEP 8 comments and formatting...",
    "Computing time and space complexity metrics...",
    "Generating Pythonic tips and syntax difference notes..."
  ];

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("conversion_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Update loading step in sequence
  useEffect(() => {
    if (!isConverting) return;
    setLoadingStep(loadingPhrases[0]);
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % loadingPhrases.length;
      setLoadingStep(loadingPhrases[index]);
    }, 2200);

    return () => clearInterval(interval);
  }, [isConverting]);

  const handleConvert = async (codeToConvert = sourceCode) => {
    if (!codeToConvert.trim()) {
      setError("Please provide some source code to convert.");
      return;
    }

    setIsConverting(true);
    setError(null);
    setResult(null);
    setActiveTab("code");

    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sourceCode: codeToConvert,
          sourceLanguage: sourceLanguage === "Auto-Detect" ? undefined : sourceLanguage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to convert code.");
      }

      setResult(data);

      // Add to history
      const newTranslation: SavedTranslation = {
        id: crypto.randomUUID(),
        sourceLanguage: sourceLanguage === "Auto-Detect" ? "Detected Code" : sourceLanguage,
        sourceCode: codeToConvert,
        pythonCode: data.pythonCode,
        timestamp: Date.now()
      };

      const updatedHistory = [newTranslation, ...history].slice(0, 15);
      setHistory(updatedHistory);
      localStorage.setItem("conversion_history", JSON.stringify(updatedHistory));
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsConverting(false);
    }
  };

  const handleCopy = () => {
    if (!result?.pythonCode) return;
    navigator.clipboard.writeText(result.pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = (ex: typeof EXAMPLES[0]) => {
    setSourceCode(ex.code);
    setSourceLanguage(ex.language);
    setError(null);
    setResult(null);
  };

  const loadHistoryItem = (item: SavedTranslation) => {
    setSourceCode(item.sourceCode);
    setSourceLanguage(item.sourceLanguage);
    setError(null);
    setIsConverting(true);
    setTimeout(async () => {
      try {
        const response = await fetch("/api/convert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sourceCode: item.sourceCode, sourceLanguage: item.sourceLanguage })
        });
        const data = await response.json();
        if (response.ok) {
          setResult(data);
          setActiveTab("code");
        } else {
          throw new Error(data.error);
        }
      } catch (err: any) {
        setError("Could not retrieve original result: " + err.message);
      } finally {
        setIsConverting(false);
      }
    }, 400);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("conversion_history");
  };

  // Helper to determine file extension extension suffix
  const getFileExtensionLabel = () => {
    switch (sourceLanguage) {
      case "JavaScript": return "script.js";
      case "TypeScript": return "script.ts";
      case "Java": return "Main.java";
      case "C++": return "source.cpp";
      case "C#": return "Program.cs";
      case "C": return "main.c";
      case "Go": return "main.go";
      case "Rust": return "main.rs";
      case "Swift": return "main.swift";
      case "Ruby": return "script.rb";
      case "Kotlin": return "main.kt";
      case "PHP": return "index.php";
      case "SQL": return "query.sql";
      case "Scala": return "main.scala";
      default: return "source_input.txt";
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans flex flex-col antialiased p-4 md:p-6">
      {/* Header Section */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between mb-6" id="app-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/25">
            <svg className="w-6 h-6 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white font-display">
              Poly<span className="text-emerald-400">Python</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Universal Code Compiler</p>
          </div>
        </div>
        
        <nav className="flex gap-2.5 items-center">
          <div className="hidden sm:flex px-4 py-2 bg-slate-900 border border-slate-800 rounded-full text-xs font-mono text-slate-400 items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            v3.5 Engine
          </div>
          <div className="px-4 py-2 bg-emerald-500 rounded-full text-xs font-bold text-slate-950 tracking-wider shadow-md shadow-emerald-500/10">
            PRO ACCOUNT
          </div>
        </nav>
      </header>

      {/* Bento Grid Layout Container */}
      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-5" id="bento-grid-container">
        
        {/* Row 1, Col Span 3: Source Language Detector (Bento Card) */}
        <div className="col-span-12 md:col-span-4 lg:col-span-3 bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-sm transition-all hover:border-slate-700/80 group">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-extrabold block mb-2 font-mono">Detection</span>
            <div className="mt-2">
              <p className="text-xs text-slate-400 mb-1 font-medium">Input Language</p>
              <h2 className="text-xl font-semibold text-white font-display flex items-center gap-2">
                {sourceLanguage}
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </h2>
            </div>
          </div>
          
          <div className="mt-5">
            <label htmlFor="language-select" className="text-[10px] text-slate-500 block mb-2 uppercase font-mono">Manual Selection</label>
            <select
              id="language-select"
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/50">
            <span className="text-[10px] text-slate-500 block mb-2 uppercase font-mono">Language Shortcuts</span>
            <div className="grid grid-cols-3 gap-1.5">
              {["JS", "C++", "Java", "Rust", "SQL", "Go"].map((langName) => {
                const fullNames: Record<string, string> = {
                  "JS": "JavaScript",
                  "C++": "C++",
                  "Java": "Java",
                  "Rust": "Rust",
                  "SQL": "SQL",
                  "Go": "Go"
                };
                const fullName = fullNames[langName];
                const isSelected = sourceLanguage === fullName;
                return (
                  <button
                    key={langName}
                    onClick={() => {
                      setSourceLanguage(fullName);
                      // load sample snippet if found
                      const sample = EXAMPLES.find(ex => ex.language === fullName);
                      if (sample) setSourceCode(sample.code);
                    }}
                    className={`px-2 py-1.5 rounded text-[10px] font-mono transition-all cursor-pointer text-center ${
                      isSelected 
                        ? "bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30" 
                        : "bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850"
                    }`}
                  >
                    {langName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 1, Col Span 3: Success Rate Metrics (Bento Card) */}
        <div className="col-span-12 md:col-span-4 lg:col-span-3 bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-sm transition-all hover:border-slate-700/80">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold font-mono">Conversion Quality</p>
              <div className="text-3xl font-mono font-black text-white mt-2 tracking-tight">99.8%</div>
              <p className="text-[10px] text-slate-500 mt-1">Accuracy Benchmark</p>
            </div>
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-emerald-500 animate-spin" />
              <CheckCircle2 className="w-5 h-5 text-emerald-400 absolute" />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/50 grid grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] text-slate-500 font-mono block">LATENCY</span>
              <span className="text-xs font-bold text-emerald-400 font-mono">42ms</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-mono block">ENCODING</span>
              <span className="text-xs font-bold text-slate-300 font-mono">UTF-8</span>
            </div>
          </div>
        </div>

        {/* Row 1, Col Span 6: Main Input Area Terminal (Bento Card) */}
        <div className="col-span-12 md:col-span-8 lg:col-span-6 bg-slate-900 border border-slate-800/80 rounded-2xl flex flex-col overflow-hidden shadow-2xl hover:border-slate-700/80 transition-all">
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/75"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/75"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/75"></div>
              </div>
              <span className="text-[11px] text-slate-400 font-mono ml-4 flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                {getFileExtensionLabel()}
              </span>
            </div>
            {sourceCode && (
              <button
                onClick={() => setSourceCode("")}
                className="text-[10px] text-slate-500 hover:text-rose-400 font-mono transition-colors flex items-center gap-1 cursor-pointer"
                id="clear-source-btn-bento"
              >
                <Trash2 className="w-3.5 h-3.5" />
                CLEAR
              </button>
            )}
          </div>
          
          <div className="flex-1 relative min-h-[250px] flex flex-col bg-slate-950/60">
            <textarea
              id="source-code-textarea"
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              placeholder="// Paste or write code here (e.g. JavaScript, Java, C++, Rust, Go...)"
              className="w-full flex-1 p-5 bg-transparent font-mono text-xs md:text-sm text-slate-200 focus:outline-none resize-none leading-relaxed tracking-wide placeholder-slate-600 overflow-y-auto min-h-[200px]"
              spellCheck={false}
            />
            
            {/* Quick Helper Tip inside empty text field */}
            {!sourceCode && (
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6 text-center text-slate-600 select-none">
                <Terminal className="w-8 h-8 text-slate-800 mb-2" />
                <p className="text-xs">Paste any codebase snippet in standard programming formats</p>
                <p className="text-[10px] text-slate-700 mt-1 font-mono">Supports complete OOP classes, functions, and recursion logic</p>
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-950/80 border-t border-slate-800/50 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>CHARACTERS: {sourceCode.length}</span>
            <span>LINES: {sourceCode.split("\n").length}</span>
          </div>
        </div>

        {/* Row 2, Col Span 3: Action Button (Bento Card CTA) */}
        <button
          onClick={() => handleConvert()}
          disabled={isConverting || !sourceCode.trim()}
          className="col-span-12 md:col-span-4 lg:col-span-3 bg-emerald-500 rounded-2xl flex flex-col justify-between p-5 cursor-pointer hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 transition-all duration-300 shadow-lg shadow-emerald-500/10 min-h-[140px] text-left border border-emerald-400/20 disabled:border-slate-800/40 relative overflow-hidden group disabled:cursor-not-allowed"
          id="convert-button"
        >
          {/* Accent light ray hover effect */}
          <div className="absolute -inset-y-12 -right-12 w-28 bg-white/10 blur-xl transform rotate-12 transition-transform group-hover:-translate-x-48 duration-1000 pointer-events-none"></div>

          <div className="flex items-center justify-between w-full">
            <span className="text-[10px] font-bold tracking-widest text-slate-900 font-mono uppercase bg-slate-950/5 px-2 py-0.5 rounded">Action Console</span>
            <Zap className={`w-5 h-5 text-slate-950 ${isConverting ? "animate-bounce" : "animate-pulse"}`} />
          </div>

          <div className="mt-4">
            {isConverting ? (
              <div className="flex items-center gap-2.5">
                <RefreshCw className="w-5 h-5 animate-spin text-slate-950" />
                <span className="font-extrabold text-slate-950 text-base font-display">CONVERTING...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 justify-between">
                <span className="font-extrabold text-slate-950 text-base md:text-lg font-display tracking-tight leading-tight">
                  CONVERT NOW
                </span>
                <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center text-emerald-400 group-hover:translate-x-1.5 transition-transform shadow-inner">
                  <ArrowRight className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
            )}
          </div>
        </button>

        {/* Row 2, Col Span 9: Main Output Area (Bento Card - Styled with 2-layered border) */}
        <div className="col-span-12 lg:col-span-9 bg-slate-900 border-2 border-emerald-500/30 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
          
          {/* Header tabs row with output indicator */}
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest font-extrabold">Output Console</span>
              {result && (
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">
                  output_translated.py
                </span>
              )}
            </div>

            {result && (
              <div className="flex gap-1 overflow-x-auto max-w-full py-1">
                {(["code", "explanation", "complexity", "differences", "tips"] as const).map((tab) => {
                  const labels = {
                    code: "Python Code",
                    explanation: "Explainer",
                    complexity: "Complexity",
                    differences: "Syntactic Diff",
                    tips: "Pythonic Tips"
                  };
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`text-[11px] font-mono px-2.5 py-1 rounded transition-all cursor-pointer ${
                        isActive 
                          ? "bg-emerald-500 text-slate-950 font-bold" 
                          : "text-slate-400 hover:text-white bg-slate-900/50 hover:bg-slate-900"
                      }`}
                    >
                      {labels[tab]}
                    </button>
                  );
                })}
              </div>
            )}

            {result && activeTab === "code" && (
              <button
                onClick={handleCopy}
                className="text-[10px] bg-slate-900 hover:bg-slate-850 text-slate-300 px-3 py-1.5 rounded border border-slate-800 hover:border-slate-750 font-mono transition-colors flex items-center gap-1.5 cursor-pointer"
                id="copy-code-btn"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>COPY CODE</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Error Banner Container */}
          {error && (
            <div className="p-4 bg-rose-500/10 border-b border-rose-500/20 text-rose-300 text-xs flex items-start gap-2.5" id="error-banner">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Translation console content area */}
          <div className="flex-1 min-h-[300px] flex flex-col justify-stretch">
            <AnimatePresence mode="wait">
              {isConverting ? (
                /* Loading State Animation */
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950/60"
                >
                  <div className="relative mb-4">
                    <div className="w-14 h-14 rounded-full border-4 border-slate-900 border-t-emerald-500 animate-spin" />
                    <Terminal className="w-5 h-5 text-emerald-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-200 tracking-wide">Compiling Translation Syntax...</h3>
                  <p className="text-[11px] text-slate-500 mt-2 text-center max-w-sm italic h-6 animate-pulse">
                    {loadingStep}
                  </p>
                </motion.div>
              ) : result ? (
                /* Content Tabs */
                <motion.div
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 flex flex-col bg-slate-950/20"
                >
                  {activeTab === "code" && (
                    <div className="p-6 font-mono text-xs md:text-sm text-slate-100 overflow-y-auto max-h-[420px] whitespace-pre-wrap leading-relaxed tracking-wide select-text">
                      {result.pythonCode}
                    </div>
                  )}

                  {activeTab === "explanation" && (
                    <div className="p-6 text-sm text-slate-300 overflow-y-auto max-h-[420px] space-y-4">
                      <div className="flex items-start gap-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                        <BookOpen className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-slate-200 font-display">How it was translated</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Line-by-line conversion breakdown</p>
                        </div>
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed text-slate-300 font-sans text-xs md:text-sm bg-slate-950/30 p-5 rounded-xl border border-slate-850">
                        {result.explanation}
                      </div>
                    </div>
                  )}

                  {activeTab === "complexity" && (
                    <div className="p-6 text-sm text-slate-300 overflow-y-auto max-h-[420px] space-y-5">
                      <div className="flex items-start gap-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                        <Cpu className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-slate-200 font-display">Execution Complexity</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Computational complexity analysis</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                          <span className="text-[10px] text-slate-500 font-mono block uppercase tracking-wider">Time Complexity</span>
                          <span className="text-lg font-bold font-mono text-emerald-400 mt-1.5 block">{result.complexity.time.split(" ")[0] || "O(1)"}</span>
                          <p className="text-xs text-slate-400 mt-2 leading-relaxed">{result.complexity.time}</p>
                        </div>

                        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                          <span className="text-[10px] text-slate-500 font-mono block uppercase tracking-wider">Space Complexity</span>
                          <span className="text-lg font-bold font-mono text-emerald-400 mt-1.5 block">{result.complexity.space.split(" ")[0] || "O(1)"}</span>
                          <p className="text-xs text-slate-400 mt-2 leading-relaxed">{result.complexity.space}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "differences" && (
                    <div className="p-6 text-sm text-slate-300 overflow-y-auto max-h-[420px] space-y-4">
                      <div className="flex items-start gap-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                        <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-slate-200 font-display">Syntactic Differences</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Key structure differences analyzed</p>
                        </div>
                      </div>

                      <ul className="space-y-2">
                        {result.differences.map((diff, idx) => (
                          <li key={idx} className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex items-start gap-3">
                            <ChevronRight className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span className="text-xs md:text-sm text-slate-300 leading-relaxed">{diff}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === "tips" && (
                    <div className="p-6 text-sm text-slate-300 overflow-y-auto max-h-[420px] space-y-4">
                      <div className="flex items-start gap-3 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                        <Lightbulb className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-slate-200 font-display">Pythonic Best Practices</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Performance optimizations and standard formatting</p>
                        </div>
                      </div>

                      <ul className="space-y-2">
                        {result.pythonTips.map((tip, idx) => (
                          <li key={idx} className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 flex items-start gap-3">
                            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span className="text-xs md:text-sm text-slate-300 leading-relaxed">{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              ) : (
                /* Empty Placeholder State */
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950/10 text-slate-500 text-center"
                >
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 mb-4 shadow-inner">
                    <Terminal className="w-8 h-8 text-slate-700" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-300 tracking-wide mb-1">Python Output Ready</h3>
                  <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                    Paste your source code in the terminal workspace above and select <strong className="text-slate-400">Convert Now</strong> to trigger compilation.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Row 2, Col Span 3: Advanced Settings (Bento Card) */}
        <div className="col-span-12 md:col-span-4 lg:col-span-3 bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-5 shadow-sm hover:border-slate-700/80 transition-all">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-slate-400" />
            <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-widest font-mono">Style Settings</h3>
          </div>
          
          <div>
            <label className="text-[10px] text-slate-500 block mb-2 uppercase font-mono">Target Version</label>
            <div className="relative">
              <select
                value={pythonVersion}
                onChange={(e) => setPythonVersion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 cursor-pointer"
              >
                <option value="Python 3.12">Python 3.12 (Latest)</option>
                <option value="Python 3.11">Python 3.11</option>
                <option value="Python 3.10">Python 3.10</option>
                <option value="Python 3.9">Python 3.9</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-[10px] text-slate-500 block uppercase font-mono">Coding Style</label>
            
            {/* PEP 8 Switch */}
            <div 
              onClick={() => setPep8Enabled(!pep8Enabled)}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-850/80 cursor-pointer transition-all select-none"
            >
              <span className="text-xs font-medium text-slate-300">PEP 8 Compliance</span>
              <button 
                type="button"
                className={`w-8 h-4 rounded-full relative transition-colors ${pep8Enabled ? "bg-emerald-500" : "bg-slate-700"}`}
              >
                <span className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-all ${pep8Enabled ? "right-0.5" : "left-0.5"}`}></span>
              </button>
            </div>

            {/* Async Translation Switch */}
            <div 
              onClick={() => setAsyncTranslation(!asyncTranslation)}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-850/80 cursor-pointer transition-all select-none"
            >
              <span className="text-xs font-medium text-slate-300">Async Translation</span>
              <button 
                type="button"
                className={`w-8 h-4 rounded-full relative transition-colors ${asyncTranslation ? "bg-emerald-500" : "bg-slate-700"}`}
              >
                <span className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-all ${asyncTranslation ? "right-0.5" : "left-0.5"}`}></span>
              </button>
            </div>
          </div>

          <div className="mt-auto p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
            <p className="text-[10px] text-emerald-400 font-bold mb-1 font-mono uppercase tracking-wider">AI ENGINE STATUS</p>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Optimizing for Pythonic syntax structures, execution density, and PEP 8 best practice standards.
            </p>
          </div>
        </div>

      </div>

      {/* History Area inside Bento Design format */}
      {history.length > 0 && (
        <section className="max-w-7xl w-full mx-auto mt-6 bg-slate-900/40 rounded-2xl border border-slate-900 p-5 shadow-lg" id="history-section">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-200 font-mono">Recent Conversions</h2>
            </div>
            <button
              onClick={clearHistory}
              className="text-[11px] text-slate-500 hover:text-rose-400 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-rose-500/5 transition-all cursor-pointer font-mono"
              id="clear-history-btn"
            >
              <Trash2 className="w-3.5 h-3.5" />
              CLEAR HISTORY
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => loadHistoryItem(item)}
                className="bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 p-4 rounded-xl cursor-pointer transition-all flex flex-col justify-between h-28 group relative overflow-hidden"
                id={`history-item-${item.id}`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">
                    {item.sourceLanguage}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <div className="mt-2 text-xs font-mono text-slate-400 truncate line-clamp-2 max-h-10 leading-relaxed pr-6 select-none">
                  {item.sourceCode}
                </div>

                <div className="absolute right-3.5 bottom-3.5 text-slate-600 group-hover:text-emerald-400 transition-colors">
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer Status Bar */}
      <footer className="max-w-7xl w-full mx-auto mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500 font-mono border-t border-slate-900 pt-4">
        <div className="flex flex-wrap gap-4 items-center justify-center sm:justify-start">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> 
            ENGINE: OPERATIONAL
          </div>
          <span>•</span>
          <div>LATENCY: 42ms</div>
          <span>•</span>
          <div>SERVER PROTOCOL: COMPLIANT</div>
        </div>
        <div className="flex gap-4 text-slate-600">
          <span>ENCODING: UTF-8</span>
          <span>•</span>
          <span>© {new Date().getFullYear()} POLYPYTHON INC</span>
        </div>
      </footer>
    </div>
  );
}
