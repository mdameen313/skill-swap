import { motion } from 'framer-motion';
import { getSkillTagClass } from '../../lib/constants';
import { X } from 'lucide-react';

export default function Tag({ skill, removable = false, onRemove, delay = 0 }) {
  const tagClass = getSkillTagClass(skill);

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.2, delay }}
      className={`${tagClass} cursor-default select-none`}
    >
      {skill}
      {removable && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.(skill);
          }}
          className="ml-1 hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </motion.span>
  );
}
