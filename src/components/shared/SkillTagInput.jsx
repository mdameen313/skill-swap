import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search } from 'lucide-react';
import Tag from '../ui/Tag';
import { ALL_SKILLS, getSkillCategory, SKILL_CATEGORIES } from '../../lib/constants';

export default function SkillTagInput({ value = [], onChange, placeholder = 'Type a skill and press Enter...' }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const suggestions = query.length > 0
    ? ALL_SKILLS.filter(
        s => s.toLowerCase().includes(query.toLowerCase()) && !value.includes(s)
      ).slice(0, 8)
    : [];

  const presetSuggestions = ALL_SKILLS.filter(s => !value.includes(s)).slice(0, 12);

  function addSkill(skill) {
    if (skill && !value.includes(skill)) {
      onChange([...value, skill]);
    }
    setQuery('');
  }

  function removeSkill(skill) {
    onChange(value.filter(s => s !== skill));
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      addSkill(query.trim());
    }
    if (e.key === 'Backspace' && !query && value.length > 0) {
      removeSkill(value[value.length - 1]);
    }
  }

  return (
    <div className="space-y-3">
      <div
        className={`input-field flex flex-wrap gap-2 items-center min-h-[48px] cursor-text transition-all ${
          focused ? 'border-indigo-500/50 ring-2 ring-indigo-500/20' : ''
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        <AnimatePresence>
          {value.map((skill, i) => (
            <Tag key={skill} skill={skill} removable onRemove={removeSkill} delay={i * 0.05} />
          ))}
        </AnimatePresence>
        <div className="relative flex-1 min-w-[120px]">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            placeholder={value.length === 0 ? placeholder : 'Add more...'}
            className="bg-transparent border-none outline-none text-white placeholder-gray-500 w-full text-sm"
          />
        </div>
      </div>

      {/* Dropdown suggestions */}
      <AnimatePresence>
        {focused && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-card p-2 space-y-0.5 max-h-48 overflow-y-auto"
          >
            {suggestions.map(skill => (
              <button
                key={skill}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => addSkill(skill)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2"
              >
                <Search size={14} className="text-muted" />
                {skill}
                <span className="ml-auto text-xs text-muted capitalize">
                  {getSkillCategory(skill)}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preset chips */}
      {value.length === 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted font-medium">Popular skills:</p>
          <div className="flex flex-wrap gap-2">
            {presetSuggestions.map((skill, i) => (
              <motion.button
                key={skill}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => addSkill(skill)}
                className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-muted border border-white/10 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all"
              >
                + {skill}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
