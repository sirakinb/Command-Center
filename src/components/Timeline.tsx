import { motion } from 'motion/react';
import { Clock, CheckCircle2, XCircle, Play } from 'lucide-react';
import type { Job } from '../types';
import { formatDistanceToNow } from 'date-fns';
import styles from './Timeline.module.css';

interface TimelineProps {
  jobs: Job[];
}

export function Timeline({ jobs }: TimelineProps) {
  // Get recent activity (last runs sorted by time)
  const recentActivity = jobs
    .filter(job => job.lastRun)
    .sort((a, b) => (b.lastRun?.getTime() || 0) - (a.lastRun?.getTime() || 0))
    .slice(0, 8);

  const getStatusIcon = (status: Job['status']) => {
    switch (status) {
      case 'running': return Play;
      case 'completed': return CheckCircle2;
      case 'failed': return XCircle;
      default: return Clock;
    }
  };

  const getStatusColor = (status: Job['status']) => {
    switch (status) {
      case 'running': return 'var(--status-running)';
      case 'completed': return 'var(--status-completed)';
      case 'failed': return 'var(--status-failed)';
      default: return 'var(--status-queued)';
    }
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.5 }}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>ACTIVITY LOG</h2>
        <div className={styles.liveBadge}>
          <span className={styles.liveDot} />
          LIVE
        </div>
      </div>

      <div className={styles.timeline}>
        {recentActivity.map((job, index) => {
          const StatusIcon = getStatusIcon(job.status);
          const color = getStatusColor(job.status);

          return (
            <motion.div
              key={`${job.id}-${job.lastRun?.getTime()}`}
              className={styles.event}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.05 }}
              style={{ '--event-color': color } as React.CSSProperties}
            >
              <div className={styles.eventLine}>
                <div className={styles.eventDot}>
                  <StatusIcon size={12} />
                </div>
                {index < recentActivity.length - 1 && <div className={styles.eventConnector} />}
              </div>
              <div className={styles.eventContent}>
                <div className={styles.eventHeader}>
                  <span className={styles.eventName}>{job.name}</span>
                  <span className={styles.eventTime}>
                    {job.lastRun && formatDistanceToNow(job.lastRun, { addSuffix: true })}
                  </span>
                </div>
                <div className={styles.eventMeta}>
                  <span className={styles.eventStatus}>{job.status.toUpperCase()}</span>
                  {job.duration !== undefined && job.duration > 0 && (
                    <span className={styles.eventDuration}>{job.duration}s</span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className={styles.footer}>
        <div className={styles.footerLine} />
        <span className={styles.footerText}>END OF LOG</span>
        <div className={styles.footerLine} />
      </div>
    </motion.div>
  );
}
