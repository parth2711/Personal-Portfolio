import { motion } from 'framer-motion'
import styles from './PillNav.module.css'

export default function PillNav({ items, activeId, onSelect }) {
  return (
    <nav className={styles.nav} aria-label="Section navigation">
      {items.map((item) => {
        const isActive = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            className={isActive ? styles.pillActive : styles.pill}
            onClick={() => onSelect(item.id)}
            aria-current={isActive ? 'location' : undefined}
          >
            {isActive && (
              <motion.span
                layoutId="night-pill-indicator"
                className={styles.indicator}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            )}
            <span className={styles.label}>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
