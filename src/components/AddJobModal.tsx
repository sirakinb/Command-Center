import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Clock, Tag } from 'lucide-react';
import { useState } from 'react';
import styles from './AddJobModal.module.css';

interface AddJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (job: {
    name: string;
    description: string;
    schedule: string;
    tags: string[];
  }) => void;
}

const schedulePresets = [
  { label: 'Every minute', value: '* * * * *' },
  { label: 'Every 5 minutes', value: '*/5 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Every day at midnight', value: '0 0 * * *' },
  { label: 'Every day at 9am', value: '0 9 * * *' },
  { label: 'Every Monday', value: '0 0 * * 1' },
  { label: 'Every month', value: '0 0 1 * *' },
];

export function AddJobModal({ isOpen, onClose, onAdd }: AddJobModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [schedule, setSchedule] = useState('0 * * * *');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim().toLowerCase())) {
      setTags([...tags, tagInput.trim().toLowerCase()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && description.trim()) {
      onAdd({ name: name.trim(), description: description.trim(), schedule, tags });
      setName('');
      setDescription('');
      setSchedule('0 * * * *');
      setTags([]);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', bounce: 0.2 }}
          >
            <div className={styles.header}>
              <div className={styles.headerContent}>
                <div className={styles.headerIcon}>
                  <Plus size={20} />
                </div>
                <div>
                  <h2 className={styles.title}>NEW JOB</h2>
                  <span className={styles.subtitle}>Add to assembly line</span>
                </div>
              </div>
              <button className={styles.closeButton} onClick={onClose}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label}>JOB NAME</label>
                <input
                  type="text"
                  className={styles.input}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g., Database Backup"
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>DESCRIPTION</label>
                <textarea
                  className={styles.textarea}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What does this job do?"
                  rows={3}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  <Clock size={12} />
                  SCHEDULE (CRON)
                </label>
                <input
                  type="text"
                  className={styles.input}
                  value={schedule}
                  onChange={e => setSchedule(e.target.value)}
                  placeholder="* * * * *"
                />
                <div className={styles.presets}>
                  {schedulePresets.map(preset => (
                    <button
                      key={preset.value}
                      type="button"
                      className={`${styles.preset} ${schedule === preset.value ? styles.presetActive : ''}`}
                      onClick={() => setSchedule(preset.value)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  <Tag size={12} />
                  TAGS
                </label>
                <div className={styles.tagInput}>
                  <input
                    type="text"
                    className={styles.input}
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Add tag..."
                  />
                  <button type="button" className={styles.addTagButton} onClick={handleAddTag}>
                    <Plus size={16} />
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className={styles.tags}>
                    {tags.map(tag => (
                      <motion.span
                        key={tag}
                        className={styles.tag}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        {tag}
                        <button type="button" onClick={() => handleRemoveTag(tag)}>
                          <X size={12} />
                        </button>
                      </motion.span>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.actions}>
                <button type="button" className={styles.cancelButton} onClick={onClose}>
                  CANCEL
                </button>
                <motion.button
                  type="submit"
                  className={styles.submitButton}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus size={16} />
                  ADD TO LINE
                </motion.button>
              </div>
            </form>

            {/* Corner accents */}
            <div className={styles.corner} data-position="top-left" />
            <div className={styles.corner} data-position="top-right" />
            <div className={styles.corner} data-position="bottom-left" />
            <div className={styles.corner} data-position="bottom-right" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
