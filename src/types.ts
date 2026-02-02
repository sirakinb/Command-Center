export type JobStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface Job {
  id: string;
  name: string;
  description: string;
  schedule: string; // cron expression
  status: JobStatus;
  lastRun?: Date;
  nextRun?: Date;
  duration?: number; // in seconds
  output?: string;
  createdAt: Date;
  tags: string[];
}

export interface SystemStats {
  totalJobs: number;
  runningJobs: number;
  completedToday: number;
  failedToday: number;
  uptime: number; // in seconds
  cpuUsage: number; // percentage
  memoryUsage: number; // percentage
}
