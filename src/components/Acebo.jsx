import { motion } from 'framer-motion'

export default function Acebo({ className = '', lado = 1 }) {
  return (
    <motion.svg className={`acebo ${className}`} viewBox="0 0 80 60" aria-hidden="true"
      style={{ scaleX: lado }}
      animate={{ rotate: [0, 4, -3, 0] }} transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}>
      <path d="M40 34C30 30 22 18 6 20c6 4 4 9 9 10-4 3-2 8 3 8 0 4 4 6 8 4 4 3 9 0 14-8z" fill="#1F7A45" />
      <path d="M40 34C48 24 58 14 74 12c-5 5-2 9-7 11 4 3 1 8-4 8 0 4-5 6-8 3-4 3-9 1-15 0z" fill="#2E9658" />
      <path d="M40 34 12 23M40 34 68 15" stroke="#145C33" strokeWidth="1.4" fill="none" />
      <circle cx="38" cy="38" r="6" fill="#E2463A" /><circle cx="47" cy="40" r="5.5" fill="#C9302C" /><circle cx="42" cy="47" r="5.5" fill="#E2463A" />
      <circle cx="36" cy="36" r="1.8" fill="#fff" opacity=".7" /><circle cx="45.5" cy="38" r="1.5" fill="#fff" opacity=".6" />
    </motion.svg>
  )
}
