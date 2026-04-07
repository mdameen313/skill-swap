import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { api } from '../lib/api';
import MatchCard from '../components/shared/MatchCard';
import EmptyState from '../components/shared/EmptyState';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Tag from '../components/ui/Tag';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Users, ArrowLeftRight, CheckCircle, Sparkles, Clock, Star, Send, Inbox } from 'lucide-react';

const tabs = [
  { id: 'matches', label: 'Matches', icon: Users },
  { id: 'requests', label: 'Requests', icon: ArrowLeftRight },
  { id: 'sessions', label: 'Sessions', icon: CheckCircle },
];

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('matches');
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState(null);
  const [respondingId, setRespondingId] = useState(null);

  useEffect(() => {
    if (user) loadData();
  }, [user, activeTab]);

  // Real-time subscription for requests
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('sessions-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'sessions',
        filter: `receiver_id=eq.${user.id}`,
      }, () => {
        if (activeTab === 'requests') loadRequests();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'sessions',
        filter: `requester_id=eq.${user.id}`,
      }, () => {
        if (activeTab === 'requests') loadRequests();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, activeTab]);

  async function loadData() {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'matches': await loadMatches(); break;
        case 'requests': await loadRequests(); break;
        case 'sessions': await loadSessions(); break;
      }
    } catch (err) {
      console.error('Load error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadMatches() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const data = await api.getMatches(user.id, session?.access_token);
      setMatches(data.matches || data || []);
    } catch {
      // Fallback: compute matches locally from skills
      const { data: mySkills } = await supabase
        .from('skills')
        .select('*')
        .eq('user_id', user.id);

      const myLearnSkills = (mySkills || []).filter(s => s.type === 'learn').map(s => s.skill_name);
      const myTeachSkills = (mySkills || []).filter(s => s.type === 'teach').map(s => s.skill_name);

      if (myLearnSkills.length === 0 && myTeachSkills.length === 0) {
        setMatches([]);
        return;
      }

      // Get all other users with their skills
      const { data: allUsers } = await supabase
        .from('users')
        .select('*')
        .neq('id', user.id);

      if (!allUsers || allUsers.length === 0) {
        setMatches([]);
        return;
      }

      const matchResults = [];
      for (const otherUser of allUsers) {
        const { data: theirSkills } = await supabase
          .from('skills')
          .select('*')
          .eq('user_id', otherUser.id);

        const theirTeachSkills = (theirSkills || []).filter(s => s.type === 'teach').map(s => s.skill_name);
        const theirLearnSkills = (theirSkills || []).filter(s => s.type === 'learn').map(s => s.skill_name);

        // What they teach that I want to learn
        const theyTeachILearn = theirTeachSkills.filter(s => 
          myLearnSkills.some(ms => ms.toLowerCase() === s.toLowerCase())
        );
        // What I teach that they want to learn
        const iTeachTheyLearn = myTeachSkills.filter(s => 
          theirLearnSkills.some(ts => ts.toLowerCase() === s.toLowerCase())
        );

        const overlapCount = theyTeachILearn.length + iTeachTheyLearn.length;
        const totalPossible = myLearnSkills.length + myTeachSkills.length;

        if (overlapCount > 0) {
          const score = Math.min(Math.round((overlapCount / Math.max(totalPossible, 1)) * 100 + 30), 99);
          matchResults.push({
            user: otherUser,
            score,
            overlapping_skills: [...theyTeachILearn, ...iTeachTheyLearn],
            teach_skills: theirTeachSkills,
            explanation: `${otherUser.name} can teach you ${theyTeachILearn.join(', ') || 'new skills'}${iTeachTheyLearn.length > 0 ? ` and wants to learn ${iTeachTheyLearn.join(', ')} from you` : ''}.`,
          });
        }
      }

      matchResults.sort((a, b) => b.score - a.score);
      setMatches(matchResults.slice(0, 10));
    }
  }

  async function loadRequests() {
    const { data: incoming } = await supabase
      .from('sessions')
      .select('*, requester:users!sessions_requester_id_fkey(*)')
      .eq('receiver_id', user.id)
      .in('status', ['pending', 'accepted', 'declined'])
      .order('created_at', { ascending: false });

    const { data: outgoing } = await supabase
      .from('sessions')
      .select('*, receiver:users!sessions_receiver_id_fkey(*)')
      .eq('requester_id', user.id)
      .in('status', ['pending', 'accepted', 'declined'])
      .order('created_at', { ascending: false });

    setRequests({
      incoming: incoming || [],
      outgoing: outgoing || [],
    });
  }

  async function loadSessions() {
    const { data } = await supabase
      .from('sessions')
      .select('*, requester:users!sessions_requester_id_fkey(*), receiver:users!sessions_receiver_id_fkey(*)')
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .eq('status', 'completed')
      .order('created_at', { ascending: false });

    setSessions(data || []);
  }

  async function handleRequest(match) {
    setRequestingId(match.user.id);
    try {
      const skill = match.overlapping_skills?.[0] || match.teach_skills?.[0] || 'General';
      const { error } = await supabase.from('sessions').insert({
        requester_id: user.id,
        receiver_id: match.user.id,
        skill_focus: skill,
        status: 'pending',
      });
      if (error) throw error;
      // Show small success feedback
      setMatches(prev => prev.map(m => 
        m.user.id === match.user.id ? { ...m, requested: true } : m
      ));
    } catch (err) {
      console.error('Request failed:', err);
    } finally {
      setRequestingId(null);
    }
  }

  async function handleRespond(sessionId, status) {
    setRespondingId(sessionId);
    try {
      const { error } = await supabase
        .from('sessions')
        .update({ status })
        .eq('id', sessionId);
      if (error) throw error;
      await loadRequests();
    } catch (err) {
      console.error('Respond failed:', err);
    } finally {
      setRespondingId(null);
    }
  }

  async function handleComplete(sessionId, rating) {
    try {
      const { error } = await supabase
        .from('sessions')
        .update({ status: 'completed', rating })
        .eq('id', sessionId);
      if (error) throw error;

      // Update credibility scores
      const session = requests.incoming.find(r => r.id === sessionId) || requests.outgoing.find(r => r.id === sessionId);
      if (session) {
        const partnerId = session.requester_id === user.id ? session.receiver_id : session.requester_id;
        // Bump both users' credibility
        await supabase.rpc('increment_credibility', { user_id_input: user.id, points: 10 }).catch(() => {
          // If RPC doesn't exist, do it manually
          supabase.from('users').update({ credibility_score: (profile?.credibility_score || 0) + 10 }).eq('id', user.id);
        });
      }
      await loadRequests();
      await loadSessions();
    } catch (err) {
      console.error('Complete failed:', err);
    }
  }

  return (
    <div className="md:ml-64 min-h-screen pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-gradient">{profile?.name || 'Student'}</span>
          </h1>
          <p className="text-muted">Find your next learning partner</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 p-1 bg-white/5 rounded-xl border border-white/10 w-fit">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`${activeTab === id ? 'tab-button-active' : 'tab-button-inactive'} flex items-center gap-2`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* MATCHES TAB */}
            {activeTab === 'matches' && (
              <div>
                {loading ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
                  </div>
                ) : matches.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {matches.map((match, i) => (
                      <MatchCard
                        key={match.user?.id || i}
                        match={match}
                        index={i}
                        onRequest={handleRequest}
                        loading={requestingId === match.user?.id}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Sparkles}
                    title="No matches yet"
                    description="Add more skills to your profile to get better matches with other students."
                    action={() => window.location.href = '/profile'}
                    actionLabel="Update Skills"
                  />
                )}
              </div>
            )}

            {/* REQUESTS TAB */}
            {activeTab === 'requests' && (
              <div className="space-y-8">
                {/* Incoming */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Inbox size={20} className="text-indigo-400" />
                    Incoming Requests
                  </h3>
                  {loading ? (
                    <div className="space-y-3">
                      {[...Array(2)].map((_, i) => <CardSkeleton key={i} />)}
                    </div>
                  ) : requests.incoming.length > 0 ? (
                    <div className="space-y-3">
                      {requests.incoming.map(req => (
                        <motion.div
                          key={req.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="glass-card p-4 flex items-center justify-between gap-4 flex-wrap"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                              {req.requester?.name?.[0] || '?'}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate">{req.requester?.name || 'Student'}</p>
                              <p className="text-xs text-muted">
                                Wants help with <span className="text-indigo-300">{req.skill_focus}</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {req.status === 'pending' ? (
                              <>
                                <Button
                                  variant="success"
                                  onClick={() => handleRespond(req.id, 'accepted')}
                                  loading={respondingId === req.id}
                                  className="text-xs"
                                >
                                  Accept
                                </Button>
                                <Button
                                  variant="danger"
                                  onClick={() => handleRespond(req.id, 'declined')}
                                  className="text-xs"
                                >
                                  Decline
                                </Button>
                              </>
                            ) : req.status === 'accepted' ? (
                              <div className="flex items-center gap-2">
                                <Badge status="accepted" />
                                <Button
                                  variant="primary"
                                  onClick={() => handleComplete(req.id, 5)}
                                  className="text-xs"
                                >
                                  Mark Complete
                                </Button>
                              </div>
                            ) : (
                              <Badge status={req.status} />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={Inbox}
                      title="No incoming requests"
                      description="When other students want to learn from you, their requests will appear here."
                    />
                  )}
                </div>

                {/* Outgoing */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Send size={20} className="text-purple-400" />
                    Outgoing Requests
                  </h3>
                  {requests.outgoing.length > 0 ? (
                    <div className="space-y-3">
                      {requests.outgoing.map(req => (
                        <motion.div
                          key={req.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="glass-card p-4 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-sm font-bold">
                              {req.receiver?.name?.[0] || '?'}
                            </div>
                            <div>
                              <p className="font-medium">{req.receiver?.name || 'Student'}</p>
                              <p className="text-xs text-muted flex items-center gap-1">
                                <Clock size={12} />
                                {req.skill_focus} · {new Date(req.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Badge status={req.status} />
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={Send}
                      title="No outgoing requests"
                      description="Go to the Matches tab to find students and request a skill exchange session."
                    />
                  )}
                </div>
              </div>
            )}

            {/* SESSIONS TAB */}
            {activeTab === 'sessions' && (
              <div>
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}
                  </div>
                ) : sessions.length > 0 ? (
                  <div className="space-y-3">
                    {sessions.map((session, i) => {
                      const partner = session.requester_id === user.id ? session.receiver : session.requester;
                      return (
                        <motion.div
                          key={session.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="glass-card p-4 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-500 flex items-center justify-center text-sm font-bold">
                              {partner?.name?.[0] || '?'}
                            </div>
                            <div>
                              <p className="font-medium">{partner?.name || 'Student'}</p>
                              <p className="text-xs text-muted">
                                {session.skill_focus} · {new Date(session.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {session.rating && (
                              <div className="flex items-center gap-1">
                                {[...Array(session.rating)].map((_, s) => (
                                  <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                                ))}
                              </div>
                            )}
                            <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                              +10 pts
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={CheckCircle}
                    title="No completed sessions"
                    description="Complete your first skill exchange to start earning credibility points."
                  />
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
