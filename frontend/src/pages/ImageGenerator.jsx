import { useState } from 'react';
import { Image, Wand2, Download, RefreshCw, Copy, Palette } from 'lucide-react';
import { generateImage } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';
import toast from 'react-hot-toast';

const STYLES = [
  { id: 'tech',    name: 'Tech Minimal',  emoji: '💻', desc: 'Clean neon circuits, dark bg' },
  { id: 'gaming',  name: 'Gaming Epic',   emoji: '🎮', desc: 'Dramatic cinematic gaming art' },
  { id: 'cyber',   name: 'Cyberpunk',     emoji: '🌆', desc: 'Neon city, rain, glitch art' },
  { id: 'minimal', name: 'Flat Minimal',  emoji: '🎨', desc: 'Clean flat design, bold colors' },
];

export default function ImageGenerator() {
  const { generatedImage, setGeneratedImage, selectedTopic } = useApp();
  const [topic, setTopic] = useState(selectedTopic?.title || '');
  const [style, setStyle] = useState('tech');
  const [customPrompt, setCustomPrompt] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [imageLoading, setImageLoading] = useState([false, false, false]);

  async function handleGenerate() {
    if (!topic && !customPrompt) return toast.error('Enter a topic or custom prompt');
    setLoading(true);
    try {
      const result = await generateImage(
        useCustom ? null : topic,
        style,
        useCustom ? customPrompt : null
      );
      setGeneratedImage(result);
      setSelectedVariant(0);
      toast.success('Image prompts generated!');
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleDownload(url) {
    const a = document.createElement('a');
    a.href = url; a.target = '_blank';
    a.download = 'twitter-image.png';
    a.click();
  }

  function copyUrl(url) {
    navigator.clipboard.writeText(url);
    toast.success('URL copied!');
  }

  const currentVariation = generatedImage?.variations?.[selectedVariant];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="grid grid-cols-3 gap-6">
        {/* Config panel */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
              IMAGE CONFIG
            </h3>

            {/* Input mode toggle */}
            <div className="flex gap-2 mb-4">
              <button onClick={() => setUseCustom(false)}
                className="flex-1 py-1.5 rounded text-xs transition-all"
                style={!useCustom ? {
                  background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88'
                } : { background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                Topic
              </button>
              <button onClick={() => setUseCustom(true)}
                className="flex-1 py-1.5 rounded text-xs transition-all"
                style={useCustom ? {
                  background: 'rgba(0,180,255,0.1)', border: '1px solid rgba(0,180,255,0.3)', color: '#00b4ff'
                } : { background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                Custom Prompt
              </button>
            </div>

            {useCustom ? (
              <div className="mb-4">
                <label className="text-xs mb-1 block" style={{ color: 'var(--text-muted)' }}>Custom Prompt</label>
                <textarea value={customPrompt} onChange={e => setCustomPrompt(e.target.value)}
                  rows={4} placeholder="Describe your image in detail..."
                  className="w-full p-3 rounded-lg text-xs resize-none outline-none"
                  style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontFamily: 'Exo 2, sans-serif' }} />
              </div>
            ) : (
              <div className="mb-4">
                <label className="text-xs mb-1 block" style={{ color: 'var(--text-muted)' }}>Thread Topic</label>
                <input type="text" value={topic} onChange={e => setTopic(e.target.value)}
                  placeholder="e.g. The future of AI coding tools"
                  className="w-full p-3 rounded-lg text-xs outline-none"
                  style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontFamily: 'Exo 2, sans-serif' }} />
              </div>
            )}

            {/* Style picker */}
            <div className="mb-4">
              <label className="text-xs mb-2 block" style={{ color: 'var(--text-muted)' }}>Visual Style</label>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map(s => (
                  <button key={s.id} onClick={() => setStyle(s.id)}
                    className="p-2 rounded-lg text-left transition-all"
                    style={style === s.id ? {
                      background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.3)'
                    } : {
                      background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)'
                    }}>
                    <div className="text-sm mb-0.5">{s.emoji}</div>
                    <div className="text-xs font-medium" style={{ color: style === s.id ? '#00ff88' : 'var(--text-primary)' }}>
                      {s.name}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading} className="btn-neon w-full flex items-center justify-center gap-2">
              {loading ? <><RefreshCw size={13} className="animate-spin" /> Generating...</> : <><Wand2 size={13} /> Generate Images</>}
            </button>
          </div>

          {/* Info */}
          <div className="card p-4">
            <h3 className="text-xs font-bold tracking-wider mb-3" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
              POWERED BY
            </h3>
            <div className="flex items-center gap-2 p-2 rounded" style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)' }}>
              <div className="status-dot status-online" />
              <div>
                <p className="text-xs font-semibold" style={{ color: '#00ff88' }}>Pollinations AI</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Free • No API key required</p>
              </div>
            </div>
            <div className="mt-3 text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
              <p>• 1200×675px (16:9 Twitter format)</p>
              <p>• 3 variations per generation</p>
              <p>• Flux model for best quality</p>
            </div>
          </div>
        </div>

        {/* Image preview */}
        <div className="col-span-2 space-y-4">
          {!generatedImage ? (
            <div className="card p-16 flex flex-col items-center justify-center" style={{ minHeight: '400px' }}>
              <Image size={48} className="mb-4 opacity-20" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Configure and generate your image</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>16:9 Twitter-optimized format</p>
            </div>
          ) : (
            <>
              {/* Main preview */}
              <div className="card p-4">
                <div className="relative rounded-lg overflow-hidden mb-3" style={{ background: '#000', aspectRatio: '16/9' }}>
                  <img
                    src={currentVariation?.url}
                    alt="Generated"
                    className="w-full h-full object-cover"
                    onLoad={() => {}}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <button onClick={() => copyUrl(currentVariation?.url)}
                      className="p-1.5 rounded-lg backdrop-blur-sm"
                      style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <Copy size={12} style={{ color: 'white' }} />
                    </button>
                    <button onClick={() => handleDownload(currentVariation?.url)}
                      className="p-1.5 rounded-lg backdrop-blur-sm"
                      style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <Download size={12} style={{ color: 'white' }} />
                    </button>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>AI Prompt Used:</p>
                  <p className="text-xs p-2 rounded" style={{
                    background: 'rgba(0,0,0,0.3)', color: 'var(--text-primary)',
                    fontFamily: 'JetBrains Mono, monospace', fontSize: '0.65rem',
                    border: '1px solid var(--border)', lineHeight: 1.6
                  }}>
                    {generatedImage.prompt}
                  </p>
                </div>

                {/* Variant selector */}
                <div className="flex gap-2">
                  {generatedImage.variations.map((v, i) => (
                    <button key={i} onClick={() => setSelectedVariant(i)}
                      className="flex-1 py-2 rounded-lg text-xs transition-all"
                      style={selectedVariant === i ? {
                        background: 'rgba(0,180,255,0.1)', border: '1px solid rgba(0,180,255,0.3)', color: '#00b4ff'
                      } : {
                        background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'var(--text-muted)'
                      }}>
                      {v.style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Thumbnails */}
              <div className="grid grid-cols-3 gap-3">
                {generatedImage.variations.map((v, i) => (
                  <div key={i} className="card p-2 cursor-pointer hover:border-blue-500/30 transition-all"
                    style={selectedVariant === i ? { border: '1px solid rgba(0,180,255,0.4)' } : {}}
                    onClick={() => setSelectedVariant(i)}>
                    <div className="rounded overflow-hidden mb-2" style={{ background: '#000', aspectRatio: '16/9' }}>
                      <img src={v.url} alt={v.style} className="w-full h-full object-cover" onError={() => {}} />
                    </div>
                    <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>{v.style}</p>
                  </div>
                ))}
              </div>

              {/* Note about loading */}
              <div className="card p-3">
                <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
                  ⏳ Images may take 5-15 seconds to load from Pollinations AI servers. Click the image URL to open directly.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
