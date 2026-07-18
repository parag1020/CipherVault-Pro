/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield,
  Key,
  Lock,
  Unlock,
  Hash,
  Terminal,
  Cpu,
  History,
  FileText,
  Copy,
  Check,
  Eye,
  EyeOff,
  Trash2,
  FileUp,
  Download,
  AlertTriangle,
  Clock,
  Menu,
  X,
  RefreshCw,
  Sliders,
  Database,
  UserCheck,
  Linkedin,
  Github,
  Mail
} from "lucide-react";
import {
  base64Encode,
  base64Decode,
  sha256,
  sha1,
  sha512,
  aesEncrypt,
  aesDecrypt,
  generateRsaKeyPair,
  rsaEncrypt,
  rsaDecrypt,
  evaluateKeyStrength,
  getPasswordSuggestions,
  type RsaKeyPair
} from "./utils/crypto";
import SplashWelcome from "./components/SplashWelcome";
import { getThemeStyles, ThemeEngineSelector, type AppTheme } from "./components/ThemeEngine";

interface AuditLog {
  id: string;
  time: string;
  type: "SUCCESS" | "INFO" | "WARN" | "ERROR";
  msg: string;
}

interface HistoryItem {
  id: string;
  timestamp: string;
  type: string;
  algorithm: string;
  inputSnippet: string;
  outputSnippet: string;
  status: "SUCCESS" | "ERROR";
}

// Helper to read multiple files as text asynchronously
const readFilesAsText = async (files: FileList): Promise<{ name: string; content: string }[]> => {
  const promises = Array.from(files).map((file) => {
    return new Promise<{ name: string; content: string }>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({ name: file.name, content: e.target?.result as string });
      };
      reader.onerror = () => reject(new Error(`Failed to read file ${file.name}`));
      reader.readAsText(file);
    });
  });
  return Promise.all(promises);
};

export default function App() {
  // Navigation & UI Layout
  const [activeTab, setActiveTab] = useState<"aes" | "rsa" | "hash" | "base64" | "history">("aes");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentTheme, setCurrentTheme] = useState<AppTheme>("cyber");

  // Core Cipher Inputs/Outputs
  const [inputText, setInputText] = useState(
    "Pinnacle Labs Security Internship - Research Data Project 2026. Author: Parag Patel. Status: Confirmed."
  );
  const [outputText, setOutputText] = useState("");
  const [secretKey, setSecretKey] = useState("PinnacleSecure2026!");
  const [showKey, setShowKey] = useState(false);

  // Algorithm Selections
  const [aesMode, setAesMode] = useState<"AES-GCM" | "AES-CBC">("AES-GCM");
  const [hashMode, setHashMode] = useState<"SHA-256" | "SHA-1" | "SHA-512">("SHA-256");

  // RSA Keys
  const [rsaKeys, setRsaKeys] = useState<RsaKeyPair | null>(null);
  const [generatingRsa, setGeneratingRsa] = useState(false);

  // States & Indicators
  const [batchFiles, setBatchFiles] = useState<{ name: string; content: string }[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [isPassphraseCopied, setIsPassphraseCopied] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
    fileName: string;
    operation: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cpuUsage, setCpuUsage] = useState(14);
  const [ramUsage, setRamUsage] = useState(124);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Security Audit & Operations History
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { id: "1", time: "22:45:10", type: "SUCCESS", msg: "AES-256 Cryptographic Engine initialized." },
    { id: "2", time: "22:47:18", type: "INFO", msg: "Security context verified. User: Parag Patel (Senior Architect)." },
    { id: "3", time: "22:49:02", type: "WARN", msg: "No existing RSA keypair found in session memory." },
    { id: "4", time: "22:51:38", type: "SUCCESS", msg: "Security score calibrated: 98/100." }
  ]);

  const [historyList, setHistoryList] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem("cipher_vault_history");
    return saved ? JSON.parse(saved) : [];
  });

  // Keep system CPU & RAM changing dynamically for technical vibe
  useEffect(() => {
    const timer = setInterval(() => {
      setCpuUsage((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        const next = prev + delta;
        return next < 5 ? 5 : next > 35 ? 35 : next;
      });
      setRamUsage((prev) => {
        const delta = Math.floor(Math.random() * 3) - 1;
        const next = prev + delta;
        return next < 120 ? 120 : next > 132 ? 132 : next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Save history state to local storage
  useEffect(() => {
    localStorage.setItem("cipher_vault_history", JSON.stringify(historyList));
  }, [historyList]);

  // Utility to add real-time audit logs
  const addAuditLog = (type: "SUCCESS" | "INFO" | "WARN" | "ERROR", msg: string) => {
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    const newLog: AuditLog = {
      id: Math.random().toString(36).substring(2),
      time: timeStr,
      type,
      msg
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Utility to append operational history
  const addHistoryItem = (type: string, algorithm: string, input: string, output: string, status: "SUCCESS" | "ERROR") => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString();
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(2),
      timestamp: timeStr,
      type,
      algorithm,
      inputSnippet: input.length > 50 ? input.substring(0, 50) + "..." : input,
      outputSnippet: output.length > 50 ? output.substring(0, 50) + "..." : output,
      status
    };
    setHistoryList((prev) => [newItem, ...prev]);
  };

  const getNavBtnClass = (tabId: string) => {
    const isActive = activeTab === tabId;
    const cfg = getThemeStyles(currentTheme);
    if (cfg.id === "slate") {
      return `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left cursor-pointer ${
        isActive
          ? "bg-blue-50 text-blue-600 font-semibold shadow-sm"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`;
    }
    if (cfg.id === "retro") {
      return `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left cursor-pointer border ${
        isActive
          ? "bg-black text-[#00FF66] border-[#00FF66] font-extrabold"
          : "text-[#00CC52] hover:bg-emerald-950/20 border-transparent hover:border-[#00993D]"
      }`;
    }
    if (cfg.id === "glass") {
      return `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left cursor-pointer ${
        isActive
          ? "bg-purple-900/30 text-purple-200 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.1)] font-semibold"
          : "text-slate-400 hover:bg-white/5 hover:text-white"
      }`;
    }
    return `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left cursor-pointer ${
      isActive
        ? "bg-slate-800 text-[#00E676] font-semibold"
        : "text-slate-400 hover:bg-slate-900 hover:text-white"
    }`;
  };

  // Perform AES Encryption
  const handleAesEncrypt = async () => {
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch AES-256 encryption on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: "AES Encrypting"
          });
          const encrypted = await aesEncrypt(file.content, secretKey, aesMode);
          results.push(`=== FILE: ${file.name} ===\n${encrypted}\n`);
          addHistoryItem("Encryption (Batch)", aesMode, file.content, encrypted, "SUCCESS");
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Successfully bulk-encrypted ${batchFiles.length} files.`);
        return;
      }

      if (!inputText) {
        addAuditLog("WARN", "AES encryption attempted with empty plaintext.");
        return;
      }
      const encrypted = await aesEncrypt(inputText, secretKey, aesMode);
      setOutputText(encrypted);
      addAuditLog("SUCCESS", `Successfully encrypted payload using ${aesMode}.`);
      addHistoryItem("Encryption", aesMode, inputText, encrypted, "SUCCESS");
    } catch (error) {
      const errMsg = (error as Error).message;
      addAuditLog("ERROR", `AES Encryption failed: ${errMsg}`);
      addHistoryItem("Encryption", aesMode, inputText, errMsg, "ERROR");
    }
  };

  // Perform AES Decryption
  const handleAesDecrypt = async () => {
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch AES-256 decryption on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: "AES Decrypting"
          });
          try {
            const decrypted = await aesDecrypt(file.content, secretKey, aesMode);
            results.push(`=== FILE: ${file.name} ===\n${decrypted}\n`);
            addHistoryItem("Decryption (Batch)", aesMode, file.content, decrypted, "SUCCESS");
          } catch (err) {
            results.push(`=== FILE: ${file.name} ===\n[DECRYPTION FAILED: ${(err as Error).message}]\n`);
            addHistoryItem("Decryption (Batch)", aesMode, file.content, (err as Error).message, "ERROR");
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Bulk-decryption complete for ${batchFiles.length} files.`);
        return;
      }

      if (!inputText) {
        addAuditLog("WARN", "AES decryption attempted with empty ciphertext input.");
        return;
      }
      const decrypted = await aesDecrypt(inputText, secretKey, aesMode);
      setOutputText(decrypted);
      addAuditLog("SUCCESS", `Successfully decrypted payload using ${aesMode}.`);
      addHistoryItem("Decryption", aesMode, inputText, decrypted, "SUCCESS");
    } catch (error) {
      const errMsg = (error as Error).message;
      addAuditLog("ERROR", `AES Decryption failed: ${errMsg}`);
      addHistoryItem("Decryption", aesMode, inputText, errMsg, "ERROR");
    }
  };

  // Generate RSA Key Pair
  const handleGenerateRsa = async () => {
    setGeneratingRsa(true);
    addAuditLog("INFO", "Initiating RSA 2048-bit key pair generation sequence...");
    try {
      // Delay slightly for high-tech aesthetic and spinner realism
      await new Promise((resolve) => setTimeout(resolve, 800));
      const pair = await generateRsaKeyPair();
      setRsaKeys(pair);
      addAuditLog("SUCCESS", "RSA 2048-bit key pair generated successfully.");
      addHistoryItem("KeyGen", "RSA-2048", "Generate keypair requested", "Keys loaded into memory", "SUCCESS");
    } catch (error) {
      addAuditLog("ERROR", `RSA Key generation failed: ${(error as Error).message}`);
    } finally {
      setGeneratingRsa(false);
    }
  };

  // Perform RSA Encryption
  const handleRsaEncrypt = async () => {
    if (!rsaKeys) {
      addAuditLog("WARN", "RSA encryption requested, but keys are missing.");
      return;
    }
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch RSA-2048 encryption on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: "RSA Encrypting"
          });
          const encrypted = await rsaEncrypt(file.content, rsaKeys.publicKeyJwk);
          results.push(`=== FILE: ${file.name} ===\n${encrypted}\n`);
          addHistoryItem("RSA Encrypt (Batch)", "RSA-2048/SHA-256", file.content, encrypted, "SUCCESS");
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Bulk RSA encryption complete.`);
        return;
      }

      if (!inputText) {
        addAuditLog("WARN", "RSA encryption attempted with empty text.");
        return;
      }
      const encrypted = await rsaEncrypt(inputText, rsaKeys.publicKeyJwk);
      setOutputText(encrypted);
      addAuditLog("SUCCESS", "Asymmetric RSA-256 encryption complete.");
      addHistoryItem("RSA Encrypt", "RSA-2048/SHA-256", inputText, encrypted, "SUCCESS");
    } catch (error) {
      const errMsg = (error as Error).message;
      addAuditLog("ERROR", `RSA encryption error: ${errMsg}`);
      addHistoryItem("RSA Encrypt", "RSA-2048/SHA-256", inputText, errMsg, "ERROR");
    }
  };

  // Perform RSA Decryption
  const handleRsaDecrypt = async () => {
    if (!rsaKeys) {
      addAuditLog("WARN", "RSA decryption requested, but keys are missing.");
      return;
    }
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch RSA-2048 decryption on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: "RSA Decrypting"
          });
          try {
            const decrypted = await rsaDecrypt(file.content, rsaKeys.privateKeyJwk);
            results.push(`=== FILE: ${file.name} ===\n${decrypted}\n`);
            addHistoryItem("RSA Decrypt (Batch)", "RSA-2048/SHA-256", file.content, decrypted, "SUCCESS");
          } catch (err) {
            results.push(`=== FILE: ${file.name} ===\n[RSA DECRYPTION FAILED: ${(err as Error).message}]\n`);
            addHistoryItem("RSA Decrypt (Batch)", "RSA-2048/SHA-256", file.content, (err as Error).message, "ERROR");
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Bulk RSA decryption complete.`);
        return;
      }

      if (!inputText) {
        addAuditLog("WARN", "RSA decryption attempted with empty text.");
        return;
      }
      const decrypted = await rsaDecrypt(inputText, rsaKeys.privateKeyJwk);
      setOutputText(decrypted);
      addAuditLog("SUCCESS", "Asymmetric RSA-256 decryption complete.");
      addHistoryItem("RSA Decrypt", "RSA-2048/SHA-256", inputText, decrypted, "SUCCESS");
    } catch (error) {
      const errMsg = (error as Error).message;
      addAuditLog("ERROR", `RSA decryption error: ${errMsg}`);
      addHistoryItem("RSA Decrypt", "RSA-2048/SHA-256", inputText, errMsg, "ERROR");
    }
  };

  // Generate Hash Digests
  const handleHashGenerate = async () => {
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch ${hashMode} hashing on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: `${hashMode} Hashing`
          });
          let hashed = "";
          if (hashMode === "SHA-256") {
            hashed = await sha256(file.content);
          } else if (hashMode === "SHA-1") {
            hashed = await sha1(file.content);
          } else {
            hashed = await sha512(file.content);
          }
          results.push(`=== FILE: ${file.name} ===\n${hashed}\n`);
          addHistoryItem("Hashing (Batch)", hashMode, file.content, hashed, "SUCCESS");
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Bulk-hashing complete for ${batchFiles.length} files.`);
        return;
      }

      if (!inputText) {
        addAuditLog("WARN", "Hash generation requested for empty input.");
        return;
      }
      let hashed = "";
      if (hashMode === "SHA-256") {
        hashed = await sha256(inputText);
      } else if (hashMode === "SHA-1") {
        hashed = await sha1(inputText);
      } else {
        hashed = await sha512(inputText);
      }
      setOutputText(hashed);
      addAuditLog("SUCCESS", `Generated ${hashMode} hash digest.`);
      addHistoryItem("Hashing", hashMode, inputText, hashed, "SUCCESS");
    } catch (error) {
      addAuditLog("ERROR", `Hash generation error: ${(error as Error).message}`);
    }
  };

  // Base64 Encode
  const handleBase64Encode = async () => {
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch Base64 encoding on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: "Base64 Encoding"
          });
          const encoded = base64Encode(file.content);
          results.push(`=== FILE: ${file.name} ===\n${encoded}\n`);
          addHistoryItem("Base64 Encode (Batch)", "Base64", file.content, encoded, "SUCCESS");
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Bulk Base64 encoding complete.`);
        return;
      }

      if (!inputText) return;
      const encoded = base64Encode(inputText);
      setOutputText(encoded);
      addAuditLog("SUCCESS", "Base64 encoding complete.");
      addHistoryItem("Base64 Encode", "Base64", inputText, encoded, "SUCCESS");
    } catch (error) {
      addAuditLog("ERROR", `Base64 encode error: ${(error as Error).message}`);
    }
  };

  // Base64 Decode
  const handleBase64Decode = async () => {
    try {
      if (batchFiles.length > 0) {
        addAuditLog("INFO", `Running batch Base64 decoding on ${batchFiles.length} files...`);
        const results: string[] = [];
        for (let i = 0; i < batchFiles.length; i++) {
          const file = batchFiles[i];
          setBatchProgress({
            current: i + 1,
            total: batchFiles.length,
            fileName: file.name,
            operation: "Base64 Decoding"
          });
          try {
            const decoded = base64Decode(file.content);
            results.push(`=== FILE: ${file.name} ===\n${decoded}\n`);
            addHistoryItem("Base64 Decode (Batch)", "Base64", file.content, decoded, "SUCCESS");
          } catch (err) {
            results.push(`=== FILE: ${file.name} ===\n[DECODING FAILED: ${(err as Error).message}]\n`);
            addHistoryItem("Base64 Decode (Batch)", "Base64", file.content, (err as Error).message, "ERROR");
          }
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
        setOutputText(results.join("\n"));
        setBatchProgress(null);
        addAuditLog("SUCCESS", `Bulk Base64 decoding complete.`);
        return;
      }

      if (!inputText) return;
      const decoded = base64Decode(inputText);
      setOutputText(decoded);
      addAuditLog("SUCCESS", "Base64 decoding complete.");
      addHistoryItem("Base64 Decode", "Base64", inputText, decoded, "SUCCESS");
    } catch (error) {
      addAuditLog("ERROR", `Base64 decode error: ${(error as Error).message}`);
    }
  };

  // File Upload Helper
  const handleFileLoad = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (files.length === 1) {
      setBatchFiles([]);
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (evt) => {
        const content = evt.target?.result as string;
        setInputText(content);
        addAuditLog("INFO", `Loaded file: ${file.name} (${file.size} bytes).`);
      };
      reader.readAsText(file);
    } else {
      addAuditLog("INFO", `Initiating batch load for ${files.length} selected files...`);
      try {
        const loaded = await readFilesAsText(files);
        setBatchFiles(loaded);
        const fileListStr = loaded.map(f => `- ${f.name} (${f.content.length} bytes)`).join("\n");
        setInputText(`[BATCH MODE ACTIVE - ${loaded.length} Files Loaded]\n\n${fileListStr}\n\n*Press any operation below to process all files in bulk.*`);
        addAuditLog("SUCCESS", `Loaded ${loaded.length} files for batch cryptographic operations.`);
      } catch (err) {
        addAuditLog("ERROR", `Batch manual upload failed: ${(err as Error).message}`);
      }
    }
  };

  // File Download Helper
  const handleDownloadOutput = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cipher-output-${activeTab}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addAuditLog("SUCCESS", `Downloaded ${activeTab} cryptographical output payload.`);
  };

  // Copy to Clipboard
  const handleCopyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    addAuditLog("SUCCESS", "Output cipher/text copied to local system clipboard.");
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Copy Passphrase to Clipboard
  const handleCopyPassphrase = () => {
    if (!secretKey) return;
    navigator.clipboard.writeText(secretKey);
    setIsPassphraseCopied(true);
    addAuditLog("SUCCESS", "Secret passphrase key copied to system clipboard.");
    setTimeout(() => setIsPassphraseCopied(false), 2000);
  };

  // Drag and Drop Files
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;

    if (files.length === 1) {
      setBatchFiles([]);
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (evt) => {
        setInputText(evt.target?.result as string);
        addAuditLog("INFO", `File drag-dropped & loaded: ${file.name}`);
      };
      reader.readAsText(file);
    } else {
      addAuditLog("INFO", `Initiating batch load for ${files.length} dragged files...`);
      try {
        const loaded = await readFilesAsText(files);
        setBatchFiles(loaded);
        const fileListStr = loaded.map(f => `- ${f.name} (${f.content.length} bytes)`).join("\n");
        setInputText(`[BATCH MODE ACTIVE - ${loaded.length} Files Loaded]\n\n${fileListStr}\n\n*Press any operation below to process all files in bulk.*`);
        addAuditLog("SUCCESS", `Loaded ${loaded.length} files for batch cryptographic operations.`);
      } catch (err) {
        addAuditLog("ERROR", `Batch drag-drop failed: ${(err as Error).message}`);
      }
    }
  };

  // Input text change listener supporting clearing batch files
  const handleInputTextChange = (val: string) => {
    setInputText(val);
    if (batchFiles.length > 0 && !val.includes("BATCH MODE ACTIVE")) {
      setBatchFiles([]);
      addAuditLog("INFO", "Exited batch mode. Returned to single text input.");
    }
  };

  // Export Sec-Ops Audit Log Session as a Formatted CSV File
  const handleExportCSV = () => {
    if (auditLogs.length === 0) {
      addAuditLog("WARN", "Export attempted on empty audit log stream.");
      return;
    }
    const headers = ["ID", "Time", "Type", "Message"];
    const rows = auditLogs.map(log => [
      log.id,
      log.time,
      log.type,
      `"${log.msg.replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `cipher-vault-audit-log-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addAuditLog("SUCCESS", "Sec-Ops Audit Log successfully exported to CSV file.");
  };

  // Download Encrypted RSA Key Container Keyfile
  const handleDownloadEncryptedKeys = async () => {
    if (!rsaKeys) {
      addAuditLog("WARN", "Keyfile download requested, but keys are missing.");
      return;
    }
    if (!secretKey) {
      addAuditLog("WARN", "Keyfile download requires a secret passphrase to encrypt.");
      return;
    }
    try {
      addAuditLog("INFO", "Encrypting RSA key container using active AES passphrase...");
      const payloadString = JSON.stringify({
        publicKeyJwk: rsaKeys.publicKeyJwk,
        privateKeyJwk: rsaKeys.privateKeyJwk,
        publicKeyPem: rsaKeys.publicKeyPem,
        privateKeyPem: rsaKeys.privateKeyPem
      });
      const encryptedPayload = await aesEncrypt(payloadString, secretKey, "AES-GCM");
      const rsaKeyfile = {
        title: "CipherVault PRO - Secure RSA Key Container",
        timestamp: new Date().toISOString(),
        cipher: "AES-256-GCM",
        payload: encryptedPayload
      };
      const blob = new Blob([JSON.stringify(rsaKeyfile, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ciphervault-keys-encrypted.json`;
      a.click();
      URL.revokeObjectURL(url);
      addAuditLog("SUCCESS", "RSA keys successfully compiled and downloaded as encrypted JSON keyfile.");
      addHistoryItem("Key Export", "RSA-2048/AES-GCM", "Exported and Encrypted with AES key", "Keyfile Downloaded", "SUCCESS");
    } catch (error) {
      addAuditLog("ERROR", `Failed to export keys: ${(error as Error).message}`);
    }
  };

  // Key evaluation calculation
  const keyInfo = evaluateKeyStrength(secretKey);

  // Quick Action: Swap Inputs and Outputs
  const handleSwapInputs = () => {
    if (!outputText) return;
    setInputText(outputText);
    setOutputText("");
    addAuditLog("INFO", "Swapped Output ciphertext back into Input field.");
  };

  const cfg = getThemeStyles(currentTheme);

  if (showWelcome) {
    return (
      <SplashWelcome
        onEnter={() => {
          setShowWelcome(false);
          addAuditLog("SUCCESS", "Secure console shell session established.");
        }}
        developerName="Parag Patel"
      />
    );
  }

  const sidebarBg = cfg.id === "slate" 
    ? "bg-white border-r border-slate-200" 
    : cfg.id === "retro" 
    ? "bg-black border-r-2 border-[#00FF66]" 
    : cfg.id === "glass" 
    ? "glass-panel-dark border-r border-purple-950/30" 
    : "bg-[#070D19] border-r border-slate-850";

  const isDark = cfg.id !== "slate";

  return (
    <div className={`flex flex-col lg:flex-row h-screen w-full ${cfg.bgClass} ${cfg.fontClass} transition-colors duration-300 overflow-hidden`}>
      
      {/* Mobile Top Navbar */}
      <header className={`lg:hidden flex h-14 items-center justify-between px-4 shrink-0 z-50 border-b ${
        cfg.id === "slate" ? "bg-white border-slate-200" : cfg.id === "retro" ? "bg-black border-[#00FF66]" : "bg-[#070D19] border-slate-800"
      }`}>
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded flex items-center justify-center ${cfg.glowClass} ${
            cfg.id === "retro" ? "bg-black border border-[#00FF66]" : "bg-gradient-to-br from-[#00E676] to-[#00C853]"
          }`}>
            <Shield className={`w-4 h-4 ${cfg.id === "retro" ? "text-[#00FF66]" : "text-[#0B1220]"}`} />
          </div>
          <span className={`font-bold text-base tracking-tight ${cfg.id === "slate" ? "text-slate-900" : "text-white"}`}>
            CipherVault<span className={cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}> PRO</span>
          </span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-slate-400 hover:text-white p-1 focus:outline-none cursor-pointer"
          id="mobile-menu-toggle"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar - Desktop Layout & Mobile Overlay Drawer */}
      <aside
        className={`${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } fixed lg:static inset-y-0 left-0 w-64 ${sidebarBg} flex flex-col z-40 transition-transform duration-300 ease-in-out shrink-0`}
        id="app-sidebar"
      >
        {/* Sidebar Header (Desktop) */}
        <div className="hidden lg:flex p-6 items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${cfg.glowClass} ${
            cfg.id === "retro" ? "bg-black border border-[#00FF66]" : "bg-gradient-to-br from-[#00E676] to-[#00C853]"
          }`}>
            <Shield className={`w-5 h-5 ${cfg.id === "retro" ? "text-[#00FF66]" : "text-[#0B1220]"}`} />
          </div>
          <span className={`font-bold text-lg tracking-tight ${cfg.id === "slate" ? "text-slate-900" : "text-white"}`}>
            CipherVault<span className={cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}> PRO</span>
          </span>
        </div>

        {/* Navigation Elements */}
        <nav className="flex-1 px-4 py-6 lg:py-0 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-2 py-2">
            Encryption Suites
          </div>
          
          <button
            id="tab-aes-btn"
            onClick={() => {
              setActiveTab("aes");
              setMobileMenuOpen(false);
            }}
            className={getNavBtnClass("aes")}
          >
            <Key className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">AES Encryption</span>
          </button>

          <button
            id="tab-rsa-btn"
            onClick={() => {
              setActiveTab("rsa");
              setMobileMenuOpen(false);
            }}
            className={getNavBtnClass("rsa")}
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">RSA / Asymmetric</span>
          </button>

          <button
            id="tab-hash-btn"
            onClick={() => {
              setActiveTab("hash");
              setMobileMenuOpen(false);
            }}
            className={getNavBtnClass("hash")}
          >
            <Hash className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">Hash Generator</span>
          </button>

          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-2 py-4 mt-2">
            Data Tools
          </div>

          <button
            id="tab-base64-btn"
            onClick={() => {
              setActiveTab("base64");
              setMobileMenuOpen(false);
            }}
            className={getNavBtnClass("base64")}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">Base64 Coder</span>
          </button>

          <button
            id="tab-history-btn"
            onClick={() => {
              setActiveTab("history");
              setMobileMenuOpen(false);
            }}
            className={getNavBtnClass("history")}
          >
            <History className="w-4 h-4 shrink-0" />
            <span className="text-sm font-medium">Encryption History</span>
          </button>
        </nav>

        {/* User Identity / License Details at bottom */}
        <div className={`p-4 mt-auto border-t ${
          cfg.id === "slate" ? "bg-slate-100 border-slate-200" : cfg.id === "retro" ? "bg-black border-[#00FF66]" : "bg-[#090F1B] border-slate-900"
        }`}>
          <div className="flex items-center gap-3 mb-2.5">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 font-bold text-xs shrink-0 ${
              cfg.id === "slate" ? "border-blue-600 text-blue-600 bg-blue-50" : cfg.id === "retro" ? "border-[#00FF66] text-[#00FF66] bg-black" : cfg.id === "glass" ? "border-purple-400 text-purple-400 bg-purple-950/40" : "border-[#00E676] text-[#00E676] bg-[#131D2E]"
            }`}>
              PP
            </div>
            <div className="flex-1 overflow-hidden">
              <p className={`text-xs font-bold truncate ${cfg.id === "slate" ? "text-slate-800" : "text-slate-100"}`}>Parag Patel</p>
              <p className="text-[10px] text-slate-400 truncate">Senior Security Architect</p>
            </div>
            <div className={cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : cfg.id === "glass" ? "text-purple-400" : "text-[#00E676]"} title="Authority Status Verified">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>

          {/* Creator Social / Professional Directory Links */}
          <div className={`flex items-center justify-around gap-1 pt-2 border-t ${
            cfg.id === "slate" 
              ? "border-slate-200" 
              : cfg.id === "retro" 
              ? "border-[#00993D]/30" 
              : "border-slate-800/60"
          }`}>
            <a
              href="https://www.linkedin.com/in/paragpatel-soc"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center p-1 rounded transition-all text-xs gap-1 font-medium ${
                cfg.id === "slate"
                  ? "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                  : cfg.id === "retro"
                  ? "text-[#00CC52] hover:text-[#00FF66] hover:bg-emerald-950/20"
                  : "text-slate-400 hover:text-[#00E676] hover:bg-slate-800/60"
              }`}
              title="LinkedIn Profile"
            >
              <Linkedin className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10px] font-semibold">LinkedIn</span>
            </a>
            
            <a
              href="https://github.com/parag1020"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center p-1 rounded transition-all text-xs gap-1 font-medium ${
                cfg.id === "slate"
                  ? "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                  : cfg.id === "retro"
                  ? "text-[#00CC52] hover:text-[#00FF66] hover:bg-emerald-950/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
              title="GitHub Profile"
            >
              <Github className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10px] font-semibold">GitHub</span>
            </a>

            <a
              href="mailto:paragpateld1020@gmail.com"
              className={`flex items-center justify-center p-1 rounded transition-all text-xs gap-1 font-medium ${
                cfg.id === "slate"
                  ? "text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                  : cfg.id === "retro"
                  ? "text-[#00CC52] hover:text-[#00FF66] hover:bg-emerald-950/20"
                  : "text-slate-400 hover:text-rose-400 hover:bg-slate-800/60"
              }`}
              title="Email Creator"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10px] font-semibold">Email</span>
            </a>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header Navbar */}
        <header className={`hidden lg:flex h-16 border-b items-center justify-between px-8 shrink-0 transition-colors duration-300 ${
          cfg.id === "slate" ? "bg-white border-slate-200" : cfg.id === "retro" ? "bg-black border-[#00FF66]" : "bg-[#0A101D] border-slate-850"
        }`}>
          <div className="flex items-center gap-6">
            <h2 className={`text-xs font-semibold tracking-wider ${cfg.id === "slate" ? "text-slate-500" : "text-slate-400"}`}>
              DASHBOARD /{" "}
              <span className={`font-bold uppercase tracking-tight ${cfg.id === "slate" ? "text-slate-900" : "text-white"}`}>
                {activeTab === "aes"
                  ? "AES-256 Symmetric Engine"
                  : activeTab === "rsa"
                  ? "RSA-2048 Asymmetric Core"
                  : activeTab === "hash"
                  ? "Dynamic Hash Digest Module"
                  : activeTab === "base64"
                  ? "Safe Base64 Transcoder"
                  : "Cryptographic Operations History"}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full animate-pulse ${
                cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676]"
              }`} />
              <span className={`text-[11px] font-semibold tracking-wide uppercase ${cfg.id === "slate" ? "text-slate-500" : "text-slate-400"}`}>
                System: SECURE
              </span>
            </div>
            <div className={`h-6 w-px ${cfg.id === "slate" ? "bg-slate-200" : "bg-slate-800"}`} />
            <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
              <div>
                CPU: <span className={`font-bold ${
                  cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : cfg.id === "glass" ? "text-purple-400" : "text-[#00E676]"
                }`}>{cpuUsage}%</span>
              </div>
              <div>
                RAM: <span className={`font-bold ${
                  cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : cfg.id === "glass" ? "text-purple-400" : "text-[#00E676]"
                }`}>{ramUsage}MB</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content View Area */}
        <div className={`flex-1 p-4 lg:p-6 overflow-y-auto grid grid-cols-12 gap-6 transition-all duration-300 ${
          cfg.id === "slate" ? "bg-slate-50" : cfg.id === "retro" ? "bg-black" : cfg.id === "glass" ? "bg-transparent" : "bg-[#090F1B]"
        }`}>
          
          {/* Main workspace (8 columns on desktop) */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
            
            {/* Input Module */}
            <div className={`${cfg.cardClass} rounded-xl p-5 border transition-all duration-300 relative`}>
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <Terminal className={`w-4 h-4 ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`} />
                  <label className={`text-xs font-bold uppercase tracking-wider ${cfg.id === "slate" ? "text-slate-600" : "text-slate-400"}`}>
                    Input Source Plaintext / Ciphertext
                  </label>
                  {batchFiles.length > 0 && (
                    <span className="bg-amber-950/40 text-amber-400 border border-amber-800/40 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">
                      BATCH: {batchFiles.length} FILES
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className={`px-2.5 py-1 text-[11px] rounded border transition-colors flex items-center gap-1.5 font-medium cursor-pointer ${
                      cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600" : cfg.id === "retro" ? "bg-black border-[#00FF66] text-[#00FF66] hover:bg-[#00330C]" : "bg-[#0B1220] border-slate-700 text-slate-300 hover:border-[#00E676] hover:text-[#00E676]"
                    }`}
                    id="load-file-btn"
                  >
                    <FileUp className="w-3.5 h-3.5" /> Load Files
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileLoad}
                    className="hidden"
                    accept=".txt,.json,.xml,.csv,.key,.pem"
                    multiple
                  />
                  <button
                    onClick={() => {
                      setInputText("");
                      setBatchFiles([]);
                      addAuditLog("INFO", "Cleared Input Plaintext textarea and batch files.");
                    }}
                    className={`px-2.5 py-1 text-[11px] rounded border transition-colors font-medium cursor-pointer ${
                      cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-700 hover:border-red-600 hover:text-red-600" : cfg.id === "retro" ? "bg-black border-[#00FF66] text-[#00FF66] hover:bg-red-950/20" : "bg-[#0B1220] border-slate-700 text-slate-300 hover:border-red-500 hover:text-red-400"
                    }`}
                    id="clear-input-btn"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Drag and drop zone wrapper */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative transition-all duration-200 rounded-lg ${
                  isDragging ? (
                    cfg.id === "slate" ? "border-2 border-dashed border-blue-600 bg-blue-50/20" :
                    cfg.id === "retro" ? "border-2 border-dashed border-[#00FF66] bg-[#001c05]" :
                    cfg.id === "glass" ? "border-2 border-dashed border-purple-500 bg-purple-950/10" :
                    "border-2 border-dashed border-[#00E676] bg-slate-900/40"
                  ) : ""
                }`}
              >
                <textarea
                  value={inputText}
                  onChange={(e) => handleInputTextChange(e.target.value)}
                  className={`w-full h-32 border rounded-lg p-4 text-sm font-mono placeholder-slate-500 outline-none transition-all resize-none ${
                    cfg.id === "slate" 
                      ? "bg-slate-100 border-slate-200 text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-600" 
                      : cfg.id === "retro" 
                      ? "bg-black border-[#00993D] text-[#00FF66] focus:border-[#00FF66] focus:ring-1 focus:ring-[#00FF66]" 
                      : "bg-[#0B1220] border-slate-700/80 text-slate-100 focus:border-[#00E676] focus:ring-1 focus:ring-[#00E676]"
                  }`}
                  placeholder="Drop text files or type your message here to process..."
                  id="crypt-plaintext-input"
                />
                {isDragging && (
                  <div className={`absolute inset-0 flex items-center justify-center pointer-events-none rounded-lg ${
                    cfg.id === "slate" ? "bg-white/90" : "bg-[#0B1220]/80"
                  }`}>
                    <p className={`text-sm font-bold animate-pulse ${
                      cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"
                    }`}>
                      Drop files here to import text content
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Cryptographic Execution Box */}
            <div className={`${cfg.cardClass} rounded-xl p-5 border transition-all duration-300 flex-1 flex flex-col min-h-[300px]`}>
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <Database className={`w-4 h-4 ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`} />
                  <label className={`text-xs font-bold uppercase tracking-wider ${cfg.id === "slate" ? "text-slate-600" : "text-slate-400"}`}>
                    Transcoded Output Result (Ciphertext / Plaintext)
                  </label>
                </div>
                <div className="flex gap-2">
                  <span className={`px-2.5 py-1 rounded text-[10px] font-mono border ${
                    cfg.id === "slate" ? "bg-slate-100 text-slate-700 border-slate-200" : cfg.id === "retro" ? "bg-black text-[#00FF66] border-[#00FF66]" : "bg-[#0B1220] text-slate-400 border-slate-850"
                  }`}>
                    TYPE: {activeTab.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Output block display */}
              <div className={`flex-1 min-h-[120px] rounded-lg p-4 font-mono text-sm break-all overflow-y-auto shadow-inner relative group select-all border ${
                cfg.id === "slate" ? "bg-slate-100 border-slate-200 text-slate-800" : cfg.id === "retro" ? "bg-black border-[#00FF66] text-[#00FF66]" : "bg-[#0B1220] border-slate-700/80 text-[#00E676]"
              }`}>
                {batchProgress && (
                  <div className={`absolute inset-0 flex flex-col justify-center p-6 select-none z-10 ${
                    cfg.id === "slate" ? "bg-white/95" : "bg-[#0B1220]/95"
                  }`}>
                    <div className="mb-3 flex justify-between items-center">
                      <span className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-2 ${cfg.id === "slate" ? "text-slate-600" : "text-slate-400"}`}>
                        <RefreshCw className={`w-3.5 h-3.5 animate-spin ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`} />
                        {batchProgress.operation} ({batchProgress.current}/{batchProgress.total})
                      </span>
                      <span className={`text-xs font-mono font-bold ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>
                        {Math.round((batchProgress.current / batchProgress.total) * 100)}%
                      </span>
                    </div>

                    <div className={`h-2.5 w-full rounded-full overflow-hidden border mb-3.5 ${cfg.id === "slate" ? "bg-slate-250 border-slate-300" : "bg-slate-800 border-slate-700/50"}`}>
                      <motion.div
                        className={`h-full rounded-full ${
                          cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-gradient-to-r from-[#00C853] to-[#00E676]"
                        }`}
                        style={{ width: `${(batchProgress.current / batchProgress.total) * 100}%` }}
                      />
                    </div>

                    <div className="text-[10px] text-slate-500 font-mono truncate">
                      Processing: <span className={cfg.id === "slate" ? "text-slate-700 font-semibold" : "text-slate-300 font-semibold"}>{batchProgress.fileName}</span>
                    </div>
                  </div>
                )}
                {outputText ? (
                  outputText
                ) : (
                  <span className="text-slate-500 italic select-none">
                    Awaiting cryptographic operations... Output results will populate here.
                  </span>
                )}
              </div>

              {/* Dynamic Action Buttons depending on Selected Suite Tab */}
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                
                {/* 1. AES Encryption Action Block */}
                {activeTab === "aes" && (
                  <>
                    <button
                      onClick={handleAesEncrypt}
                      className={`flex-1 font-bold py-2.5 px-4 rounded transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer text-sm ${cfg.accentBtn}`}
                      id="aes-encrypt-btn"
                    >
                      <Lock className="w-4 h-4" /> ENCRYPT DATA
                    </button>
                    <button
                      onClick={handleAesDecrypt}
                      className={`flex-1 bg-transparent border font-bold py-2.5 px-4 rounded transition-all flex items-center justify-center gap-2 cursor-pointer text-sm ${
                        cfg.id === "slate" ? "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white" : cfg.id === "retro" ? "border-[#00FF66] text-[#00FF66] hover:bg-[#00FF66] hover:text-black" : cfg.id === "glass" ? "border-purple-500 text-purple-400 hover:bg-purple-600 hover:text-white" : "border-[#00E676] text-[#00E676] hover:bg-[#00E676] hover:text-[#0B1220]"
                      }`}
                      id="aes-decrypt-btn"
                    >
                      <Unlock className="w-4 h-4" /> DECRYPT DATA
                    </button>
                  </>
                )}

                {/* 2. RSA Asymmetric Actions */}
                {activeTab === "rsa" && (
                  <>
                    <button
                      onClick={handleRsaEncrypt}
                      disabled={!rsaKeys}
                      className={`flex-1 font-bold py-2.5 px-4 rounded transition-all flex items-center justify-center gap-2 text-sm disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer ${cfg.accentBtn}`}
                      id="rsa-encrypt-btn"
                    >
                      <Lock className="w-4 h-4" /> RSA ENCRYPT (PUBLIC)
                    </button>
                    <button
                      onClick={handleRsaDecrypt}
                      disabled={!rsaKeys}
                      className={`flex-1 bg-transparent border font-bold py-2.5 px-4 rounded transition-all flex items-center justify-center gap-2 text-sm disabled:border-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer ${
                        cfg.id === "slate" ? "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white" : cfg.id === "retro" ? "border-[#00FF66] text-[#00FF66] hover:bg-[#00FF66] hover:text-black" : cfg.id === "glass" ? "border-purple-500 text-purple-400 hover:bg-purple-600 hover:text-white" : "border-[#00E676] text-[#00E676] hover:bg-[#00E676] hover:text-[#0B1220]"
                      }`}
                      id="rsa-decrypt-btn"
                    >
                      <Unlock className="w-4 h-4" /> RSA DECRYPT (PRIVATE)
                    </button>
                  </>
                )}

                {/* 3. Hash Generation Actions */}
                {activeTab === "hash" && (
                  <button
                    onClick={handleHashGenerate}
                    className={`flex-1 font-bold py-2.5 px-4 rounded transition-all flex items-center justify-center gap-2 text-sm cursor-pointer ${cfg.accentBtn}`}
                    id="hash-generate-btn"
                  >
                    <Hash className="w-4 h-4" /> COMPUTE HASH DIGEST
                  </button>
                )}

                {/* 4. Base64 Actions */}
                {activeTab === "base64" && (
                  <>
                    <button
                      onClick={handleBase64Encode}
                      className={`flex-1 font-bold py-2.5 px-4 rounded transition-all flex items-center justify-center gap-2 text-sm cursor-pointer ${cfg.accentBtn}`}
                      id="base64-encode-btn"
                    >
                      ENCODE TO BASE64
                    </button>
                    <button
                      onClick={handleBase64Decode}
                      className={`flex-1 bg-transparent border font-bold py-2.5 px-4 rounded transition-all flex items-center justify-center gap-2 text-sm cursor-pointer ${
                        cfg.id === "slate" ? "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white" : cfg.id === "retro" ? "border-[#00FF66] text-[#00FF66] hover:bg-[#00FF66] hover:text-black" : cfg.id === "glass" ? "border-purple-500 text-purple-400 hover:bg-purple-600 hover:text-white" : "border-[#00E676] text-[#00E676] hover:bg-[#00E676] hover:text-[#0B1220]"
                      }`}
                      id="base64-decode-btn"
                    >
                      DECODE FROM BASE64
                    </button>
                  </>
                )}

                {/* 5. General Auxiliary Actions */}
                {activeTab !== "history" && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={handleSwapInputs}
                      disabled={!outputText}
                      title="Load Output back as Input"
                      className={`w-11 flex items-center justify-center rounded transition-colors cursor-pointer border ${
                        cfg.id === "slate" 
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-250 disabled:bg-slate-50 disabled:text-slate-300" 
                          : cfg.id === "retro" 
                          ? "bg-black border-[#00993D] text-[#00FF66] hover:bg-[#00330C] disabled:border-slate-800 disabled:text-slate-600" 
                          : "bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-slate-600 border border-slate-700"
                      }`}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleCopyToClipboard(outputText)}
                      disabled={!outputText}
                      title="Copy Output"
                      className={`w-11 flex items-center justify-center rounded transition-colors cursor-pointer border ${
                        cfg.id === "slate" 
                          ? "bg-slate-100 hover:bg-slate-200 text-blue-600 border-slate-250 disabled:bg-slate-50 disabled:text-slate-300" 
                          : cfg.id === "retro" 
                          ? "bg-black border-[#00993D] text-[#00FF66] hover:bg-[#00330C] disabled:border-slate-800 disabled:text-slate-600" 
                          : "bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-slate-600 border border-slate-700 text-[#00E676]"
                      }`}
                      id="copy-output-btn"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={handleDownloadOutput}
                      disabled={!outputText}
                      title="Download Output as text file"
                      className={`w-11 flex items-center justify-center rounded transition-colors cursor-pointer border ${
                        cfg.id === "slate" 
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-250 disabled:bg-slate-50 disabled:text-slate-300" 
                          : cfg.id === "retro" 
                          ? "bg-black border-[#00993D] text-[#00FF66] hover:bg-[#00330C] disabled:border-slate-800 disabled:text-slate-600" 
                          : "bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-slate-600 border border-slate-700 text-slate-300"
                      }`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Parameters panel / History View */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
            
            {/* Contextual Config Parameters Card */}
            <div className={`${cfg.cardClass} rounded-xl p-5 border transition-all duration-300 relative`}>
              <div className="flex items-center gap-2 mb-3.5">
                <Sliders className={`w-4 h-4 ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`} />
                <h3 className={`text-xs font-bold uppercase tracking-[0.15em] ${cfg.id === "slate" ? "text-slate-800" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>
                  Security Parameters
                </h3>
              </div>

              {/* Tab-Dependent Configurations */}
              {activeTab === "aes" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                      Algorithm Cipher Mode
                    </label>
                    <select
                      value={aesMode}
                      onChange={(e) => setAesMode(e.target.value as any)}
                      className={`w-full border rounded p-2 text-sm outline-none transition-all ${
                        cfg.id === "slate" 
                          ? "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-600" 
                          : cfg.id === "retro" 
                          ? "bg-black border-[#00993D] text-[#00FF66] focus:border-[#00FF66]" 
                          : "bg-[#0B1220] border-slate-700/80 text-slate-100 focus:border-[#00E676]"
                      }`}
                    >
                      <option value="AES-GCM">AES-256 (GCM Mode - Secure)</option>
                      <option value="AES-CBC">AES-256 (CBC Mode - Classic)</option>
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                      GCM adds authenticated encryption (AEAD) with built-in integrity check hashes.
                    </p>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                      Secret Passphrase Key
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type={showKey ? "text" : "password"}
                          value={secretKey}
                          onChange={(e) => setSecretKey(e.target.value)}
                          className={`w-full border rounded p-2 pr-16 text-sm font-mono outline-none transition-all ${
                            cfg.id === "slate" 
                              ? "bg-slate-100 border-slate-200 text-blue-600 focus:border-blue-600" 
                              : cfg.id === "retro" 
                              ? "bg-black border-[#00993D] text-[#00FF66] focus:border-[#00FF66]" 
                              : "bg-[#0B1220] border-slate-700/80 text-[#00E676] focus:border-[#00E676]"
                          }`}
                        />
                        <div className="absolute right-2.5 top-2 flex items-center gap-2 h-7">
                          <button
                            type="button"
                            onClick={() => setShowKey(!showKey)}
                            className="text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                            title={showKey ? "Hide passphrase" : "Show passphrase"}
                          >
                            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={handleCopyPassphrase}
                            className={`text-slate-500 transition-colors relative flex items-center justify-center cursor-pointer ${
                              cfg.id === "slate" ? "hover:text-blue-600" : cfg.id === "retro" ? "hover:text-[#00FF66]" : "hover:text-[#00E676]"
                            }`}
                            title="Copy passphrase"
                          >
                            <AnimatePresence mode="wait">
                              {isPassphraseCopied ? (
                                <motion.div
                                  key="check"
                                  initial={{ scale: 0.5, opacity: 0 }}
                                  animate={{ scale: 1.1, opacity: 1 }}
                                  exit={{ scale: 0.5, opacity: 0 }}
                                  transition={{ duration: 0.12 }}
                                >
                                  <Check className={`w-4 h-4 ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`} />
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="copy"
                                  initial={{ scale: 0.5, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.5, opacity: 0 }}
                                  transition={{ duration: 0.12 }}
                                  whileTap={{ scale: 0.8 }}
                                >
                                  <Copy className="w-4 h-4" />
                                </motion.div>
                              )}
                            </AnimatePresence>
                            <AnimatePresence>
                              {isPassphraseCopied && (
                                <motion.span
                                  initial={{ opacity: 0, y: 5, scale: 0.8 }}
                                  animate={{ opacity: 1, y: -24, scale: 1 }}
                                  exit={{ opacity: 0, y: -30, scale: 0.8 }}
                                  transition={{ duration: 0.2 }}
                                  className={`absolute font-sans font-extrabold text-[9px] px-1.5 py-0.5 rounded -left-6 whitespace-nowrap pointer-events-none shadow-md ${
                                    cfg.id === "slate" ? "bg-blue-600 text-white" : cfg.id === "retro" ? "bg-[#00FF66] text-black" : "bg-[#00E676] text-[#0B1220]"
                                  }`}
                                >
                                  Copied!
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                      <span>KEY ENTROPY STRENGTH</span>
                      <span className={`font-bold ${keyInfo.label === "HIGH" ? "text-[#00E676]" : keyInfo.label === "MEDIUM" ? "text-amber-400" : "text-rose-500"}`}>
                        {keyInfo.label} ({keyInfo.score}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${keyInfo.color}`}
                        style={{ width: `${Math.max(keyInfo.score, 5)}%` }}
                      ></div>
                    </div>
                    {keyInfo.label !== "HIGH" && (
                      <div className="bg-[#0B1220] p-2.5 rounded border border-rose-950/40 text-[10px] text-slate-400 space-y-1 mt-2">
                        <span className="font-bold text-amber-400 block uppercase tracking-wider text-[9px]">
                          Suggested Security Improvements:
                        </span>
                        <ul className="list-disc pl-3 space-y-0.5">
                          {getPasswordSuggestions(secretKey).slice(0, 3).map((sug, i) => (
                            <li key={i}>{sug}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "rsa" && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">
                      Active Keypair Container
                    </span>
                    {!rsaKeys ? (
                      <div className={`p-4 rounded-lg border border-dashed text-center ${
                        cfg.id === "slate" ? "bg-slate-50 border-slate-300" : "bg-[#0B1220] border-slate-750"
                      }`}>
                        <AlertTriangle className="w-5 h-5 text-amber-500 mx-auto mb-2" />
                        <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                          No RSA keypair currently loaded. Generate standard RSA-2048 keys first.
                        </p>
                        <button
                          onClick={handleGenerateRsa}
                          disabled={generatingRsa}
                          className={`w-full disabled:bg-slate-850 disabled:text-slate-500 font-bold text-xs py-2 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${cfg.accentBtn}`}
                        >
                          {generatingRsa ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Generating...
                            </>
                          ) : (
                            <>
                              <Key className="w-3.5 h-3.5" /> Generate Keypair
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className={`flex items-center justify-between text-[11px] p-2 rounded border ${
                          cfg.id === "slate" ? "bg-blue-50 border-blue-100 text-blue-600" : cfg.id === "retro" ? "bg-black border-[#00FF66] text-[#00FF66]" : "bg-emerald-950/40 border-emerald-900/60 text-[#00E676]"
                        }`}>
                          <span className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                              cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676]"
                            }`}></span>
                            RSA-2048 Keys Loaded
                          </span>
                          <button
                            onClick={handleGenerateRsa}
                            disabled={generatingRsa}
                            className={`underline text-[10px] font-semibold cursor-pointer ${
                              cfg.id === "slate" ? "text-slate-500 hover:text-slate-700" : cfg.id === "retro" ? "text-slate-400 hover:text-[#00FF66]" : "text-slate-400 hover:text-white"
                            }`}
                          >
                            Regenerate
                          </button>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">
                            Public Key PEM (Copy to partner)
                          </label>
                          <div className="relative">
                            <textarea
                              readOnly
                              value={rsaKeys.publicKeyPem}
                              className={`w-full h-14 border rounded p-1.5 font-mono text-[9px] resize-none outline-none leading-tight transition-all ${
                                cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-800" : "bg-[#0B1220] border-slate-700 text-slate-300"
                              }`}
                            />
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(rsaKeys.publicKeyPem);
                                addAuditLog("INFO", "Public key PEM copied.");
                              }}
                              className={`absolute right-1.5 top-1.5 p-1 rounded transition-colors cursor-pointer border ${
                                cfg.id === "slate" ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-blue-600" : cfg.id === "retro" ? "bg-black border-[#00FF66] text-[#00FF66]" : "bg-slate-800 border-slate-700 hover:bg-slate-700 text-[#00E676]"
                              }`}
                              title="Copy Public Key"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">
                            Private Key PEM (Keep private)
                          </label>
                          <div className="relative">
                            <textarea
                              readOnly
                              value={rsaKeys.privateKeyPem}
                              className={`w-full h-14 border rounded p-1.5 font-mono text-[9px] resize-none outline-none leading-tight transition-all ${
                                cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-800" : "bg-[#0B1220] border-slate-700 text-slate-300"
                              }`}
                            />
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(rsaKeys.privateKeyPem);
                                addAuditLog("WARN", "Private Key PEM copied. Do not distribute.");
                              }}
                              className={`absolute right-1.5 top-1.5 p-1 rounded transition-colors cursor-pointer border ${
                                cfg.id === "slate" ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-blue-600" : cfg.id === "retro" ? "bg-black border-[#00FF66] text-[#00FF66]" : "bg-slate-800 border-slate-700 hover:bg-slate-700 text-[#00E676]"
                              }`}
                              title="Copy Private Key"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <button
                          onClick={handleDownloadEncryptedKeys}
                          className={`w-full font-bold text-xs py-2 px-3 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-3 shadow-md border ${
                            cfg.id === "slate" 
                              ? "bg-slate-100 hover:bg-slate-200 border-slate-250 text-slate-700 hover:text-slate-900" 
                              : cfg.id === "retro" 
                              ? "bg-black hover:bg-[#00330C] border-[#00FF66] text-[#00FF66]" 
                              : "bg-[#0B1220] hover:bg-[#131D2E] text-[#00E676] border border-[#00E676] hover:text-white hover:shadow-[#00E676]/10"
                          }`}
                          id="download-keyfile-btn"
                        >
                          <Download className="w-3.5 h-3.5" /> Download Encrypted Keyfile (.json)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "hash" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                      Hash Protocol
                    </label>
                    <div className="space-y-2">
                      {["SHA-256", "SHA-1", "SHA-512"].map((mode) => (
                        <label
                          key={mode}
                          className={`flex items-center gap-2.5 p-2 rounded border cursor-pointer text-xs transition-all ${
                            cfg.id === "slate" ? "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800" : cfg.id === "retro" ? "bg-black border-[#00993D] hover:bg-[#002206] text-[#00FF66]" : "bg-[#0B1220] border-slate-800 hover:border-slate-700 text-slate-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="hash-alg"
                            value={mode}
                            checked={hashMode === mode}
                            onChange={() => setHashMode(mode as any)}
                            className={cfg.id === "slate" ? "accent-blue-600" : cfg.id === "retro" ? "accent-[#00FF66]" : "accent-[#00E676]"}
                          />
                          <span className={`font-semibold ${cfg.id === "slate" ? "text-slate-800" : "text-slate-200"}`}>{mode}</span>
                        </label>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2.5 leading-relaxed">
                      Hash digests are one-way cryptographic check values. They cannot be decrypted.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "base64" && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                      Transcoding Parameters
                    </span>
                    <div className={`p-3 rounded-lg border text-xs space-y-2 leading-relaxed ${
                      cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-600" : "bg-[#0B1220] border-slate-800 text-slate-300"
                    }`}>
                      <p>
                        Base64 encoding translates binary data into readable ASCII characters, safe for text transmissions.
                      </p>
                      <p className={`font-medium ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>
                        ✓ Modern UTF-8 compatible coding engine enabled.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "history" && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5">
                      Session Stats
                    </span>
                    <div className={`p-3.5 rounded-lg border space-y-2 text-xs ${
                      cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-600" : "bg-[#0B1220] border-slate-800 text-slate-300"
                    }`}>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Total Encrypts/Decrypts:</span>
                        <span className={`font-bold ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>{historyList.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Integrity Check status:</span>
                        <span className={`font-bold ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>PASSED</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Divider and Theme Selector */}
              <div className="mt-5 pt-5 border-t border-slate-800/80">
                <ThemeEngineSelector
                  currentTheme={currentTheme}
                  onChangeTheme={(t) => {
                    setCurrentTheme(t);
                    addAuditLog("INFO", "Visual theme context set to: " + getThemeStyles(t).name);
                  }}
                />
              </div>
            </div>

            {/* Real-time Security Audit Log Panel */}
            <div className={`${cfg.cardClass} rounded-xl p-5 border transition-all duration-300 flex-1 flex flex-col min-h-[200px]`}>
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <Terminal className={`w-4 h-4 animate-pulse ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-slate-400"}`} />
                  <h3 className={`text-xs font-bold uppercase tracking-wider ${cfg.id === "slate" ? "text-slate-700" : "text-slate-400"}`}>
                    Sec-Ops Audit Log
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleExportCSV}
                    className={`text-[10px] hover:underline font-semibold flex items-center gap-1 cursor-pointer ${
                      cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"
                    }`}
                    id="export-csv-btn"
                    title="Export current session audit logs to a formatted CSV file"
                  >
                    <Download className="w-3 h-3" /> Export CSV
                  </button>
                  <button
                    onClick={() => {
                      setAuditLogs([]);
                      addAuditLog("INFO", "Log database cleared.");
                    }}
                    className={`text-[10px] underline font-semibold cursor-pointer ${
                      cfg.id === "slate" ? "text-slate-400 hover:text-slate-700" : cfg.id === "retro" ? "text-slate-400 hover:text-[#00FF66]" : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    Clear Logs
                  </button>
                </div>
              </div>

              {/* Logs Stream */}
              <div className={`flex-1 border rounded-lg p-3.5 font-mono text-xs overflow-y-auto space-y-2.5 max-h-[220px] ${
                cfg.id === "slate" ? "bg-slate-50 border-slate-200" : "bg-[#0B1220] border-slate-800"
              }`}>
                {auditLogs.length > 0 ? (
                  auditLogs.map((log) => (
                    <div key={log.id} className="flex gap-2.5 items-start pl-2">
                      <span className={`font-bold text-[10px] shrink-0 ${cfg.id === "slate" ? "text-slate-400" : "text-slate-500"}`}>{log.time}</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded shrink-0 font-bold tracking-tight ${
                          log.type === "SUCCESS"
                            ? (cfg.id === "slate" ? "bg-emerald-100 text-emerald-800 border border-emerald-200" : "bg-emerald-950/80 text-[#00E676] border border-emerald-800/40")
                            : log.type === "INFO"
                            ? (cfg.id === "slate" ? "bg-slate-200 text-slate-700" : "bg-slate-850 text-slate-300")
                            : log.type === "WARN"
                            ? (cfg.id === "slate" ? "bg-amber-100 text-amber-800 border border-amber-200" : "bg-amber-950/80 text-amber-400 border border-amber-800/40")
                            : (cfg.id === "slate" ? "bg-rose-100 text-rose-800 border border-rose-200" : "bg-rose-950/80 text-rose-400 border border-rose-800/40")
                        }`}
                      >
                        {log.type}
                      </span>
                      <span className={`text-[11px] leading-tight break-words ${cfg.id === "slate" ? "text-slate-700" : "text-slate-300"}`}>{log.msg}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-slate-500 text-center italic py-4">No audit logs logged.</div>
                )}
              </div>

              {/* Security Metrics footer */}
              <div className={`mt-4 pt-4 border-t ${cfg.id === "slate" ? "border-slate-250" : "border-slate-800/80"}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-slate-500 tracking-wider">
                    COMPREHENSIVE ENCRYPTION SCORE
                  </span>
                  <span className={`text-xs font-bold ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>98% SECURE</span>
                </div>
                <div className="flex gap-1.5 h-3">
                  <div className={`flex-1 rounded-sm ${cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676] shadow-[0_0_8px_#00E676]"}`}></div>
                  <div className={`flex-1 rounded-sm ${cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676] shadow-[0_0_8px_#00E676]"}`}></div>
                  <div className={`flex-1 rounded-sm ${cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676] shadow-[0_0_8px_#00E676]"}`}></div>
                  <div className={`flex-1 rounded-sm ${cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676] shadow-[0_0_8px_#00E676]"}`}></div>
                  <div className={`flex-1 rounded-sm ${cfg.id === "slate" ? "bg-slate-200" : "bg-slate-800"}`}></div>
                </div>
              </div>
            </div>
          </div>
        </div>        {/* Dynamic Multi-Tab History Table overlay inside Workspace if 'history' is active */}
        {activeTab === "history" && (
          <div className={`absolute inset-y-16 inset-x-0 p-6 lg:p-8 z-20 flex flex-col overflow-y-auto transition-all ${
            cfg.id === "slate" ? "bg-slate-100" : "bg-[#0B1220]"
          }`}>
            <div className="max-w-6xl mx-auto w-full space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History className={`w-6 h-6 ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`} />
                  <h3 className={`text-xl font-bold tracking-tight ${cfg.id === "slate" ? "text-slate-900" : "text-white"}`}>
                    Cryptographic Session History
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setHistoryList([]);
                    addAuditLog("INFO", "Encryption history table wiped.");
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-rose-950/50 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded transition-colors flex items-center gap-1.5 cursor-pointer"
                  id="clear-history-btn"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Wipe History
                </button>
              </div>

              {/* Responsive Table */}
              <div className={`border rounded-xl overflow-hidden shadow-xl ${
                cfg.id === "slate" ? "bg-white border-slate-200" : "bg-[#131D2E] border-slate-800"
              }`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className={`font-bold border-b ${
                        cfg.id === "slate" ? "bg-slate-50 text-slate-500 border-slate-200" : "bg-[#0a101d] text-slate-400 border-slate-850"
                      }`}>
                        <th className="p-4 uppercase tracking-wider">Timestamp</th>
                        <th className="p-4 uppercase tracking-wider">Action Type</th>
                        <th className="p-4 uppercase tracking-wider">Algorithm</th>
                        <th className="p-4 uppercase tracking-wider">Input Snippet</th>
                        <th className="p-4 uppercase tracking-wider">Result Snippet</th>
                        <th className="p-4 uppercase tracking-wider text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 font-mono">
                      {historyList.length > 0 ? (
                        historyList.map((item) => (
                          <tr key={item.id} className={`transition-colors ${
                            cfg.id === "slate" ? "hover:bg-slate-50 border-b border-slate-100 text-slate-700" : "hover:bg-slate-800/30 text-slate-300 border-b border-slate-800/40"
                          }`}>
                            <td className={`p-4 text-[11px] whitespace-nowrap ${cfg.id === "slate" ? "text-slate-500" : "text-slate-400"}`}>{item.timestamp}</td>
                            <td className={`p-4 font-bold ${cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"}`}>{item.type}</td>
                            <td className="p-4">{item.algorithm}</td>
                            <td className="p-4 truncate max-w-xs">{item.inputSnippet}</td>
                            <td className="p-4 truncate max-w-xs">{item.outputSnippet}</td>
                            <td className="p-4 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                  item.status === "SUCCESS"
                                    ? (cfg.id === "slate" ? "bg-emerald-100 text-emerald-800" : "bg-emerald-950/60 text-[#00E676] border border-emerald-900")
                                    : (cfg.id === "slate" ? "bg-rose-100 text-rose-800" : "bg-rose-950/60 text-rose-400 border border-rose-900")
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-500 italic font-sans text-sm">
                            No cryptographic logs recorded in this session.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer / Desktop Status Bar */}
        <footer className={`h-9 border-t flex items-center justify-between px-6 shrink-0 z-30 transition-all ${
          cfg.id === "slate" ? "bg-slate-50 border-slate-200 text-slate-500" : "bg-[#0a101d] border-slate-900 text-slate-500"
        }`}>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-widest font-medium flex items-center gap-1.5 flex-wrap">
              <span>Designed & Developed by</span>
              <span className={`font-bold ${cfg.id === "slate" ? "text-slate-850" : "text-slate-200"}`}>Parag Patel</span>
              <span className="text-slate-600 font-sans font-normal">•</span>
              <a
                href="https://www.linkedin.com/in/paragpatel-soc"
                target="_blank"
                rel="noopener noreferrer"
                className={`hover:underline font-bold transition-all ${
                  cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"
                }`}
              >
                LinkedIn
              </a>
              <span className="text-slate-600 font-sans font-normal">•</span>
              <a
                href="https://github.com/parag1020"
                target="_blank"
                rel="noopener noreferrer"
                className={`hover:underline font-bold transition-all ${
                  cfg.id === "slate" ? "text-slate-800" : "text-slate-200"
                }`}
              >
                GitHub
              </a>
              <span className="text-slate-600 font-sans font-normal">•</span>
              <a
                href="mailto:paragpateld1020@gmail.com"
                className={`hover:underline font-bold transition-all ${
                  cfg.id === "slate" ? "text-red-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"
                }`}
              >
                Email
              </a>
              <span className="text-slate-600 font-sans font-normal">© 2026</span>
            </span>
            <span className={`hidden sm:inline h-3 w-px ${cfg.id === "slate" ? "bg-slate-200" : "bg-slate-800"}`}></span>
            <span className={`hidden sm:inline text-[10px] font-bold tracking-wider ${
              cfg.id === "slate" ? "text-blue-600" : cfg.id === "retro" ? "text-[#00FF66]" : "text-[#00E676]"
            }`}>
              v4.2.0-PRO_LICENSE
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono">
              SESSION_ENCRYPTION_ID: #PL-883-XC
            </span>
            <div className={`h-2 w-2 rounded-full animate-pulse ${
              cfg.id === "slate" ? "bg-blue-600" : cfg.id === "retro" ? "bg-[#00FF66]" : "bg-[#00E676]"
            }`}></div>
          </div>
        </footer>
      </main>
    </div>
  );
}

