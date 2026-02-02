import { useState, useCallback, useEffect } from 'react';
import type { Job, JobStatus, SystemStats } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const initialStats: SystemStats = {
  totalJobs: 0,
  runningJobs: 0,
  completedToday: 0,
  failedToday: 0,
  uptime: 0,
  cpuUsage: 0,
  memoryUsage: 0,
};

export const useStore = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<SystemStats>(initialStats);
  const [loading, setLoading] = useState(true);

  // Fetch jobs from API
  const fetchJobs = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/jobs`);
      const data = await response.json();

      // Transform API jobs to match frontend Job type
      const transformedJobs: Job[] = data.jobs.map((job: any) => ({
        ...job,
        createdAt: new Date(job.createdAt),
        lastRun: job.lastRun ? new Date(job.lastRun) : undefined,
        nextRun: job.nextRun ? new Date(job.nextRun) : undefined,
      }));

      setJobs(transformedJobs);
      setStats(prev => ({
        ...prev,
        totalJobs: data.stats.totalJobs,
        runningJobs: data.stats.runningJobs,
        completedToday: data.stats.completedToday,
        failedToday: data.stats.failedToday,
      }));
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll for updates every 5 seconds
  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 5000);
    return () => clearInterval(interval);
  }, [fetchJobs]);

  const addJob = useCallback(async (jobData: Omit<Job, 'id' | 'createdAt' | 'status'> & { command?: string }) => {
    try {
      const response = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: jobData.name,
          description: jobData.description,
          schedule: jobData.schedule,
          command: jobData.command || `echo "Running ${jobData.name}"`,
          tags: jobData.tags,
        }),
      });

      if (response.ok) {
        await fetchJobs();
      }
    } catch (error) {
      console.error('Failed to add job:', error);
    }
  }, [fetchJobs]);

  const updateJobStatus = useCallback((id: string, status: JobStatus) => {
    setJobs(prev => prev.map(job =>
      job.id === id ? { ...job, status, lastRun: status === 'running' ? new Date() : job.lastRun } : job
    ));
  }, []);

  const deleteJob = useCallback(async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/jobs/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchJobs();
      }
    } catch (error) {
      console.error('Failed to delete job:', error);
    }
  }, [fetchJobs]);

  const runJob = useCallback(async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/jobs/${id}/run`, {
        method: 'POST',
      });

      if (response.ok) {
        // Immediately update local state to show running
        setJobs(prev => prev.map(job =>
          job.id === id ? { ...job, status: 'running' as JobStatus, lastRun: new Date() } : job
        ));
        setStats(prev => ({ ...prev, runningJobs: prev.runningJobs + 1 }));

        // Poll more frequently for a bit to catch completion
        setTimeout(fetchJobs, 1000);
        setTimeout(fetchJobs, 3000);
        setTimeout(fetchJobs, 5000);
      }
    } catch (error) {
      console.error('Failed to run job:', error);
    }
  }, [fetchJobs]);

  return { jobs, stats, addJob, updateJobStatus, deleteJob, runJob, loading };
};
