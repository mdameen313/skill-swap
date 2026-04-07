import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = false, gradient = false, ...props }) {
  const Component = hover ? motion.div : 'div';
  const hoverProps = hover ? {
    whileHover: { y: -4, transition: { duration: 0.2 } },
  } : {};

  return (
    <Component
      className={`
        ${gradient ? 'gradient-border' : 'glass-card'}
        ${hover ? 'glass-card-hover' : ''}
        p-6 ${className}
      `}
      {...hoverProps}
      {...props}
    >
      {children}
    </Component>
  );
}
