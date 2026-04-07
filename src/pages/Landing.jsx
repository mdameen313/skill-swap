import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Users, Target, Award, Sparkles } from 'lucide-react';
import Button from '../components/ui/Button';

const floatingSkills = [
  { label: 'React', x: '10%', y: '20%', delay: 0, cat: 'dev' },
  { label: 'Figma', x: '75%', y: '15%', delay: 0.5, cat: 'design' },
  { label: 'Python', x: '85%', y: '45%', delay: 1, cat: 'dev' },
  { label: 'Leadership', x: '5%', y: '60%', delay: 1.5, cat: 'soft' },
  { label: 'Data Science', x: '60%', y: '70%', delay: 2, cat: 'data' },
  { label: 'UI/UX', x: '25%', y: '80%', delay: 0.8, cat: 'design' },
  { label: 'Node.js', x: '45%', y: '10%', delay: 1.2, cat: 'dev' },
  { label: 'Statistics', x: '90%', y: '75%', delay: 1.8, cat: 'data' },
  { label: 'Public Speaking', x: '15%', y: '40%', delay: 0.3, cat: 'soft' },
  { label: 'TypeScript', x: '70%', y: '35%', delay: 2.2, cat: 'dev' },
];

const catColors = {
  dev: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  design: 'bg-purple-500/15 text-purple-300 border-purple-500/25',
  data: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  soft: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
};

const marqueeSkills = [
  'React', 'Machine Learning', 'Figma', 'Public Speaking', 'Python', 'UI/UX Design',
  'Node.js', 'Data Science', 'Leadership', 'TypeScript', 'Flutter', 'Resume Building',
  'Docker', 'Deep Learning', 'Blender', 'Interview Prep', 'PostgreSQL', 'Communication',
];

const features = [
  {
    icon: Target,
    title: 'AI-Powered Matching',
    description: 'Our Gemini-powered engine finds students whose teaching skills match exactly what you want to learn.',
  },
  {
    icon: Users,
    title: 'Peer-to-Peer Exchange',
    description: 'No teachers, no courses. Just students helping students — the way learning was meant to be.',
  },
  {
    icon: Award,
    title: 'Build Credibility',
    description: 'Earn credibility points for every session. Top contributors get recognized on the campus leaderboard.',
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-radial" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px]" />

        {/* Floating skill tags */}
        {floatingSkills.map(({ label, x, y, delay, cat }) => (
          <motion.div
            key={label}
            className={`absolute hidden md:flex items-center px-3 py-1.5 rounded-full text-xs font-medium border ${catColors[cat]} backdrop-blur-sm`}
            style={{ left: x, top: y }}
            animate={{
              y: [0, -15, 5, -10, 0],
              rotate: [0, 1, -1, 0.5, 0],
              opacity: [0.4, 0.7, 0.5, 0.8, 0.4],
            }}
            transition={{
              duration: 8,
              delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {label}
          </motion.div>
        ))}

        {/* Hero content */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium mb-8">
              <Sparkles size={16} />
              AI-powered skill matching for students
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight mb-6"
          >
            Learn from someone who{' '}
            <span className="text-gradient">just figured it out.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-10"
          >
            SkillSwap connects students who teach with students who need — no Udemy required.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button onClick={() => navigate('/signup')} className="text-base px-8 py-4">
              Find a Skill
              <ArrowRight size={18} />
            </Button>
            <Button variant="secondary" onClick={() => navigate('/signup')} className="text-base px-8 py-4">
              Teach Something
              <Zap size={18} />
            </Button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Skills Marquee */}
      <section className="py-8 border-y border-white/5 overflow-hidden bg-space-light/50">
        <div className="relative">
          <div className="flex animate-marquee whitespace-nowrap">
            {[...marqueeSkills, ...marqueeSkills].map((skill, i) => (
              <span
                key={i}
                className="mx-4 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-muted font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-muted text-lg max-w-xl mx-auto">
              Three simple steps to start exchanging skills with peers on your campus.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card-hover p-8 text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-6">
                  <Icon className="w-7 h-7 text-indigo-400" />
                </div>
                <h3 className="text-lg font-semibold mb-3">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto glass-card p-12 md:p-16 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to swap some skills?</h2>
            <p className="text-muted text-lg mb-8 max-w-xl mx-auto">
              Join hundreds of students already teaching and learning from each other.
            </p>
            <Button onClick={() => navigate('/signup')} className="text-base px-8 py-4">
              Get Started — It's Free
              <ArrowRight size={18} />
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-400" />
            <span className="font-semibold text-gradient">SkillSwap</span>
          </div>
          <p className="text-sm text-muted">
            Built with ❤️ for students who believe in learning together.
          </p>
        </div>
      </footer>
    </div>
  );
}
