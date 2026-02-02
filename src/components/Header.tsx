import { motion } from 'motion/react';
import { Activity, Cpu, HardDrive, Zap } from 'lucide-react';
import type { SystemStats } from '../types';
import styles from './Header.module.css';

interface HeaderProps {
  stats: SystemStats;
}

export function Header({ stats }: HeaderProps) {
  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    return `${days}d ${hours}h`;
  };

  return (
    <motion.header
      className={styles.header}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.logoSection}>
        <div className={styles.logoMark}>
          <motion.div
            className={styles.logoGear}
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
          </motion.div>
        </div>
        <div className={styles.logoText}>
          <h1 className={styles.title}>COMMAND CENTER</h1>
          <span className={styles.subtitle}>AUTOMATION CONTROL SYSTEM</span>
        </div>
      </div>

      <div className={styles.statusBar}>
        <motion.div
          className={styles.statusIndicator}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className={styles.pulsingDot} />
          <span>SYSTEM ONLINE</span>
        </motion.div>

        <div className={styles.divider} />

        <div className={styles.metrics}>
          <motion.div
            className={styles.metric}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Activity size={14} />
            <span className={styles.metricLabel}>UPTIME</span>
            <span className={styles.metricValue}>{formatUptime(stats.uptime)}</span>
          </motion.div>

          <motion.div
            className={styles.metric}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Cpu size={14} />
            <span className={styles.metricLabel}>CPU</span>
            <span className={styles.metricValue}>{stats.cpuUsage}%</span>
            <div className={styles.miniBar}>
              <motion.div
                className={styles.miniBarFill}
                initial={{ width: 0 }}
                animate={{ width: `${stats.cpuUsage}%` }}
                transition={{ delay: 0.8, duration: 0.6 }}
              />
            </div>
          </motion.div>

          <motion.div
            className={styles.metric}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <HardDrive size={14} />
            <span className={styles.metricLabel}>MEM</span>
            <span className={styles.metricValue}>{stats.memoryUsage}%</span>
            <div className={styles.miniBar}>
              <motion.div
                className={styles.miniBarFill}
                style={{ background: stats.memoryUsage > 80 ? 'var(--status-failed)' : undefined }}
                initial={{ width: 0 }}
                animate={{ width: `${stats.memoryUsage}%` }}
                transition={{ delay: 0.9, duration: 0.6 }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        className={styles.powerIndicator}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <Zap size={18} />
        <span>{stats.runningJobs} ACTIVE</span>
      </motion.div>
    </motion.header>
  );
}
