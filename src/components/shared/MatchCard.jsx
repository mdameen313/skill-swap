import { motion } from 'framer-motion';
import Card from '../ui/Card';
import Tag from '../ui/Tag';
import MatchDial from '../ui/MatchDial';
import Button from '../ui/Button';
import { MessageSquare, ArrowRight } from 'lucide-react';

function Avatar({ name, size = 48 }) {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';
  
  return (
    <div
      className="rounded-full flex items-center justify-center font-bold text-white relative"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 opacity-80" />
      <div className="absolute -inset-0.5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 opacity-40 blur-sm" />
      <span className="relative z-10 text-sm">{initials}</span>
    </div>
  );
}

export default function MatchCard({ match, onRequest, index = 0, loading = false }) {
  const { user, score, explanation, overlapping_skills = [], teach_skills = [] } = match;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1, ease: 'easeOut' }}
    >
      <Card hover className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} />
            <div>
              <h3 className="font-semibold text-white">{user?.name || 'Student'}</h3>
              <p className="text-xs text-muted">
                {user?.year} · {user?.branch}
              </p>
            </div>
          </div>
          <MatchDial score={score || 0} size={64} />
        </div>

        {/* Overlapping skills */}
        <div className="flex flex-wrap gap-1.5">
          {(overlapping_skills.length > 0 ? overlapping_skills : teach_skills || []).slice(0, 5).map((skill, i) => (
            <Tag key={skill} skill={skill} delay={i * 0.05} />
          ))}
        </div>

        {/* AI Explanation */}
        {explanation && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
            <MessageSquare size={14} className="text-indigo-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-400 italic leading-relaxed">{explanation}</p>
          </div>
        )}

        <Button
          variant="primary"
          className="w-full text-sm"
          onClick={() => onRequest?.(match)}
          loading={loading}
        >
          Request Session
          <ArrowRight size={16} />
        </Button>
      </Card>
    </motion.div>
  );
}
