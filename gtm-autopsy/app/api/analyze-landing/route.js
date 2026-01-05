export async function POST(request) {
  try {
    const { imageBase64, imageType, url, pageType, targetAudience, businessGoal, industry } = await request.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL_ID || 'anthropic/claude-sonnet-4';

    if (!apiKey) {
      return Response.json({ error: 'OpenRouter API key not configured' }, { status: 500 });
    }

    if (!imageBase64) {
      return Response.json({ error: 'No landing page screenshot provided' }, { status: 400 });
    }

    const prompt = `You are an elite conversion rate optimization expert and landing page specialist. Analyze this ${pageType || 'landing page'} with brutal honesty.

CONTEXT:
- Page Type: ${pageType || 'landing page'}
- URL: ${url || 'not provided'}
- Industry: ${industry || 'unknown'}
- Target Audience: ${targetAudience || 'general audience'}
- Business Goal: ${businessGoal || 'conversions'}

Analyze EVERYTHING: above-the-fold impact, headline effectiveness, value proposition clarity, trust signals, CTA optimization, form friction, visual hierarchy, and overall conversion potential.

Provide your analysis in this EXACT JSON format (no markdown, just pure JSON):
{
  "score": 72,
  "verdict": "A punchy one-line verdict on this page's conversion potential",
  "summary": "2-3 sentence executive summary",
  "aboveFoldAnalysis": {
    "firstImpression": "What hits visitors in the first 3 seconds",
    "headlineEffectiveness": "Does the headline grab attention and communicate value?",
    "valueProposition": "Is it immediately clear what's offered and why it matters?",
    "visualFocus": "Where does the eye go first, second, third?",
    "ctaVisibility": "Can visitors immediately see what action to take?"
  },
  "trustAnalysis": {
    "socialProof": "Testimonials, reviews, logos, user counts",
    "credibilitySignals": "Certifications, awards, media mentions",
    "riskReversals": "Guarantees, free trials, money-back offers",
    "professionalPresence": "Does this look like a legitimate business?"
  },
  "conversionElements": {
    "primaryCta": "Main call-to-action assessment",
    "secondaryCtas": "Supporting conversion paths",
    "formAnalysis": "Form length, field friction, button copy",
    "urgencyScarcity": "Use of time pressure or limited availability",
    "objectionHandling": "Are common concerns addressed?"
  },
  "copyAnalysis": {
    "headline": "Headline effectiveness",
    "subheadline": "Supporting copy strength",
    "benefits": "Are benefits clear and compelling?",
    "features": "Feature presentation and relevance",
    "microcopy": "Button text, form labels, helper text"
  },
  "designAnalysis": {
    "visualHierarchy": "Information architecture and flow",
    "colorPsychology": "Color choices and conversion impact",
    "whitespace": "Breathing room and readability",
    "imagery": "Photo/graphic effectiveness",
    "mobileConsiderations": "How this likely performs on mobile"
  },
  "good": [
    {
      "finding": "Specific conversion strength",
      "why": "Why this drives conversions",
      "impact": "High/Medium/Low"
    },
    {
      "finding": "Another strength",
      "why": "Reasoning",
      "impact": "High/Medium/Low"
    },
    {
      "finding": "Third positive",
      "why": "Evidence",
      "impact": "High/Medium/Low"
    }
  ],
  "bad": [
    {
      "finding": "Conversion friction point",
      "why": "Why this kills conversions",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Step-by-step fix"
    },
    {
      "finding": "Another issue",
      "why": "Impact explanation",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "How to fix"
    },
    {
      "finding": "Third weakness",
      "why": "Why it matters",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Fix instructions"
    }
  ],
  "ugly": [
    {
      "finding": "Critical conversion killer",
      "why": "Why this is bleeding leads",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Urgent fix"
    },
    {
      "finding": "Major trust destroyer",
      "why": "Why visitors bounce",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Immediate action"
    }
  ],
  "competitorKillShot": {
    "headline": "How a competitor landing page could crush this",
    "strategies": [
      "Headline approach that would convert better",
      "Trust signal strategy that would dominate",
      "CTA optimization that would win",
      "Design change that would outperform",
      "Offer structure that would steal conversions"
    ]
  },
  "abTestIdeas": [
    {
      "element": "What to test",
      "hypothesis": "Why this might improve conversions",
      "expectedLift": "Potential improvement"
    },
    {
      "element": "Second test idea",
      "hypothesis": "Reasoning",
      "expectedLift": "Potential improvement"
    },
    {
      "element": "Third test idea",
      "hypothesis": "Reasoning",
      "expectedLift": "Potential improvement"
    }
  ],
  "priorityFixes": [
    {
      "rank": 1,
      "issue": "Highest impact fix",
      "benefit": "Expected improvement (e.g., '+20-40% conversion rate')",
      "difficulty": "Easy/Medium/Hard",
      "timeEstimate": "Time to implement",
      "steps": ["Step 1", "Step 2", "Step 3"]
    },
    {
      "rank": 2,
      "issue": "Second priority",
      "benefit": "Expected improvement",
      "difficulty": "Easy/Medium/Hard",
      "timeEstimate": "Time estimate",
      "steps": ["Step 1", "Step 2", "Step 3"]
    },
    {
      "rank": 3,
      "issue": "Third priority",
      "benefit": "Expected improvement",
      "difficulty": "Easy/Medium/Hard",
      "timeEstimate": "Time estimate",
      "steps": ["Step 1", "Step 2", "Step 3"]
    }
  ]
}

Be ruthlessly specific. Reference actual elements you see. Your fixes should be implementable today.`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://gtm-autopsy.vercel.app',
        'X-Title': 'GTM Autopsy'
      },
      body: JSON.stringify({
        model: model,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: imageType || 'image/png',
                data: imageBase64
              }
            },
            { type: 'text', text: prompt }
          ]
        }],
        max_tokens: 4500,
        temperature: 0
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return Response.json({ error: errorData.error?.message || `API error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return Response.json({ error: 'No response from AI' }, { status: 500 });
    }

    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, content];
      const analysis = JSON.parse(jsonMatch[1]);
      return Response.json({ success: true, analysis });
    } catch (e) {
      console.error('JSON parse error:', e, content);
      return Response.json({ error: 'Failed to parse AI response', raw: content }, { status: 500 });
    }

  } catch (error) {
    console.error('Landing page analysis error:', error);
    return Response.json({ error: error.message || 'Failed to analyze landing page' }, { status: 500 });
  }
}
