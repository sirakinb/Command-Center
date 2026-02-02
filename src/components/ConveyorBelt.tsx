import { motion, AnimatePresence } from 'motion/react';
import { Play, CheckCircle2, XCircle, Clock, MoreVertical, Trash2, RotateCcw } from 'lucide-react';
import type { Job, JobStatus } from '../types';
import { formatDistanceToNow, format } from 'date-fns';
import styles from './ConveyorBelt.module.css';
import { useState } from 'react';

interface ConveyorBeltProps {
  jobs: Job[];
  onRunJob: (id: string) => void;
  onDeleteJob: (id: string) => void;
}

const statusConfig: Record<JobStatus, { icon: typeof Play; color: string; label: string }> = {
  queued: { icon: Clock, color: 'var(--status-queued)', label: 'QUEUED' },
  running: { icon: Play, color: 'var(--status-running)', label: 'RUNNING' },
  completed: { icon: CheckCircle2, color: 'var(--status-completed)', label: 'COMPLETED' },
  failed: { icon: XCircle, color: 'var(--status-failed)', label: 'FAILED' },
};

export function ConveyorBelt({ jobs, onRunJob, onDeleteJob }: ConveyorBeltProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const sortedJobs = [...jobs].sort((a, b) => {
    const order: Record<JobStatus, number> = { running: 0, queued: 1, failed: 2, completed: 3 };
    return order[a.status] - order[b.status];
  });

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
    >
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2 className={styles.title}>ASSEMBLY LINE</h2>
          <span className={styles.count}>{jobs.length} JOBS</span>
        </div>
        <div className={styles.conveyorIndicator}>
          <motion.div
            className={styles.conveyorDot}
            animate={{ x: [0, 100, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />
          <div className={styles.conveyorTrack} />
        </div>
      </div>

      <div className={styles.beltContainer}>
        {/* Conveyor belt rails */}
        <div className={styles.railTop} />
        <div className={styles.railBottom} />

        {/* Animated belt pattern */}
        <div className={styles.beltPattern}>
          <motion.div
            className={styles.beltStripes}
            animate={{ x: [0, -40] }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* Jobs on the belt */}
        <div className={styles.jobsTrack}>
          <AnimatePresence mode="popLayout">
            {sortedJobs.map((job, index) => {
              const config = statusConfig[job.status];
              const StatusIcon = config.icon;

              return (
                <motion.div
                  key={job.id}
                  className={styles.jobCard}
                  layout
                  initial={{ opacity: 0, x: 100, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -100, scale: 0.8 }}
                  transition={{
                    layout: { duration: 0.5, type: 'spring', bounce: 0.2 },
                    opacity: { duration: 0.3 },
                  }}
                  style={{
                    '--job-color': config.color,
                    zIndex: sortedJobs.length - index,
                  } as React.CSSProperties}
                >
                  <div className={styles.jobStatus}>
                    <div className={styles.statusLight}>
                      {job.status === 'running' && (
                        <motion.div
                          className={styles.statusPulse}
                          animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0, 0.8] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                      )}
                      <StatusIcon size={16} />
                    </div>
                    <span className={styles.statusLabel}>{config.label}</span>
                  </div>

                  <div className={styles.jobInfo}>
                    <h3 className={styles.jobName}>{job.name}</h3>
                    <p className={styles.jobDescription}>{job.description}</p>
                    <div className={styles.jobMeta}>
                      <span className={styles.schedule}>
                        <Clock size={12} />
                        {job.schedule}
                      </span>
                      {job.nextRun && (
                        <span className={styles.nextRun}>
                          Next: {format(new Date(job.nextRun), 'MMM d, h:mm a')}
                        </span>
                      )}
                      {job.lastRun && (
                        <span className={styles.lastRun}>
                          Last: {formatDistanceToNow(job.lastRun, { addSuffix: true })}
                        </span>
                      )}
                      {job.duration !== undefined && job.duration > 0 && (
                        <span className={styles.duration}>{job.duration}s</span>
                      )}
                    </div>
                    <div className={styles.tags}>
                      {job.tags.map(tag => (
                        <span key={tag} className={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  </div>

                  <div className={styles.jobActions}>
                    {job.status !== 'running' && (
                      <motion.button
                        className={styles.runButton}
                        onClick={() => onRunJob(job.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Play size={14} />
                        RUN
                      </motion.button>
                    )}
                    {job.status === 'running' && (
                      <div className={styles.progressBar}>
                        <motion.div
                          className={styles.progressFill}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 5, ease: 'linear' }}
                        />
                      </div>
                    )}
                    <div className={styles.menuContainer}>
                      <button
                        className={styles.menuButton}
                        onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                      >
                        <MoreVertical size={16} />
                      </button>
                      <AnimatePresence>
                        {activeMenu === job.id && (
                          <motion.div
                            className={styles.menu}
                            initial={{ opacity: 0, scale: 0.9, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: -10 }}
                          >
                            <button onClick={() => { onRunJob(job.id); setActiveMenu(null); }}>
                              <RotateCcw size={14} />
                              Re-run Job
                            </button>
                            <button
                              className={styles.deleteOption}
                              onClick={() => { onDeleteJob(job.id); setActiveMenu(null); }}
                            >
                              <Trash2 size={14} />
                              Delete Job
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Mechanical connectors */}
                  <div className={styles.connector} data-position="left" />
                  <div className={styles.connector} data-position="right" />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Belt wheels */}
        <motion.div
          className={styles.wheel}
          data-position="left"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <div className={styles.wheelSpoke} />
          <div className={styles.wheelSpoke} data-angle="60" />
          <div className={styles.wheelSpoke} data-angle="120" />
        </motion.div>
        <motion.div
          className={styles.wheel}
          data-position="right"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <div className={styles.wheelSpoke} />
          <div className={styles.wheelSpoke} data-angle="60" />
          <div className={styles.wheelSpoke} data-angle="120" />
        </motion.div>
      </div>
    </motion.div>
  );
}
