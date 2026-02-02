import { motion } from 'motion/react';
import { Layers, Play, CheckCircle2, XCircle } from 'lucide-react';
import type { SystemStats } from '../types';
import styles from './StatsPanel.module.css';

interface StatsPanelProps {
  stats: SystemStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const statItems = [
    {
      icon: Layers,
      label: 'TOTAL JOBS',
      value: stats.totalJobs,
      color: 'var(--text-primary)',
    },
    {
      icon: Play,
      label: 'RUNNING',
      value: stats.runningJobs,
      color: 'var(--status-running)',
      glow: 'var(--status-running-glow)',
    },
    {
      icon: CheckCircle2,
      label: 'COMPLETED TODAY',
      value: stats.completedToday,
      color: 'var(--status-completed)',
      glow: 'var(--status-completed-glow)',
    },
    {
      icon: XCircle,
      label: 'FAILED TODAY',
      value: stats.failedToday,
      color: 'var(--status-failed)',
      glow: 'var(--status-failed-glow)',
    },
  ];

  return (
    <motion.div
      className={styles.panel}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6 }}
    >
      <div className={styles.panelHeader}>
        <div className={styles.cornerBracket} data-position="top-left" />
        <div className={styles.cornerBracket} data-position="top-right" />
        <h2 className={styles.panelTitle}>SYSTEM METRICS</h2>
        <div className={styles.panelHeaderLine} />
      </div>

      <div className={styles.statsGrid}>
        {statItems.map((item, index) => (
          <motion.div
            key={item.label}
            className={styles.statCard}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            style={{
              '--stat-color': item.color,
              '--stat-glow': item.glow || 'transparent',
            } as React.CSSProperties}
          >
            <div className={styles.statIcon}>
              <item.icon size={20} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statLabel}>{item.label}</span>
              <motion.span
                className={styles.statValue}
                key={item.value}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                {item.value}
              </motion.span>
            </div>
            <div className={styles.statGauge}>
              <svg viewBox="0 0 36 36">
                <circle
                  className={styles.gaugeBg}
                  cx="18"
                  cy="18"
                  r="16"
                  fill="none"
                  strokeWidth="2"
                />
                <motion.circle
                  className={styles.gaugeFill}
                  cx="18"
                  cy="18"
                  r="16"
                  fill="none"
                  strokeWidth="2"
                  strokeDasharray="100"
                  initial={{ strokeDashoffset: 100 }}
                  animate={{ strokeDashoffset: 100 - (item.value / stats.totalJobs) * 100 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                />
              </svg>
            </div>
          </motion.div>
        ))}
      </div>

      <div className={styles.panelFooter}>
        <div className={styles.cornerBracket} data-position="bottom-left" />
        <div className={styles.cornerBracket} data-position="bottom-right" />
      </div>
    </motion.div>
  );
}
