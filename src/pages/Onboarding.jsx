import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import SkillTagInput from '../components/shared/SkillTagInput';
import { YEARS, BRANCHES, getSkillCategory } from '../lib/constants';
import { api } from '../lib/api';
import { supabase } from '../lib/supabase';
import { User, BookOpen, GraduationCap, ArrowRight, ArrowLeft, Check, Award } from 'lucide-react';

const modes = [
  { id: 'find', title: 'Find Skills', description: 'Discover what others can teach you', icon: GraduationCap },
  { id: 'teach', title: 'Teach Skills', description: 'Share your expertise with others', icon: Award },
];

const findSteps = [
  { id: 1, title: 'Tell us about yourself', icon: User },
  { id: 2, title: 'What do you know?', icon: BookOpen },
  { id: 3, title: 'What do you want to learn?', icon: GraduationCap },
];

const teachSteps = [
  { id: 1, title: 'Tell us about yourself', icon: User },
  { id: 2, title: 'What can you teach?', icon: BookOpen },
  { id: 3, title: 'Share your social profiles', icon: Award },
];

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction < 0 ? 300 : -300, opacity: 0 }),
};

export default function Onboarding() {
  const [mode, setMode] = useState(null);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, session, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const steps = mode === 'teach' ? teachSteps : findSteps;

  const [formData, setFormData] = useState({
    name: '',
    year: '',
    branch: '',
    teachSkills: [],
    learnSkills: [],
    knowSkills: [],
    linkedIn: '',
    github: '',
  });

  const canProceed = () => {
    switch (step) {
      case 1: return formData.name && formData.year && formData.branch;
      case 2: 
        if (mode === 'teach') return formData.teachSkills.length > 0;
        return formData.knowSkills.length > 0;
      case 3: 
        if (mode === 'teach') return formData.linkedIn || formData.github;
        return formData.learnSkills.length > 0;
      default: return false;
    }
  };

  const goNext = () => {
    if (step < 3) {
      setDirection(1);
      setStep(s => s + 1);
    } else {
      handleComplete();
    }
  };

  const goPrev = () => {
    if (step > 1) {
      setDirection(-1);
      setStep(s => s - 1);
    }
  };

  async function handleComplete() {
    setLoading(true);
    setError('');

    try {
      // Save profile to Supabase directly
      const { error: upsertError } = await supabase.from('users').upsert({
        id: user.id,
        name: formData.name,
        year: formData.year,
        branch: formData.branch,
        credibility_score: 0,
        linkedin: formData.linkedIn || null,
        github: formData.github || null,
      });
      if (upsertError) throw upsertError;

      // Prepare skills
      const skills = [
        ...(formData.knowSkills?.length > 0 ? formData.knowSkills.map(s => ({
          user_id: user.id,
          skill_name: s,
          category: getSkillCategory(s),
          type: 'teach',
        })) : []),
        ...(formData.teachSkills?.length > 0 ? formData.teachSkills.map(s => ({
          user_id: user.id,
          skill_name: s,
          category: getSkillCategory(s),
          type: 'teach',
        })) : []),
        ...(formData.learnSkills?.length > 0 ? formData.learnSkills.map(s => ({
          user_id: user.id,
          skill_name: s,
          category: getSkillCategory(s),
          type: 'learn',
        })) : []),
      ];

      if (skills.length > 0) {
        const { error: skillsError } = await supabase.from('skills').insert(skills);
        if (skillsError) throw skillsError;
      }

      // Try to trigger backend embedding generation (non-blocking)
      try {
        await api.onboard({
          user_id: user.id,
          name: formData.name,
          year: formData.year,
          branch: formData.branch,
          know_skills: formData.knowSkills || [],
          teach_skills: formData.teachSkills || [],
          learn_skills: formData.learnSkills || [],
        }, session?.access_token);
      } catch (e) {
        // Backend may not be running yet, that's OK
        console.log('Backend embedding generation skipped:', e.message);
      }

      await refreshProfile();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  }

  // Mode selection screen
  if (!mode) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative">
        <div className="absolute inset-0 bg-gradient-radial" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-500/8 rounded-full blur-[120px]" />

        <div className="w-full max-w-lg relative z-10">
          <div className="glass-card p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">What's your goal?</h2>
              <p className="text-muted">Choose how you want to use SkillSwap</p>
            </div>

            <div className="space-y-4">
              {modes.map((m) => {
                const Icon = m.icon;
                return (
                  <motion.button
                    key={m.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setMode(m.id);
                      setStep(1);
                    }}
                    className="w-full p-6 rounded-xl border-2 border-white/10 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all text-left"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 flex-shrink-0">
                        <Icon className="w-6 h-6 text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{m.title}</h3>
                        <p className="text-sm text-muted mt-1">{m.description}</p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <div className="absolute inset-0 bg-gradient-radial" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-500/8 rounded-full blur-[120px]" />

      <div className="w-full max-w-lg relative z-10">
        {/* Progress dots */}
        <div className="flex justify-center gap-3 mb-8">
          {steps.map(({ id }) => (
            <motion.div
              key={id}
              className={`h-2 rounded-full transition-all duration-500 ${
                id === step
                  ? 'w-8 bg-indigo-500'
                  : id < step
                  ? 'w-2 bg-indigo-500/60'
                  : 'w-2 bg-white/20'
              }`}
              layout
            />
          ))}
        </div>

        {/* Step card */}
        <div className="glass-card p-8 min-h-[400px] flex flex-col">
          {/* Step header */}
          <div className="flex items-center gap-3 mb-6">
            {(() => {
              const StepIcon = steps[step - 1].icon;
              return (
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <StepIcon className="w-5 h-5 text-indigo-400" />
                </div>
              );
            })()}
            <div>
              <p className="text-xs text-muted font-medium">Step {step} of 3</p>
              <h2 className="text-xl font-bold">{steps[step - 1].title}</h2>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 mb-4"
            >
              {error}
            </motion.div>
          )}

          {/* Animated step content */}
          <div className="flex-1 relative overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="space-y-4"
              >
                {step === 1 && (
                  <>
                    <Input
                      label="Full Name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                    />
                    <Select
                      label="Year"
                      options={YEARS}
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    />
                    <Select
                      label="Branch"
                      options={BRANCHES}
                      value={formData.branch}
                      onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    />
                  </>
                )}

                {step === 2 && mode === 'find' && (
                  <div className="space-y-3">
                    <p className="text-sm text-muted">
                      What skills do you already know? This helps us find better matches for what you want to learn.
                    </p>
                    <SkillTagInput
                      value={formData.knowSkills}
                      onChange={(skills) => setFormData({ ...formData, knowSkills: skills })}
                      placeholder="e.g., React, JavaScript, UI Design..."
                    />
                  </div>
                )}

                {step === 2 && mode === 'teach' && (
                  <div className="space-y-3">
                    <p className="text-sm text-muted">
                      Add skills you can teach others. Type and press Enter, or click suggestions.
                    </p>
                    <SkillTagInput
                      value={formData.teachSkills}
                      onChange={(skills) => setFormData({ ...formData, teachSkills: skills })}
                      placeholder="e.g., React, Python, UI/UX Design..."
                    />
                  </div>
                )}

                {step === 3 && mode === 'find' && (
                  <div className="space-y-3">
                    <p className="text-sm text-muted">
                      What skills do you want to learn? We'll find the best matches for you.
                    </p>
                    <SkillTagInput
                      value={formData.learnSkills}
                      onChange={(skills) => setFormData({ ...formData, learnSkills: skills })}
                      placeholder="e.g., Machine Learning, Figma..."
                    />
                  </div>
                )}

                {step === 3 && mode === 'teach' && (
                  <div className="space-y-4">
                    <p className="text-sm text-muted">
                      Share your social profiles so students can learn more about you and connect.
                    </p>
                    <Input
                      label="LinkedIn URL"
                      type="url"
                      value={formData.linkedIn}
                      onChange={(e) => setFormData({ ...formData, linkedIn: e.target.value })}
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                    <Input
                      label="GitHub URL"
                      type="url"
                      value={formData.github}
                      onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                      placeholder="https://github.com/in/yourprofile"
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-white/5">
            <Button
              variant="ghost"
              onClick={() => {
                if (step === 1) {
                  setMode(null);
                } else {
                  goPrev();
                }
              }}
              className={step === 1 ? '' : ''}
            >
              <ArrowLeft size={16} />
              {step === 1 ? 'Change Mode' : 'Back'}
            </Button>
            <Button
              onClick={goNext}
              disabled={!canProceed()}
              loading={loading}
            >
              {step === 3 ? (
                <>
                  Complete Setup
                  <Check size={16} />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
