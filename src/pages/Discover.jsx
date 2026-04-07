import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import Card from '../components/ui/Card';
import Tag from '../components/ui/Tag';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/shared/EmptyState';
import { CardSkeleton } from '../components/ui/Skeleton';
import { BRANCHES, YEARS } from '../lib/constants';
import { Search, TrendingUp, Users, Filter, Trophy, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const barColors = ['#6366F1', '#818cf8', '#A78BFA', '#8B5CF6', '#10B981', '#34d399', '#F59E0B', '#FBBF24', '#6366F1', '#A78BFA'];

export default function Discover() {
  const [trending, setTrending] = useState([]);
  const [users, setUsers] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [filterYear, setFilterYear] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      await Promise.all([loadTrending(), loadUsers(), loadLeaderboard()]);
    } finally {
      setLoading(false);
    }
  }

  async function loadTrending() {
    const { data } = await supabase
      .from('skills')
      .select('skill_name')
      .eq('type', 'learn');

    if (data) {
      const counts = {};
      data.forEach(s => {
        counts[s.skill_name] = (counts[s.skill_name] || 0) + 1;
      });
      const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({ name, requests: count }));
      setTrending(sorted);
    }
  }

  async function loadUsers() {
    const { data } = await supabase
      .from('users')
      .select('*')
      .not('name', 'is', null)
      .order('credibility_score', { ascending: false });

    if (data) {
      // Load skills for each user
      const usersWithSkills = await Promise.all(
        data.map(async (u) => {
          const { data: skills } = await supabase
            .from('skills')
            .select('skill_name, type')
            .eq('user_id', u.id)
            .eq('type', 'teach');
          return { ...u, teachSkills: (skills || []).map(s => s.skill_name) };
        })
      );
      setUsers(usersWithSkills);
    }
  }

  async function loadLeaderboard() {
    const { data } = await supabase
      .from('users')
      .select('id, name, credibility_score, year, branch')
      .not('name', 'is', null)
      .order('credibility_score', { ascending: false })
      .limit(10);
    setLeaderboard(data || []);
  }

  const filteredUsers = users.filter(u => {
    const matchesSearch = !searchQuery || 
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.teachSkills?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesBranch = !filterBranch || u.branch === filterBranch;
    const matchesYear = !filterYear || u.year === filterYear;
    return matchesSearch && matchesBranch && matchesYear;
  });

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card px-3 py-2 text-sm">
          <p className="font-medium">{payload[0].payload.name}</p>
          <p className="text-muted">{payload[0].value} requests</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="md:ml-64 min-h-screen pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Discover</h1>
          <p className="text-muted">Explore what's hot on campus</p>
        </div>

        {/* Trending Skills Chart */}
        <Card className="mb-8">
          <h3 className="font-semibold mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-400" />
            Most Requested Skills
          </h3>
          {trending.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trending} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <XAxis type="number" stroke="#94A3B8" fontSize={12} />
                  <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={12} width={120} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                  <Bar dataKey="requests" radius={[0, 6, 6, 0]} barSize={24}>
                    {trending.map((_, i) => (
                      <Cell key={i} fill={barColors[i % barColors.length]} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted text-sm py-8 text-center">No skill data yet. Be the first to add skills!</p>
          )}
        </Card>

        {/* Leaderboard */}
        {leaderboard.length > 0 && (
          <Card className="mb-8">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-amber-400" />
              Campus Leaderboard
            </h3>
            <div className="space-y-2">
              {leaderboard.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    i === 0 ? 'bg-amber-500/20 text-amber-300' :
                    i === 1 ? 'bg-gray-400/20 text-gray-300' :
                    i === 2 ? 'bg-orange-500/20 text-orange-300' :
                    'bg-white/5 text-muted'
                  }`}>
                    {i + 1}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                    {u.name?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{u.name}</p>
                    <p className="text-xs text-muted">{u.year} · {u.branch}</p>
                  </div>
                  <div className="flex items-center gap-1 text-emerald-400">
                    <Award size={14} />
                    <span className="text-sm font-semibold">{u.credibility_score || 0}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        )}

        {/* User Directory */}
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users size={20} className="text-purple-400" />
            Student Directory
          </h3>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or skill..."
                className="input-field pl-10"
              />
            </div>
            <Select
              options={BRANCHES}
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              className="w-full sm:w-40"
            />
            <Select
              options={YEARS}
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full sm:w-40"
            />
          </div>

          {/* User cards */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : filteredUsers.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUsers.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card hover className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {u.name?.[0] || '?'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{u.name}</p>
                        <p className="text-xs text-muted">{u.year} · {u.branch}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {u.teachSkills?.slice(0, 4).map((skill) => (
                        <Tag key={skill} skill={skill} />
                      ))}
                      {u.teachSkills?.length > 4 && (
                        <span className="text-xs text-muted self-center">+{u.teachSkills.length - 4} more</span>
                      )}
                    </div>
                    {u.credibility_score > 0 && (
                      <div className="flex items-center gap-1 text-xs text-emerald-400">
                        <Award size={12} />
                        {u.credibility_score} credibility
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No students found"
              description={searchQuery ? "Try adjusting your search or filters" : "Be the first to join SkillSwap!"}
            />
          )}
        </div>
      </div>
    </div>
  );
}
