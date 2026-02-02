import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { Header } from './components/Header';
import { StatsPanel } from './components/StatsPanel';
import { ConveyorBelt } from './components/ConveyorBelt';
import { Timeline } from './components/Timeline';
import { AddJobModal } from './components/AddJobModal';
import { useStore } from './store';
import styles from './App.module.css';

function App() {
  const { jobs, stats, addJob, runJob, deleteJob } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className={styles.app}>
      {/* Atmospheric effects */}
      <div className="noise-overlay" />
      <div className="scanline" />

      {/* Background grid */}
      <div className={styles.gridBackground} />

      <Header stats={stats} />

      <main className={styles.main}>
        <div className={styles.content}>
          <div className={styles.topSection}>
            <StatsPanel stats={stats} />

            <motion.button
              className={styles.addButton}
              onClick={() => setIsModalOpen(true)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ delay: 0.3 }}
            >
              <div className={styles.addButtonIcon}>
                <Plus size={24} />
              </div>
              <div className={styles.addButtonText}>
                <span className={styles.addButtonTitle}>ADD NEW JOB</span>
                <span className={styles.addButtonSubtitle}>Schedule automation task</span>
              </div>
              <div className={styles.addButtonCorner} data-position="top-right" />
              <div className={styles.addButtonCorner} data-position="bottom-left" />
            </motion.button>
          </div>

          <div className={styles.bottomSection}>
            <ConveyorBelt
              jobs={jobs}
              onRunJob={runJob}
              onDeleteJob={deleteJob}
            />
            <Timeline jobs={jobs} />
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <span className={styles.footerBrand}>COMMAND CENTER v1.0</span>
          <div className={styles.footerDivider} />
          <span className={styles.footerStatus}>ALL SYSTEMS NOMINAL</span>
        </div>
      </footer>

      <AddJobModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={addJob}
      />
    </div>
  );
}

export default App;
