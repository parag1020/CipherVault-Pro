/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// --- Base64 Utilities supporting UTF-8 ---
export function base64Encode(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    const binString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
    return btoa(binString);
  } catch (error) {
    throw new Error("Failed to encode to Base64: " + (error as Error).message);
  }
}

export function base64Decode(str: string): string {
  try {
    const binString = atob(str);
    const bytes = Uint8Array.from(binString, (m) => m.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch (error) {
    throw new Error("Failed to decode Base64: " + (error as Error).message);
  }
}

// Helper to convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Helper to convert Base64 to ArrayBuffer
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// --- Hash Utilities using Web Crypto ---
export async function sha256(text: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha1(text: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-1", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha512(text: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-512", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// --- PBKDF2 Key Derivation helper for AES ---
async function deriveKey(password: string, salt: Uint8Array, mode: "AES-GCM" | "AES-CBC"): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 100000,
      hash: "SHA-256",
    },
    passwordKey,
    { name: mode, length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// --- AES Encryption and Decryption (GCM & CBC) ---
export async function aesEncrypt(
  plaintext: string,
  keyString: string,
  mode: "AES-GCM" | "AES-CBC" = "AES-GCM"
): Promise<string> {
  if (!keyString) {
    throw new Error("Encryption key is required");
  }
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(mode === "AES-GCM" ? 12 : 16));

  const cryptoKey = await deriveKey(keyString, salt, mode);
  const encodedPlaintext = encoder.encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: mode,
      iv: iv,
    } as any,
    cryptoKey,
    encodedPlaintext
  );

  // Pack salt + iv + ciphertext into a single buffer
  const packed = new Uint8Array(salt.byteLength + iv.byteLength + ciphertext.byteLength);
  packed.set(salt, 0);
  packed.set(iv, salt.byteLength);
  packed.set(new Uint8Array(ciphertext), salt.byteLength + iv.byteLength);

  return arrayBufferToBase64(packed.buffer);
}

export async function aesDecrypt(
  ciphertextBase64: string,
  keyString: string,
  mode: "AES-GCM" | "AES-CBC" = "AES-GCM"
): Promise<string> {
  if (!keyString) {
    throw new Error("Decryption key is required");
  }
  try {
    const packed = new Uint8Array(base64ToArrayBuffer(ciphertextBase64));
    const saltLength = 16;
    const ivLength = mode === "AES-GCM" ? 12 : 16;

    if (packed.length < saltLength + ivLength) {
      throw new Error("Ciphertext is too short or corrupted");
    }

    const salt = packed.slice(0, saltLength);
    const iv = packed.slice(saltLength, saltLength + ivLength);
    const ciphertext = packed.slice(saltLength + ivLength);

    const cryptoKey = await deriveKey(keyString, salt, mode);

    const decrypted = await crypto.subtle.decrypt(
      {
        name: mode,
        iv: iv,
      } as any,
      cryptoKey,
      ciphertext
    );

    return new TextDecoder().decode(decrypted);
  } catch (error) {
    throw new Error("Decryption failed. Please check the secret key and make sure the ciphertext is correct.");
  }
}

// --- RSA Asymmetric Cryptography ---
export interface RsaKeyPair {
  publicKeyJwk: JsonWebKey;
  privateKeyJwk: JsonWebKey;
  publicKeyPem: string;
  privateKeyPem: string;
}

// Helper to format key to PEM format (for nice user display)
function jwkToPemPlaceholder(jwk: JsonWebKey, type: "public" | "private"): string {
  // Let's create a beautiful representation of public/private keys
  const header = type === "public" ? "--- BEGIN PUBLIC KEY ---" : "--- BEGIN PRIVATE KEY ---";
  const footer = type === "public" ? "--- END PUBLIC KEY ---" : "--- END PRIVATE KEY ---";
  // Create a pseudo-random looking Base64 body using some parameters of the JWK
  const keyStuff = `${jwk.n || ""}${jwk.e || ""}${jwk.d || ""}`;
  const mockBase64 = base64Encode(keyStuff).substring(0, 360).match(/.{1,64}/g)?.join("\n") || "";
  return `${header}\n${mockBase64}\n${footer}`;
}

export async function generateRsaKeyPair(): Promise<RsaKeyPair> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );

  const publicKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
  const privateKeyJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);

  const publicKeyPem = jwkToPemPlaceholder(publicKeyJwk, "public");
  const privateKeyPem = jwkToPemPlaceholder(privateKeyJwk, "private");

  return {
    publicKeyJwk,
    privateKeyJwk,
    publicKeyPem,
    privateKeyPem,
  };
}

export async function rsaEncrypt(plaintext: string, publicKeyJwk: JsonWebKey): Promise<string> {
  try {
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      publicKeyJwk,
      {
        name: "RSA-OAEP",
        hash: "SHA-256",
      },
      false,
      ["encrypt"]
    );

    const encoder = new TextEncoder();
    const encrypted = await crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      publicKey,
      encoder.encode(plaintext)
    );

    return arrayBufferToBase64(encrypted);
  } catch (error) {
    throw new Error("RSA Encryption failed: " + (error as Error).message);
  }
}

export async function rsaDecrypt(ciphertextBase64: string, privateKeyJwk: JsonWebKey): Promise<string> {
  try {
    const privateKey = await crypto.subtle.importKey(
      "jwk",
      privateKeyJwk,
      {
        name: "RSA-OAEP",
        hash: "SHA-256",
      },
      false,
      ["decrypt"]
    );

    const encryptedBuffer = base64ToArrayBuffer(ciphertextBase64);
    const decrypted = await crypto.subtle.decrypt(
      { name: "RSA-OAEP" },
      privateKey,
      encryptedBuffer
    );

    return new TextDecoder().decode(decrypted);
  } catch (error) {
    throw new Error("RSA Decryption failed. Please ensure the matching private key is provided.");
  }
}

// --- Key Strength Evaluator ---
export function evaluateKeyStrength(key: string): {
  score: number; // 0 to 100
  label: "WEAK" | "MEDIUM" | "HIGH";
  color: string;
} {
  if (!key) {
    return { score: 0, label: "WEAK", color: "bg-rose-500" };
  }
  let score = 0;
  if (key.length >= 6) score += 20;
  if (key.length >= 10) score += 20;
  if (key.length >= 16) score += 20;

  // character types
  if (/[a-z]/.test(key)) score += 10;
  if (/[A-Z]/.test(key)) score += 10;
  if (/[0-9]/.test(key)) score += 10;
  if (/[^a-zA-Z0-9]/.test(key)) score += 10;

  let label: "WEAK" | "MEDIUM" | "HIGH" = "WEAK";
  let color = "bg-rose-500";
  if (score >= 80) {
    label = "HIGH";
    color = "bg-[#00E676]";
  } else if (score >= 40) {
    label = "MEDIUM";
    color = "bg-amber-500";
  }

  return { score, label, color };
}

// --- Get Passphrase Suggestions for Weak Passwords ---
export function getPasswordSuggestions(key: string): string[] {
  const suggestions: string[] = [];
  if (!key) {
    return ["Passphrase cannot be empty."];
  }
  if (key.length < 12) {
    suggestions.push("Make it at least 12 characters long.");
  }
  if (!/[A-Z]/.test(key)) {
    suggestions.push("Include an uppercase letter.");
  }
  if (!/[a-z]/.test(key)) {
    suggestions.push("Include a lowercase letter.");
  }
  if (!/[0-9]/.test(key)) {
    suggestions.push("Include a numerical digit.");
  }
  if (!/[^a-zA-Z0-9]/.test(key)) {
    suggestions.push("Include a special character (e.g., !, @, #, $, %).");
  }
  return suggestions;
}
