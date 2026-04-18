import { useState, useEffect } from 'react';
import { Sparkles, Wand2, Hash, Copy, Download, Save, RefreshCw, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { selectBestTopic, generateThread, generateHashtags, saveThread } from '../api/client.js';
import toast from 'react-hot-toast';

const STEPS = ['Select Topic', 'Generate Thread', 'Add Hashtags', 'Export'];

function StepIndicator({ current }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
              style={i < current ? {
                background: 'rgba(0,255,136,0.2)', border: '1px solid #00ff88', color: '#00ff88'
              } : i === current ? {
                background: 'rgba(0,180,255,0.2)', border: '1px solid #00b4ff', color: '#00b4ff'
              } : {
                background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-muted)'
              }}>
              {i < current ? <CheckCircle size={14} /> : i + 1}
            </div>
            <span className="text-xs" style={{
              color: i === current ? '#00b4ff' : i < current ? '#00ff88' : 'var(--text-muted)',
              fontFamily: 'Exo 2, sans-serif',
            }}>{s}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="w-8 h-px" style={{ background: i < current ? 'rgba(0,255,136,0.3)' : 'var(--border)' }} />
          )}
        </div>
      ))}
    </div>
  );
}

function TweetBlock({ tweet, index, onEdit }) {
  const [editing, setEditing] = useState(false);
  const charCount = tweet.content.length;
  const overLimit = charCount > 280;

  return (
    <div className="tweet-block animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
          style={{
            background: tweet.type === 'hook' ? 'rgba(0,255,136,0.15)' :
                        tweet.type === 'engagement' ? 'rgba(180,79,255,0.15)' : 'rgba(0,180,255,0.1)',
            border: tweet.type === 'hook' ? '1px solid rgba(0,255,136,0.4)' :
                    tweet.type === 'engagement' ? '1px solid rgba(180,79,255,0.4)' : '1px solid rgba(0,180,255,0.2)',
            color: tweet.type === 'hook' ? '#00ff88' : tweet.type === 'engagement' ? '#b44fff' : '#00b4ff',
            fontFamily: 'JetBrains Mono, monospace',
          }}>
          {tweet.number}
        </div>
        <div className="flex-1">
          {editing ? (
            <textarea
              defaultValue={tweet.content}
              rows={3}
              onChange={e => onEdit(index, e.target.value)}
              className="w-full"
              autoFocus
              onBlur={() => setEditing(false)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', resize: 'vertical', outline: 'none', fontFamily: 'Exo 2, sans-serif', fontSize: '0.875rem', lineHeight: 1.5 }}
            />
          ) : (
            <p className="text-sm leading-relaxed cursor-text" style={{ color: 'var(--text-primary)' }}
              onClick={() => setEditing(true)}>
              {tweet.content}
            </p>
          )}
          <div className="flex items-center justify-between mt-2">
            <div className="flex gap-2">
              <span className="text-xs px-2 py-0.5 rounded"
                style={{
                  background: tweet.type === 'hook' ? 'rgba(0,255,136,0.1)' :
                              tweet.type === 'engagement' ? 'rgba(180,79,255,0.1)' : 'rgba(0,180,255,0.08)',
                  color: tweet.type === 'hook' ? '#00ff88' : tweet.type === 'engagement' ? '#b44fff' : '#00b4ff',
                  fontFamily: 'JetBrains Mono, monospace', fontSize: '0.65rem',
                }}>
                {tweet.type?.toUpperCase()}
              </span>
              <button onClick={() => setEditing(!editing)} className="text-xs px-2 py-0.5 rounded"
                style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                {editing ? 'Done' : 'Edit'}
              </button>
            </div>
            <span className="text-xs font-mono" style={{ color: overLimit ? '#ff5050' : 'var(--text-muted)' }}>
              {charCount}/280
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThreadGenerator() {
  const { trends, loadTrends, selectedTopic, setSelectedTopic, generatedThread, setGeneratedThread, generatedHashtags, setGeneratedHashtags } = useApp();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [topicResult, setTopicResult] = useState(null);
  const [tweets, setTweets] = useState([]);
  const [customTopic, setCustomTopic] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!trends.length) loadTrends();
    if (selectedTopic) { setStep(1); }
  }, []);

  async function handleAutoSelect() {
    if (!trends.length) return toast.error('No trends loaded. Refresh trends first.');
    setLoading(true);
    setLoadingMsg('AI is analyzing trending topics...');
    try {
      const result = await selectBestTopic(trends);
      setTopicResult(result);
      setSelectedTopic(result.topic);
      setStep(1);
      toast.success('Best topic selected!');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally { setLoading(false); }
  }

  async function handleGenerateThread() {
    const topic = useCustom ? customTopic : (topicResult?.topicTitle || selectedTopic?.title);
    if (!topic) return toast.error('No topic selected');
    setLoading(true);
    setLoadingMsg('Generating viral Twitter thread...');
    try {
      const result = await generateThread(topic, topicResult?.angle, topicResult?.targetAudience);
      setGeneratedThread(result);
      setTweets(result.tweets || []);
      setStep(2);
      toast.success('Thread generated!');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally { setLoading(false); }
  }

  async function handleGenerateHashtags() {
    const topic = useCustom ? customTopic : (topicResult?.topicTitle || selectedTopic?.title);
    setLoading(true);
    setLoadingMsg('Crafting hashtag strategy...');
    try {
      const result = await generateHashtags(topic, selectedTopic?.category);
      setGeneratedHashtags(result);
      setStep(3);
      toast.success('Hashtags ready!');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally { setLoading(false); }
  }

  async function handleSave() {
    try {
      const topic = useCustom ? customTopic : (topicResult?.topicTitle || selectedTopic?.title || '');
      await saveThread({
        topic,
        thread: { ...generatedThread, tweets },
        hashtags: generatedHashtags,
        viralScore: selectedTopic?.viralScore || topicResult?.viralScore || 0,
        category: selectedTopic?.category || 'tech',
      });
      setSaved(true);
      toast.success('Thread saved to history!');
    } catch (err) {
      toast.error('Failed to save: ' + (err.response?.data?.error || err.message));
    }
  }

  function handleEditTweet(index, newContent) {
    setTweets(prev => prev.map((t, i) => i === index ? { ...t, content: newContent } : t));
  }

  function exportText() {
    const lines = tweets.map(t => t.content).join('\n\n---\n\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'thread.txt'; a.click();
  }

  function exportMarkdown() {
    const title = generatedThread?.title || 'Twitter Thread';
    const lines = [`# ${title}\n`, ...tweets.map(t => `## Tweet ${t.number} (${t.type})\n\n${t.content}`)];
    if (generatedHashtags) lines.push(`\n## Hashtags\n\n${generatedHashtags.recommended}`);
    const blob = new Blob([lines.join('\n\n')], { type: 'text/markdown' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'thread.md'; a.click();
  }

  function copyAll() {
    const text = tweets.map(t => t.content).join('\n\n') +
      (generatedHashtags ? `\n\n${generatedHashtags.recommended}` : '');
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  }

  const currentTopic = useCustom ? customTopic : (topicResult?.topicTitle || selectedTopic?.title || '');

  return (
    <div className="max-w-5xl mx-auto">
      <StepIndicator current={step} />

      <div className="grid grid-cols-3 gap-6">
        {/* Main column */}
        <div className="col-span-2 space-y-4">

          {/* Step 0: Topic Selection */}
          <div className="card p-5">
            <h3 className="text-sm font-bold tracking-wider mb-4 flex items-center gap-2"
              style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-primary)' }}>
              <span className="w-5 h-5 rounded bg-green-500/20 border border-green-500/40 text-xs flex items-center justify-center text-green-400">1</span>
              SELECT TOPIC
            </h3>

            <div className="flex gap-3 mb-4">
              <button onClick={() => setUseCustom(false)}
                className="flex-1 py-2 rounded-lg text-sm transition-all"
                style={!useCustom ? {
                  background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88'
                } : { background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                From Trends
              </button>
              <button onClick={() => setUseCustom(true)}
                className="flex-1 py-2 rounded-lg text-sm transition-all"
                style={useCustom ? {
                  background: 'rgba(0,180,255,0.1)', border: '1px solid rgba(0,180,255,0.3)', color: '#00b4ff'
                } : { background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                Custom Topic
              </button>
            </div>

            {useCustom ? (
              <input type="text" placeholder="Enter your topic..." value={customTopic}
                onChange={e => setCustomTopic(e.target.value)}
                className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontFamily: 'Exo 2, sans-serif' }} />
            ) : (
              <div className="space-y-3">
                <button onClick={handleAutoSelect} disabled={loading || !trends.length}
                  className="btn-neon w-full flex items-center justify-center gap-2">
                  <Wand2 size={14} />
                  AI Auto-Select Best Topic
                </button>
                {topicResult && (
                  <div className="p-3 rounded-lg animate-fade-in"
                    style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.2)' }}>
                    <p className="text-sm font-semibold mb-1" style={{ color: '#00ff88' }}>{topicResult.topicTitle}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{topicResult.whySelected}</p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(0,180,255,0.1)', color: '#00b4ff' }}>
                        👥 {topicResult.targetAudience}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(180,79,255,0.1)', color: '#b44fff' }}>
                        📈 {topicResult.estimatedEngagement}
                      </span>
                    </div>
                  </div>
                )}
                {selectedTopic && !topicResult && (
                  <div className="p-3 rounded-lg" style={{ background: 'rgba(0,180,255,0.05)', border: '1px solid rgba(0,180,255,0.2)' }}>
                    <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Selected from trends:</p>
                    <p className="text-sm font-medium" style={{ color: '#00b4ff' }}>{selectedTopic.title}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 1: Thread Generation */}
          {(currentTopic || step >= 1) && (
            <div className="card p-5 animate-slide-up">
              <h3 className="text-sm font-bold tracking-wider mb-4 flex items-center gap-2"
                style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-primary)' }}>
                <span className="w-5 h-5 rounded bg-blue-500/20 border border-blue-500/40 text-xs flex items-center justify-center text-blue-400">2</span>
                GENERATE THREAD
              </h3>
              {currentTopic && (
                <div className="mb-3 p-2 rounded" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Topic: </span>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{currentTopic}</span>
                </div>
              )}
              <button onClick={handleGenerateThread} disabled={loading || !currentTopic}
                className="btn-neon w-full flex items-center justify-center gap-2">
                <Sparkles size={14} />
                {generatedThread ? 'Regenerate Thread' : 'Generate Thread'}
              </button>
            </div>
          )}

          {/* Tweet blocks */}
          {tweets.length > 0 && (
            <div className="card p-5 space-y-3 animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold tracking-wider"
                  style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-primary)' }}>
                  {generatedThread?.title || 'Generated Thread'}
                </h3>
                <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                  {tweets.length} tweets
                </span>
              </div>
              {tweets.map((tweet, i) => (
                <TweetBlock key={i} tweet={tweet} index={i} onEdit={handleEditTweet} />
              ))}
            </div>
          )}

          {/* Step 2: Hashtags */}
          {tweets.length > 0 && (
            <div className="card p-5 animate-slide-up">
              <h3 className="text-sm font-bold tracking-wider mb-4 flex items-center gap-2"
                style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-primary)' }}>
                <span className="w-5 h-5 rounded bg-purple-500/20 border border-purple-500/40 text-xs flex items-center justify-center text-purple-400">3</span>
                HASHTAG STRATEGY
              </h3>
              <button onClick={handleGenerateHashtags} disabled={loading}
                className="btn-neon w-full flex items-center justify-center gap-2 mb-4">
                <Hash size={14} />
                {generatedHashtags ? 'Regenerate Hashtags' : 'Generate Hashtags'}
              </button>
              {generatedHashtags && (
                <div className="space-y-3 animate-fade-in">
                  <HashtagGroup label="🎯 Niche" tags={generatedHashtags.niche} color="#00b4ff" />
                  <HashtagGroup label="📊 Medium" tags={generatedHashtags.medium} color="#b44fff" />
                  <HashtagGroup label="🔥 Viral" tags={generatedHashtags.viral} color="#00ff88" />
                  <div className="p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                    <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Recommended combo:</p>
                    <p className="text-sm font-mono" style={{ color: '#00ff88' }}>{generatedHashtags.recommended}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right panel: Export & Info */}
        <div className="space-y-4">
          {/* Loading state */}
          {loading && (
            <div className="card p-5 text-center animate-fade-in">
              <div className="spinner mx-auto mb-3" />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{loadingMsg}</p>
            </div>
          )}

          {/* Thread info */}
          {generatedThread && (
            <div className="card p-4 space-y-3 animate-slide-up">
              <h3 className="text-xs font-bold tracking-wider" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
                THREAD INTEL
              </h3>
              <InfoRow label="Summary" value={generatedThread.summary} />
              <InfoRow label="Best time" value={generatedThread.bestPostTime} />
              <InfoRow label="Reach est." value={generatedThread.expectedReach} />
              <InfoRow label="Tweets" value={`${tweets.length} tweets`} />
            </div>
          )}

          {/* Export */}
          {tweets.length > 0 && (
            <div className="card p-4 space-y-2 animate-slide-up">
              <h3 className="text-xs font-bold tracking-wider mb-3" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
                EXPORT
              </h3>
              <button onClick={copyAll} className="btn-secondary w-full flex items-center justify-center gap-2 text-xs">
                <Copy size={12} /> Copy All
              </button>
              <button onClick={exportText} className="btn-secondary w-full flex items-center justify-center gap-2 text-xs">
                <Download size={12} /> Export .txt
              </button>
              <button onClick={exportMarkdown} className="btn-secondary w-full flex items-center justify-center gap-2 text-xs">
                <Download size={12} /> Export .md
              </button>
              <button onClick={handleSave} disabled={saved}
                className="btn-neon w-full flex items-center justify-center gap-2">
                {saved ? <><CheckCircle size={12} /> Saved!</> : <><Save size={12} /> Save to History</>}
              </button>
            </div>
          )}

          {/* Tips */}
          <div className="card p-4">
            <h3 className="text-xs font-bold tracking-wider mb-3" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
              PRO TIPS
            </h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <li>• Post threads during 9am-11am EST for max reach</li>
              <li>• Add a media image to tweet 1 for 2x engagement</li>
              <li>• Reply to your own thread quickly to boost algorithm</li>
              <li>• Click any tweet to edit before exporting</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function HashtagGroup({ label, tags, color }) {
  return (
    <div>
      <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {tags?.map(tag => (
          <button key={tag} onClick={() => navigator.clipboard.writeText(tag)}
            className="text-xs px-2 py-1 rounded transition-all hover:opacity-80"
            style={{ background: `${color}15`, border: `1px solid ${color}30`, color }}>
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-primary)' }}>{value}</p>
    </div>
  );
}
