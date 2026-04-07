import { motion } from 'framer-motion';
import { BookOpen, Sparkles } from 'lucide-react';

export default function EmptyState({ 
  icon: Icon = BookOpen, 
  title = 'Nothing here yet', 
  description = 'Check back later for updates.',
  action,
  actionLabel 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-muted max-w-sm mb-6">{description}</p>
      {action && (
        <button onClick={action} className="btn-primary text-sm">
          <Sparkles size={16} />
          {actionLabel || 'Get Started'}
        </button>
      )}
    </motion.div>
  );
}
