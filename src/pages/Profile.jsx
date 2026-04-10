import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Card from '../components/ui/Card';
import Tag from '../components/ui/Tag';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import SkillTagInput from '../components/shared/SkillTagInput';
import { YEARS, BRANCHES, getSkillCategory } from '../lib/constants';
import { User, Star, Award, BookOpen, GraduationCap, Edit3, X, Check, Trophy, Code, Link as LinkIcon } from 'lucide-react';

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [skills, setSkills] = useState({ teach: [], learn: [] });
  const [sessions, setSessions] = useState([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    year: '',
    branch: '',
    teachSkills: [],
    learnSkills: [],
    linkedIn: '',
    github: '',
  });
  const [leaderboardRank, setLeaderboardRank] = useState(null);

  useEffect(() => {
    if (user) {
      loadSkills();
      loadStats();
      checkLeaderboard();
    }
  }, [user]);

  async function loadSkills() {
    const { data } = await supabase
      .from('skills')
      .select('*')
      .eq('user_id', user.id);

    const teach = (data || []).filter(s => s.type === 'teach').map(s => s.skill_name);
    const learn = (data || []).filter(s => s.type === 'learn').map(s => s.skill_name);
    setSkills({ teach, learn });
    setEditData(prev => ({ ...prev, teachSkills: teach, learnSkills: learn }));
  }

  async function loadStats() {
    const { data } = await supabase
      .from('sessions')
      .select('*')
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .eq('status', 'completed');
    setSessions(data || []);
  }

  async function checkLeaderboard() {
    const { data } = await supabase
      .from('users')
      .select('id, credibility_score')
      .order('credibility_score', { ascending: false })
      .limit(10);

    if (data) {
      const rank = data.findIndex(u => u.id === user.id);
      if (rank !== -1) setLeaderboardRank(rank + 1);
    }
  }

  function startEdit() {
    setEditData({
      name: profile?.name || '',
      year: profile?.year || '',
      branch: profile?.branch || '',
      teachSkills: skills.teach,
      learnSkills: skills.learn,
      linkedIn: profile?.linkedin || '',
      github: profile?.github || '',
    });
    setEditing(true);
  }

  async function saveEdit() {
    setSaving(true);
    try {
      // Update profile
      const { error } = await supabase
        .from('users')
        .update({
          name: editData.name,
          year: editData.year,
          branch: editData.branch,
          linkedin: editData.linkedIn || null,
          github: editData.github || null,
        })
        .eq('id', user.id);
      if (error) throw error;

      // Delete old skills and insert new
      await supabase.from('skills').delete().eq('user_id', user.id);
      
      const newSkills = [
        ...editData.teachSkills.map(s => ({
          user_id: user.id,
          skill_name: s,
          category: getSkillCategory(s),
          type: 'teach',
        })),
        ...editData.learnSkills.map(s => ({
          user_id: user.id,
          skill_name: s,
          category: getSkillCategory(s),
          type: 'learn',
        })),
      ];

      if (newSkills.length > 0) {
        await supabase.from('skills').insert(newSkills);
      }

      await refreshProfile();
      await loadSkills();
      setEditing(false);
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  }

  const avgRating = sessions.length > 0
    ? (sessions.filter(s => s.rating).reduce((sum, s) => sum + s.rating, 0) / sessions.filter(s => s.rating).length || 0).toFixed(1)
    : '—';

  const initials = profile?.name
    ? profile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="md:ml-64 min-h-screen pb-24 md:pb-8">
      {/* Gradient Header */}
      <div className="relative h-48 bg-gradient-to-br from-indigo-600/30 via-purple-600/20 to-space overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-space to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-indigo-500/20 rounded-full blur-[80px]" />
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
        {/* Profile header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 mb-8">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold border-4 border-space shadow-lg shadow-indigo-500/20">
            {initials}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{profile?.name || 'Student'}</h1>
              {leaderboardRank && leaderboardRank <= 10 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium"
                >
                  <Trophy size={12} />
                  #{leaderboardRank}
                </motion.span>
              )}
            </div>
            <p className="text-muted text-sm">{profile?.year} · {profile?.branch}</p>
            {(profile?.linkedin || profile?.github) && (
              <div className="flex items-center gap-3 mt-3">
                {profile?.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20 hover:bg-blue-500/20 transition-colors text-sm"
                  >
                    <LinkIcon size={14} />
                    LinkedIn
                  </a>
                )}
                {profile?.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-500/10 text-gray-300 border border-gray-500/20 hover:bg-gray-500/20 transition-colors text-sm"
                  >
                    <Code size={14} />
                    GitHub
                  </a>
                )}
              </div>
            )}
          </div>
          <Button variant="secondary" onClick={startEdit} className="text-sm">
            <Edit3 size={16} />
            Edit Profile
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Sessions', value: sessions.length, icon: BookOpen, color: 'indigo' },
            { label: 'Avg Rating', value: avgRating, icon: Star, color: 'amber' },
            { label: 'Credibility', value: profile?.credibility_score || 0, icon: Award, color: 'emerald' },
            { label: 'Teaching', value: skills.teach.length, icon: GraduationCap, color: 'purple' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="text-center py-5">
              <Icon size={20} className={`mx-auto mb-2 text-${color}-400`} />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted mt-1">{label}</p>
            </Card>
          ))}
        </div>

        {/* Skill sections */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-indigo-400" />
              Skills I Teach
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.teach.length > 0 ? (
                skills.teach.map((skill, i) => (
                  <Tag key={skill} skill={skill} delay={i * 0.05} />
                ))
              ) : (
                <p className="text-sm text-muted">No teaching skills added yet</p>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <GraduationCap size={18} className="text-purple-400" />
              Skills I Want to Learn
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.learn.length > 0 ? (
                skills.learn.map((skill, i) => (
                  <Tag key={skill} skill={skill} delay={i * 0.05} />
                ))
              ) : (
                <p className="text-sm text-muted">No learning goals added yet</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Slide-over */}
      <AnimatePresence>
        {editing && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setEditing(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-space-light border-l border-white/10 z-50 overflow-y-auto"
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Edit Profile</h2>
                  <button
                    onClick={() => setEditing(false)}
                    className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <Input
                  label="Name"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                />
                <Select
                  label="Year"
                  options={YEARS}
                  value={editData.year}
                  onChange={(e) => setEditData({ ...editData, year: e.target.value })}
                />
                <Select
                  label="Branch"
                  options={BRANCHES}
                  value={editData.branch}
                  onChange={(e) => setEditData({ ...editData, branch: e.target.value })}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Teaching Skills</label>
                  <SkillTagInput
                    value={editData.teachSkills}
                    onChange={(skills) => setEditData({ ...editData, teachSkills: skills })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Learning Goals</label>
                  <SkillTagInput
                    value={editData.learnSkills}
                    onChange={(skills) => setEditData({ ...editData, learnSkills: skills })}
                  />
                </div>

                <Input
                  label="LinkedIn URL (optional)"
                  type="url"
                  value={editData.linkedIn}
                  onChange={(e) => setEditData({ ...editData, linkedIn: e.target.value })}
                  placeholder="https://linkedin.com/in/yourprofile"
                />

                <Input
                  label="GitHub URL (optional)"
                  type="url"
                  value={editData.github}
                  onChange={(e) => setEditData({ ...editData, github: e.target.value })}
                  placeholder="https://github.com/yourprofile"
                />

                <div className="flex gap-3 pt-4">
                  <Button onClick={saveEdit} loading={saving} className="flex-1">
                    <Check size={16} />
                    Save Changes
                  </Button>
                  <Button variant="secondary" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
