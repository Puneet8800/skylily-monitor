#!/usr/bin/env node
/**
 * skylily-monitor v1.0.0
 * Real-time log viewer for Clawdbot and services
 */

import { spawn } from 'child_process';
import { existsSync, watch } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

const c = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

const LOG_PATHS = {
  clawdbot: join(homedir(), '.clawdbot', 'logs', 'gateway.log'),
  gateway: '/Volumes/Illegg/clawdbot/logs/gateway.log',
  sessions: join(homedir(), '.clawdbot', 'agents', 'main', 'sessions'),
};

function tailLog(path: string, lines: number = 50): void {
  if (!existsSync(path)) {
    console.log(`${c.red}Log not found: ${path}${c.reset}`);
    return;
  }
  
  console.log(`${c.bright}${c.magenta}📋 Tailing: ${path}${c.reset}\n`);
  
  const tail = spawn('tail', ['-f', '-n', lines.toString(), path], { stdio: 'inherit' });
  
  process.on('SIGINT', () => {
    tail.kill();
    process.exit(0);
  });
}

function listLogs(): void {
  console.log(`\n${c.bright}${c.magenta}📋 Available Logs${c.reset}\n`);
  
  for (const [name, path] of Object.entries(LOG_PATHS)) {
    const exists = existsSync(path);
    const icon = exists ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`;
    console.log(`  ${icon} ${name.padEnd(15)} ${c.dim}${path}${c.reset}`);
  }
  console.log('');
}

function watchSessions(): void {
  const dir = LOG_PATHS.sessions;
  if (!existsSync(dir)) {
    console.log(`${c.red}Sessions dir not found: ${dir}${c.reset}`);
    return;
  }
  
  console.log(`${c.bright}${c.magenta}👁 Watching sessions: ${dir}${c.reset}\n`);
  
  watch(dir, (event, filename) => {
    const time = new Date().toLocaleTimeString();
    console.log(`${c.dim}${time}${c.reset} ${c.cyan}${event}${c.reset} ${filename}`);
  });
  
  console.log(`${c.dim}Press Ctrl+C to stop${c.reset}\n`);
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--version') || args.includes('-V')) {
    console.log('sky-monitor v1.0.0');
    process.exit(0);
  }
  
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log(`
${c.bright}${c.magenta}📋 sky-monitor${c.reset}
${c.dim}Real-time log viewer${c.reset}

${c.cyan}Usage:${c.reset}
  sky-monitor list              List available logs
  sky-monitor tail [log]        Tail a log file (default: gateway)
  sky-monitor sessions          Watch session changes

${c.cyan}Logs:${c.reset}
  gateway      Clawdbot gateway log
  clawdbot     Clawdbot logs directory
  sessions     Active session files

${c.cyan}Options:${c.reset}
  -n <lines>   Number of lines to show (default: 50)
  --version    Show version
`);
    process.exit(0);
  }
  
  const cmd = args[0];
  
  if (cmd === 'list' || cmd === 'ls') {
    listLogs();
  } else if (cmd === 'tail') {
    const logName = args[1] || 'gateway';
    const nIdx = args.indexOf('-n');
    const lines = nIdx >= 0 ? parseInt(args[nIdx + 1]) : 50;
    const path = LOG_PATHS[logName as keyof typeof LOG_PATHS] || logName;
    tailLog(path, lines);
  } else if (cmd === 'sessions' || cmd === 'watch') {
    watchSessions();
  } else {
    // Assume it's a log name or path
    const path = LOG_PATHS[cmd as keyof typeof LOG_PATHS] || cmd;
    tailLog(path);
  }
}

main();
