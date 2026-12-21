import styles from './GlareHover.module.css'

export default function GlareHover({ children, className = '' }) {
  return (
    <div className={`${styles.glare} ${className}`}>
      {children}
    </div>
  )
}
