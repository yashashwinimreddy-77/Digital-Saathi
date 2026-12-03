const { execSync } = require('child_process');

const ports = [5173, 5000];

console.log('--- Freeing Ports (5173, 5000) ---');

for (const port of ports) {
  try {
    if (process.platform === 'win32') {
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      const lines = output.trim().split('\n');
      const pids = new Set();
      
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        // Protocol, Local Address, Foreign Address, State, PID
        if (line.includes(`:${port}`)) {
          const pid = parts[parts.length - 1];
          if (pid && pid !== '0' && /^\d+$/.test(pid)) {
            pids.add(pid);
          }
        }
      }

      for (const pid of pids) {
        try {
          console.log(`[INFO] Port ${port} is in use by PID ${pid}. Terminating...`);
          execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
          console.log(`[OK] Terminated PID ${pid}.`);
        } catch (e) {
          // PID might have exited
        }
      }

      if (pids.size === 0) {
        console.log(`[OK] Port ${port} is free.`);
      }
    } else {
      execSync(`lsof -ti:${port} | xargs kill -9`, { stdio: 'ignore' });
      console.log(`[OK] Port ${port} freed.`);
    }
  } catch (err) {
    console.log(`[OK] Port ${port} is free.`);
  }
}
console.log('[OK] Port check completed.');
