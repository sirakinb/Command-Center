import express from 'express';
import cors from 'cors';
import cron, { ScheduledTask } from 'node-cron';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());
app.use(express.json());

const JOBS_FILE = path.join(process.cwd(), 'jobs.json');

interface Job {
  id: string;
  name: string;
  description: string;
  schedule: string;
  command: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  tags: string[];
  createdAt: string;
  lastRun?: string;
  nextRun?: string;
  output?: string;
  duration?: number;
}

interface JobsData {
  jobs: Job[];
  stats: {
    completedToday: number;
    failedToday: number;
    lastResetDate: string;
  };
}

// In-memory scheduled tasks
const scheduledTasks: Map<string, ScheduledTask> = new Map();

// Load jobs from file
function loadJobs(): JobsData {
  try {
    if (fs.existsSync(JOBS_FILE)) {
      const data = fs.readFileSync(JOBS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading jobs:', error);
  }
  return {
    jobs: [],
    stats: {
      completedToday: 0,
      failedToday: 0,
      lastResetDate: new Date().toDateString()
    }
  };
}

// Save jobs to file
function saveJobs(data: JobsData): void {
  fs.writeFileSync(JOBS_FILE, JSON.stringify(data, null, 2));
}

// Calculate next run time for a cron expression
function getNextRun(cronExpression: string): string | undefined {
  try {
    const interval = cron.schedule(cronExpression, () => {}, { scheduled: false });
    // node-cron doesn't have a built-in next run calculator, so we'll approximate
    return undefined;
  } catch {
    return undefined;
  }
}

// Execute a job
function executeJob(job: Job, data: JobsData): void {
  const startTime = Date.now();
  job.status = 'running';
  job.lastRun = new Date().toISOString();
  saveJobs(data);

  console.log(`[${new Date().toISOString()}] Running job: ${job.name}`);

  exec(job.command, { cwd: process.cwd() }, (error, stdout, stderr) => {
    const duration = Math.floor((Date.now() - startTime) / 1000);

    if (error) {
      job.status = 'failed';
      job.output = stderr || error.message;
      data.stats.failedToday++;
      console.log(`[${new Date().toISOString()}] Job failed: ${job.name} - ${error.message}`);
    } else {
      job.status = 'completed';
      job.output = stdout;
      data.stats.completedToday++;
      console.log(`[${new Date().toISOString()}] Job completed: ${job.name}`);
    }

    job.duration = duration;
    saveJobs(data);
  });
}

// Schedule a job
function scheduleJob(job: Job, data: JobsData): void {
  // Remove existing task if any
  const existingTask = scheduledTasks.get(job.id);
  if (existingTask) {
    existingTask.stop();
  }

  if (!cron.validate(job.schedule)) {
    console.error(`Invalid cron expression for job ${job.name}: ${job.schedule}`);
    return;
  }

  const task = cron.schedule(job.schedule, () => {
    executeJob(job, data);
  });

  scheduledTasks.set(job.id, task);
  job.status = 'queued';
  console.log(`Scheduled job: ${job.name} with schedule: ${job.schedule}`);
}

// Initialize: load jobs and schedule them
let jobsData = loadJobs();

// Reset daily stats if needed
if (jobsData.stats.lastResetDate !== new Date().toDateString()) {
  jobsData.stats.completedToday = 0;
  jobsData.stats.failedToday = 0;
  jobsData.stats.lastResetDate = new Date().toDateString();
  saveJobs(jobsData);
}

// Schedule all existing jobs
jobsData.jobs.forEach(job => scheduleJob(job, jobsData));

// API Routes

// Get all jobs
app.get('/api/jobs', (req, res) => {
  jobsData = loadJobs();
  res.json({
    jobs: jobsData.jobs,
    stats: {
      totalJobs: jobsData.jobs.length,
      runningJobs: jobsData.jobs.filter(j => j.status === 'running').length,
      completedToday: jobsData.stats.completedToday,
      failedToday: jobsData.stats.failedToday,
    }
  });
});

// Add a new job
app.post('/api/jobs', (req, res) => {
  const { name, description, schedule, command, tags } = req.body;

  if (!name || !schedule || !command) {
    return res.status(400).json({ error: 'Name, schedule, and command are required' });
  }

  if (!cron.validate(schedule)) {
    return res.status(400).json({ error: 'Invalid cron expression' });
  }

  const newJob: Job = {
    id: Date.now().toString(),
    name,
    description: description || '',
    schedule,
    command,
    status: 'queued',
    tags: tags || [],
    createdAt: new Date().toISOString(),
  };

  jobsData.jobs.push(newJob);
  saveJobs(jobsData);
  scheduleJob(newJob, jobsData);

  res.status(201).json(newJob);
});

// Delete a job
app.delete('/api/jobs/:id', (req, res) => {
  const { id } = req.params;

  const task = scheduledTasks.get(id);
  if (task) {
    task.stop();
    scheduledTasks.delete(id);
  }

  jobsData.jobs = jobsData.jobs.filter(j => j.id !== id);
  saveJobs(jobsData);

  res.json({ success: true });
});

// Run a job immediately
app.post('/api/jobs/:id/run', (req, res) => {
  const { id } = req.params;
  const job = jobsData.jobs.find(j => j.id === id);

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  executeJob(job, jobsData);
  res.json({ success: true, message: 'Job started' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Command Center API running on http://localhost:${PORT}`);
  console.log(`Loaded ${jobsData.jobs.length} jobs`);
});
