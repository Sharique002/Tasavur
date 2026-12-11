#!/usr/bin/env node
/**
 * Local encrypted vault helper for .secrets.enc
 * Uses Node.js built-in crypto (scrypt + AES-256-GCM).
 * Passphrase is supplied via TASAVUR_SECRETS_PASSPHRASE or interactive prompt.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { Writable } = require('stream');

const DEFAULT_VAULT_PATH = path.resolve(__dirname, '..', '.secrets.enc');
const KDF_PARAMS = { N: 16384, r: 8, p: 1, keyLen: 32 };

function deriveKey(passphrase, salt) {
  return crypto.scryptSync(passphrase, salt, KDF_PARAMS.keyLen, {
    N: KDF_PARAMS.N,
    r: KDF_PARAMS.r,
    p: KDF_PARAMS.p,
  });
}

function encryptText(plaintext, passphrase) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = deriveKey(passphrase, salt);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return JSON.stringify(
    {
      version: 1,
      algorithm: 'aes-256-gcm',
      kdf: 'scrypt',
      kdfParams: KDF_PARAMS,
      salt: salt.toString('hex'),
      iv: iv.toString('hex'),
      tag: tag.toString('hex'),
      ciphertext: encrypted.toString('base64'),
    },
    null,
    2
  ) + '\n';
}

function decryptText(vaultJson, passphrase) {
  const payload = JSON.parse(vaultJson);
  if (payload.version !== 1 || payload.algorithm !== 'aes-256-gcm') {
    throw new Error('Unsupported vault format');
  }

  const salt = Buffer.from(payload.salt, 'hex');
  const iv = Buffer.from(payload.iv, 'hex');
  const tag = Buffer.from(payload.tag, 'hex');
  const ciphertext = Buffer.from(payload.ciphertext, 'base64');
  const key = deriveKey(passphrase, salt);

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

function promptPassphrase(promptText) {
  if (process.env.TASAVUR_SECRETS_PASSPHRASE) {
    return Promise.resolve(process.env.TASAVUR_SECRETS_PASSPHRASE);
  }

  return new Promise((resolve, reject) => {
    let muted = false;
    const silentOutput = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) {
          process.stderr.write(chunk, encoding);
        }
        callback();
      },
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: silentOutput,
      terminal: Boolean(process.stdin.isTTY),
    });

    process.stderr.write(promptText);
    muted = Boolean(process.stdin.isTTY);

    rl.question('', (answer) => {
      rl.close();
      if (process.stdin.isTTY) {
        process.stderr.write('\n');
      }
      if (!answer) {
        reject(new Error('Passphrase cannot be empty'));
      } else {
        resolve(answer);
      }
    });
  });
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const command = args[0];
  let file = null;
  let out = null;

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--file' && args[i + 1]) {
      file = path.resolve(args[++i]);
    } else if (args[i] === '--out' && args[i + 1]) {
      out = path.resolve(args[++i]);
    }
  }

  return { command, file, out };
}

async function main() {
  const { command, file, out } = parseArgs(process.argv);

  if (command === 'encrypt') {
    if (!file) {
      console.error('Usage: node scripts/secrets.js encrypt --file <plaintext.json> [--out .secrets.enc]');
      process.exit(1);
    }
    const plaintext = fs.readFileSync(file, 'utf8');
    const passphrase = await promptPassphrase('Enter passphrase to encrypt: ');
    const vaultContent = encryptText(plaintext, passphrase);
    const targetPath = out || DEFAULT_VAULT_PATH;
    fs.writeFileSync(targetPath, vaultContent, 'utf8');
    console.log(`Encrypted vault written to ${targetPath}`);
    return;
  }

  if (command === 'decrypt') {
    const vaultPath = file || DEFAULT_VAULT_PATH;
    const vaultContent = fs.readFileSync(vaultPath, 'utf8');
    const passphrase = await promptPassphrase('Enter passphrase to decrypt: ');
    const plaintext = decryptText(vaultContent, passphrase);
    if (out) {
      fs.writeFileSync(out, plaintext, 'utf8');
      console.error(`Decrypted secrets written to ${out}`);
    } else {
      process.stdout.write(plaintext);
    }
    return;
  }

  console.error('Usage: node scripts/secrets.js <encrypt|decrypt> [--file <path>] [--out <path>]');
  process.exit(1);
}

module.exports = { encryptText, decryptText };

if (require.main === module) {
  main().catch((err) => {
    console.error(`Vault error: ${err.message}`);
    process.exit(1);
  });
}
