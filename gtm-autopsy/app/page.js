'use client';

import { useState } from 'react';
import styles from './page.module.css';

export default function GTMAutopsy() {
  const [activeTab, setActiveTab] = useState('ad');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  
  const [adImage, setAdImage] = useState(null);
  const [adImagePreview, setAdImagePreview] = useState(null);
  const [adType, setAdType] = useState('');
  const [platform, setPlatform] = useState('');
  
  const [emailImage, setEmailImage] = useState(null);
  const [emailImagePreview, setEmailImagePreview] = useState(null);
  const [emailType, setEmailType] = useState('');
  const [emailHtml, setEmailHtml] = useState('');
  
  const [landingImage, setLandingImage] = useState(null);
  const [landingImagePreview, setLandingImagePreview] = useState(null);
  const [pageType, setPageType] = useState('');
  const [pageUrl, setPageUrl] = useState('');
  
  const [deckSlides, setDeckSlides] = useState([]);
  const [deckPreviews, setDeckPreviews] = useState([]);
  const [deckType, setDeckType] = useState('');
  const [askAmount, setAskAmount] = useState('');
  
  const [targetAudience, setTargetAudience] = useState('');
  const [businessGoal, setBusinessGoal] = useState('');
  const [industry, setIndustry] = useState('');

  const resetState = () => { setResults(null); setError(''); };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setError('Please upload a valid image under 10MB');
      return;
    }
    const preview = URL.createObjectURL(file);
    setError('');
    if (type === 'ad') { setAdImage(file); setAdImagePreview(preview); }
    if (type === 'email') { setEmailImage(file); setEmailImagePreview(preview); }
    if (type === 'landing') { setLandingImage(file); setLandingImagePreview(preview); }
  };

  const handleDeckUpload = (e) => {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) { setError('Upload image files'); return; }
    setDeckSlides(prev => [...prev, ...files]);
    setDeckPreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
    setError('');
  };

  const removeSlide = (i) => {
    setDeckSlides(prev => prev.filter((_, idx) => idx !== i));
    setDeckPreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const toBase64 = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(file);
  });

  const analyze = async (endpoint, payload) => {
    setLoading(true); setError(''); setResults(null);
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Analysis failed');
      setResults(data.analysis);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const analyzeAd = async () => {
    if (!adImage) return setError('Upload an ad image');
    analyze('/api/analyze-ad', { imageBase64: await toBase64(adImage), imageType: adImage.type, adType, platform, targetAudience, businessGoal });
  };

  const analyzeEmail = async () => {
    if (!emailImage && !emailHtml) return setError('Upload screenshot or paste HTML');
    analyze('/api/analyze-email', { imageBase64: emailImage ? await toBase64(emailImage) : null, imageType: emailImage?.type, emailHtml, emailType, targetAudience, businessGoal, industry });
  };

  const analyzeLanding = async () => {
    if (!landingImage) return setError('Upload a landing page screenshot');
    analyze('/api/analyze-landing', { imageBase64: await toBase64(landingImage), imageType: landingImage.type, url: pageUrl, pageType, targetAudience, businessGoal, industry });
  };

  const analyzeDeck = async () => {
    if (deckSlides.length === 0) return setError('Upload at least one slide');
    const slides = await Promise.all(deckSlides.map(async f => ({ data: await toBase64(f), type: f.type })));
    analyze('/api/analyze-deck', { slides, deckType, targetAudience, businessGoal, askAmount, industry });
  };

  const scoreColor = (s) => s >= 80 ? 'var(--good)' : s >= 60 ? 'var(--accent)' : s >= 40 ? 'var(--ugly)' : 'var(--bad)';
  const diffColor = (d) => d === 'Easy' ? 'var(--good)' : d === 'Medium' ? 'var(--accent)' : 'var(--bad)';
  const impactColor = (i) => i === 'High' ? 'var(--bad)' : i === 'Medium' ? 'var(--accent)' : 'var(--text-muted)';

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}><span className={styles.gtm}>GTM</span>Autopsy</h1>
        <p className={styles.tagline}>Brutal Go-To-Market Teardowns</p>
      </header>

      <nav className={styles.tabs}>
        {['ad', 'email', 'landing', 'deck'].map(t => (
          <button key={t} className={`${styles.tab} ${activeTab === t ? styles.activeTab : ''}`} onClick={() => { setActiveTab(t); resetState(); }}>
            {t === 'ad' ? '🎨 Ad' : t === 'email' ? '📧 Email' : t === 'landing' ? '🖥️ Landing' : '📊 Deck'}
          </button>
        ))}
      </nav>

      {activeTab === 'ad' && (
        <div className={styles.autopsyModule}>
          <h2 className={styles.moduleTitle}>🎨 Ad Autopsy</h2>
          <div className={styles.uploadArea}>
            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'ad')} id="adUpload" className={styles.fileInput} />
            <label htmlFor="adUpload" className={styles.uploadLabel}>
              {adImagePreview ? <img src={adImagePreview} alt="Preview" className={styles.preview} /> : <div className={styles.uploadPrompt}><span className={styles.uploadIcon}>📤</span><span>Upload ad image</span></div>}
            </label>
          </div>
          <div className={styles.inputGrid}>
            <select value={adType} onChange={(e) => setAdType(e.target.value)}><option value="">Ad Type...</option><option>Facebook/Instagram</option><option>Google Display</option><option>LinkedIn</option><option>Banner</option></select>
            <select value={platform} onChange={(e) => setPlatform(e.target.value)}><option value="">Platform...</option><option>Facebook</option><option>Instagram</option><option>LinkedIn</option><option>Google</option></select>
            <input placeholder="Target Audience" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
            <input placeholder="Business Goal" value={businessGoal} onChange={(e) => setBusinessGoal(e.target.value)} />
          </div>
          <button className={styles.analyzeBtn} onClick={analyzeAd} disabled={loading || !adImage}>{loading ? 'Analyzing...' : '🔬 Analyze Ad'}</button>
        </div>
      )}

      {activeTab === 'email' && (
        <div className={styles.autopsyModule}>
          <h2 className={styles.moduleTitle}>📧 Email Autopsy</h2>
          <div className={styles.uploadArea}>
            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'email')} id="emailUpload" className={styles.fileInput} />
            <label htmlFor="emailUpload" className={styles.uploadLabel}>
              {emailImagePreview ? <img src={emailImagePreview} alt="Preview" className={styles.preview} /> : <div className={styles.uploadPrompt}><span className={styles.uploadIcon}>📤</span><span>Upload email screenshot</span></div>}
            </label>
          </div>
          <div className={styles.orDivider}><span>OR</span></div>
          <textarea className={styles.htmlInput} value={emailHtml} onChange={(e) => setEmailHtml(e.target.value)} placeholder="Paste email HTML..." rows={3} />
          <div className={styles.inputGrid}>
            <select value={emailType} onChange={(e) => setEmailType(e.target.value)}><option value="">Email Type...</option><option>Welcome</option><option>Newsletter</option><option>Promotional</option><option>Cold Outreach</option></select>
            <input placeholder="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
            <input placeholder="Target Audience" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
            <input placeholder="Goal" value={businessGoal} onChange={(e) => setBusinessGoal(e.target.value)} />
          </div>
          <button className={styles.analyzeBtn} onClick={analyzeEmail} disabled={loading || (!emailImage && !emailHtml)}>{loading ? 'Analyzing...' : '🔬 Analyze Email'}</button>
        </div>
      )}

      {activeTab === 'landing' && (
        <div className={styles.autopsyModule}>
          <h2 className={styles.moduleTitle}>🖥️ Landing Page Autopsy</h2>
          <div className={styles.uploadArea}>
            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'landing')} id="landingUpload" className={styles.fileInput} />
            <label htmlFor="landingUpload" className={styles.uploadLabel}>
              {landingImagePreview ? <img src={landingImagePreview} alt="Preview" className={styles.preview} /> : <div className={styles.uploadPrompt}><span className={styles.uploadIcon}>📤</span><span>Upload full-page screenshot</span></div>}
            </label>
          </div>
          <div className={styles.inputGrid}>
            <input placeholder="Page URL (optional)" value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} />
            <select value={pageType} onChange={(e) => setPageType(e.target.value)}><option value="">Page Type...</option><option>Lead Gen</option><option>Product</option><option>SaaS Homepage</option><option>E-commerce</option></select>
            <input placeholder="Target Audience" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
            <input placeholder="Conversion Goal" value={businessGoal} onChange={(e) => setBusinessGoal(e.target.value)} />
          </div>
          <button className={styles.analyzeBtn} onClick={analyzeLanding} disabled={loading || !landingImage}>{loading ? 'Analyzing...' : '🔬 Analyze Landing Page'}</button>
        </div>
      )}

      {activeTab === 'deck' && (
        <div className={styles.autopsyModule}>
          <h2 className={styles.moduleTitle}>📊 Pitch Deck Autopsy</h2>
          <div className={styles.uploadArea}>
            <input type="file" accept="image/*" multiple onChange={handleDeckUpload} id="deckUpload" className={styles.fileInput} />
            <label htmlFor="deckUpload" className={styles.uploadLabel}>
              <div className={styles.uploadPrompt}><span className={styles.uploadIcon}>📤</span><span>Upload slide images (multiple)</span></div>
            </label>
          </div>
          {deckPreviews.length > 0 && (
            <div className={styles.slideGrid}>
              {deckPreviews.map((p, i) => (
                <div key={i} className={styles.slideThumb}><span className={styles.slideNumber}>{i+1}</span><img src={p} alt={`Slide ${i+1}`} /><button className={styles.removeSlide} onClick={() => removeSlide(i)}>×</button></div>
              ))}
            </div>
          )}
          <div className={styles.inputGrid}>
            <select value={deckType} onChange={(e) => setDeckType(e.target.value)}><option value="">Deck Type...</option><option>Investor Pitch</option><option>Sales Deck</option><option>Partnership</option></select>
            <input placeholder="Ask Amount" value={askAmount} onChange={(e) => setAskAmount(e.target.value)} />
            <input placeholder="Target Audience" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
            <input placeholder="Goal" value={businessGoal} onChange={(e) => setBusinessGoal(e.target.value)} />
          </div>
          <button className={styles.analyzeBtn} onClick={analyzeDeck} disabled={loading || deckSlides.length === 0}>{loading ? 'Analyzing...' : `🔬 Analyze ${deckSlides.length} Slides`}</button>
        </div>
      )}

      {error && <div className={styles.error}>{error}</div>}
      {loading && <div className={styles.loadingState}><div className={styles.spinner}></div><p>Performing autopsy...</p></div>}

      {results && (
        <div className={styles.results}>
          <div className={styles.scoreHeader}>
            <div className={styles.scoreCircle} style={{ borderColor: scoreColor(results.score) }}>
              <span className={styles.scoreNumber} style={{ color: scoreColor(results.score) }}>{results.score}</span>
              <span className={styles.scoreLabel}>/ 100</span>
            </div>
            <div className={styles.verdictArea}>
              <h2 className={styles.verdict}>{results.verdict}</h2>
              <p className={styles.summary}>{results.summary}</p>
            </div>
          </div>

          {['visualAnalysis', 'copyAnalysis', 'structureAnalysis', 'designAnalysis', 'storyAnalysis', 'aboveFoldAnalysis', 'trustAnalysis', 'deliverabilityFlags', 'conversionElements', 'persuasionAnalysis', 'slideFlow'].map(section => 
            results[section] && (
              <div key={section} className={styles.section}>
                <h3 className={styles.sectionTitle}>{section.replace(/([A-Z])/g, ' $1').trim()}</h3>
                <div className={styles.analysisGrid}>
                  {Object.entries(results[section]).map(([k, v]) => (
                    <div key={k} className={styles.analysisCard}><h4>{k.replace(/([A-Z])/g, ' $1').trim()}</h4><p>{v}</p></div>
                  ))}
                </div>
              </div>
            )
          )}

          <div className={styles.gbuGrid}>
            {['good', 'bad', 'ugly'].map(type => (
              <div key={type} className={styles.gbuSection} data-type={type}>
                <h3>{type === 'good' ? '✅ The Good' : type === 'bad' ? '⚠️ The Bad' : '🚨 The Ugly'}</h3>
                {results[type]?.map((item, i) => (
                  <div key={i} className={styles.gbuItem}>
                    <p className={styles.finding}>{item.finding}</p>
                    <p className={styles.why}>{item.why}</p>
                    <div className={styles.itemMeta}>
                      <span style={{ color: impactColor(item.impact) }}>{item.impact}</span>
                      {item.difficulty && <span style={{ color: diffColor(item.difficulty) }}>{item.difficulty}</span>}
                    </div>
                    {item.fix && <div className={styles.fixBox}>💡 {item.fix}</div>}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {results.competitorKillShot && (
            <div className={styles.section} data-type="killshot">
              <h3 className={styles.sectionTitle}>⚔️ Competitor Kill Shot</h3>
              <p className={styles.killshotHeadline}>{results.competitorKillShot.headline}</p>
              <ul className={styles.killshotList}>{results.competitorKillShot.strategies?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}

          {results.subjectLineAlternatives && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>📝 Better Subject Lines</h3>
              <ul className={styles.altList}>{results.subjectLineAlternatives.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}

          {results.abTestIdeas && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>🧪 A/B Test Ideas</h3>
              <div className={styles.testGrid}>{results.abTestIdeas.map((t, i) => <div key={i} className={styles.testCard}><h4>{t.element}</h4><p>{t.hypothesis}</p><span>{t.expectedLift}</span></div>)}</div>
            </div>
          )}

          {results.missingSlides && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>📑 Missing Slides</h3>
              <ul className={styles.altList}>{results.missingSlides.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}

          {results.priorityFixes && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>🎯 Priority Fixes</h3>
              <div className={styles.priorityList}>
                {results.priorityFixes.map((fix, i) => (
                  <div key={i} className={styles.priorityCard}>
                    <div className={styles.priorityHeader}><span className={styles.priorityRank}>#{fix.rank}</span><h4>{fix.issue}</h4></div>
                    <div className={styles.priorityMeta}>
                      <span className={styles.benefit}>📈 {fix.benefit}</span>
                      <span style={{ color: diffColor(fix.difficulty) }}>{fix.difficulty}</span>
                      <span>⏱️ {fix.timeEstimate}</span>
                    </div>
                    <div className={styles.steps}><strong>Steps:</strong><ol>{fix.steps?.map((s, j) => <li key={j}>{s}</li>)}</ol></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
