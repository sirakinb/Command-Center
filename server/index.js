import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { execSync, spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = join(__dirname, '../data/jobs.json');
const LOGS_DIR = join(__dirname, '../data/logs');

// Ensure data directory exists
if (!existsSync(join(__dirname, '../data'))) {
  execSync(`mkdir -p ${join(__dirname, '../data')}`);
}
if (!existsSync(LOGS_DIR)) {
  execSync(`mkdir -p ${LOGS_DIR}`);
}

// Active cron jobs map
const activeJobs = new Map();

// Load jobs from file
function loadJobs() {
  if (existsSync(DATA_FILE)) {
    const data = readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  }
  return [];
}

// Save jobs to file
function saveJobs(jobs) {
  writeFileSync(DATA_FILE, JSON.stringify(jobs, null, 2));
}

// Initialize jobs from file
let jobs = loadJobs();

// Schedule a job
function scheduleJob(job) {
  if (activeJobs.has(job.id)) {
    activeJobs.get(job.id).stop();
  }

  if (!cron.validate(job.schedule)) {
    console.error(`Invalid cron expression for job ${job.id}: ${job.schedule}`);
    return false;
  }

  const task = cron.schedule(job.schedule, async () => {
    console.log(`[CRON] Running job: ${job.name}`);
    await executeJob(job.id);
  }, {
    scheduled: true,
    timezone: "America/New_York" // EST
  });

  activeJobs.set(job.id, task);
  console.log(`[CRON] Scheduled job: ${job.name} (${job.schedule})`);
  return true;
}

// Execute a job
async function executeJob(jobId) {
  const jobIndex = jobs.findIndex(j => j.id === jobId);
  if (jobIndex === -1) return { success: false, error: 'Job not found' };

  const job = jobs[jobIndex];
  const startTime = Date.now();

  // Update status to running
  jobs[jobIndex] = {
    ...job,
    status: 'running',
    lastRun: new Date().toISOString(),
  };
  saveJobs(jobs);

  console.log(`[EXEC] Starting job: ${job.name}`);

  try {
    // Execute the job command
    if (job.command) {
      const logFile = join(LOGS_DIR, `${job.id}-${Date.now()}.log`);

      return new Promise((resolve) => {
        const child = spawn('bash', ['-c', job.command], {
          cwd: job.workingDir || process.cwd(),
          env: { ...process.env, ...job.env },
        });

        let output = '';
        let errorOutput = '';

        child.stdout.on('data', (data) => {
          output += data.toString();
          console.log(`[${job.name}] ${data.toString().trim()}`);
        });

        child.stderr.on('data', (data) => {
          errorOutput += data.toString();
          console.error(`[${job.name}] ${data.toString().trim()}`);
        });

        child.on('close', (code) => {
          const duration = Math.floor((Date.now() - startTime) / 1000);
          const success = code === 0;

          // Save log
          writeFileSync(logFile, `=== ${job.name} ===\n` +
            `Started: ${new Date(startTime).toISOString()}\n` +
            `Duration: ${duration}s\n` +
            `Exit Code: ${code}\n\n` +
            `=== STDOUT ===\n${output}\n\n` +
            `=== STDERR ===\n${errorOutput}`
          );

          // Update job status
          jobs[jobIndex] = {
            ...jobs[jobIndex],
            status: success ? 'completed' : 'failed',
            duration,
            output: success ? output.slice(-500) : errorOutput.slice(-500),
            lastLogFile: logFile,
          };
          saveJobs(jobs);

          console.log(`[EXEC] Job ${job.name} ${success ? 'completed' : 'failed'} in ${duration}s`);
          resolve({ success, duration, output, errorOutput });
        });
      });
    }

    return { success: true };
  } catch (error) {
    const duration = Math.floor((Date.now() - startTime) / 1000);

    jobs[jobIndex] = {
      ...jobs[jobIndex],
      status: 'failed',
      duration,
      output: error.message,
    };
    saveJobs(jobs);

    console.error(`[EXEC] Job ${job.name} failed:`, error.message);
    return { success: false, error: error.message };
  }
}

// Schedule all existing jobs on startup
jobs.forEach(job => {
  if (job.schedule && job.enabled !== false) {
    scheduleJob(job);
  }
});

// API Routes

// Get all jobs
app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

// Get a single job
app.get('/api/jobs/:id', (req, res) => {
  const job = jobs.find(j => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json(job);
});

// Create a new job
app.post('/api/jobs', (req, res) => {
  const { name, description, schedule, command, workingDir, tags, env } = req.body;

  if (!name || !schedule) {
    return res.status(400).json({ error: 'Name and schedule are required' });
  }

  if (!cron.validate(schedule)) {
    return res.status(400).json({ error: 'Invalid cron expression' });
  }

  const newJob = {
    id: Date.now().toString(),
    name,
    description: description || '',
    schedule,
    command: command || '',
    workingDir: workingDir || '',
    status: 'queued',
    tags: tags || [],
    env: env || {},
    enabled: true,
    createdAt: new Date().toISOString(),
  };

  jobs.push(newJob);
  saveJobs(jobs);
  scheduleJob(newJob);

  res.status(201).json(newJob);
});

// Update a job
app.put('/api/jobs/:id', (req, res) => {
  const jobIndex = jobs.findIndex(j => j.id === req.params.id);
  if (jobIndex === -1) return res.status(404).json({ error: 'Job not found' });

  const { name, description, schedule, command, workingDir, tags, env, enabled } = req.body;

  if (schedule && !cron.validate(schedule)) {
    return res.status(400).json({ error: 'Invalid cron expression' });
  }

  jobs[jobIndex] = {
    ...jobs[jobIndex],
    ...(name && { name }),
    ...(description !== undefined && { description }),
    ...(schedule && { schedule }),
    ...(command !== undefined && { command }),
    ...(workingDir !== undefined && { workingDir }),
    ...(tags && { tags }),
    ...(env && { env }),
    ...(enabled !== undefined && { enabled }),
    updatedAt: new Date().toISOString(),
  };

  saveJobs(jobs);

  // Reschedule if schedule changed
  if (schedule && jobs[jobIndex].enabled !== false) {
    scheduleJob(jobs[jobIndex]);
  }

  res.json(jobs[jobIndex]);
});

// Delete a job
app.delete('/api/jobs/:id', (req, res) => {
  const jobIndex = jobs.findIndex(j => j.id === req.params.id);
  if (jobIndex === -1) return res.status(404).json({ error: 'Job not found' });

  // Stop the cron job
  if (activeJobs.has(req.params.id)) {
    activeJobs.get(req.params.id).stop();
    activeJobs.delete(req.params.id);
  }

  jobs.splice(jobIndex, 1);
  saveJobs(jobs);

  res.json({ success: true });
});

// Run a job immediately
app.post('/api/jobs/:id/run', async (req, res) => {
  const job = jobs.find(j => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  res.json({ message: 'Job started', jobId: job.id });

  // Execute in background
  executeJob(job.id);
});

// Get job logs
app.get('/api/jobs/:id/logs', (req, res) => {
  const job = jobs.find(j => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  if (job.lastLogFile && existsSync(job.lastLogFile)) {
    const log = readFileSync(job.lastLogFile, 'utf-8');
    res.json({ log });
  } else {
    res.json({ log: 'No logs available' });
  }
});

// Get system stats
app.get('/api/stats', (req, res) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const stats = {
    totalJobs: jobs.length,
    runningJobs: jobs.filter(j => j.status === 'running').length,
    completedToday: jobs.filter(j =>
      j.status === 'completed' &&
      j.lastRun &&
      new Date(j.lastRun) >= today
    ).length,
    failedToday: jobs.filter(j =>
      j.status === 'failed' &&
      j.lastRun &&
      new Date(j.lastRun) >= today
    ).length,
    uptime: Math.floor(process.uptime()),
    activeSchedules: activeJobs.size,
  };

  res.json(stats);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`[SERVER] Command Center API running on http://localhost:${PORT}`);
  console.log(`[SERVER] ${jobs.length} jobs loaded, ${activeJobs.size} scheduled`);
});
