import { motion, useReducedMotion } from 'framer-motion'

export default function SplitText({
  text,
  className,
  as: Tag = 'span',
  delay = 0,
  stagger = 0.032,
}) {
  const reduced = useReducedMotion()
  const words = text.split(' ')

  if (reduced) {
    return <Tag className={className}>{text}</Tag>
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, wIndex) => (
        <span
          key={`${word}-${wIndex}`}
          style={{ display: 'inline-block', whiteSpace: 'pre', overflow: 'hidden', verticalAlign: 'bottom' }}
          aria-hidden="true"
        >
          <motion.span
            style={{ display: 'inline-block', willChange: 'transform, opacity' }}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.55,
              delay: delay + wIndex * stagger * 2.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
          {wIndex < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}
