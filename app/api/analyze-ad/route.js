export async function POST(request) {
  try {
    const { imageBase64, imageType, adType, targetAudience, businessGoal, platform } = await request.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL_ID || 'anthropic/claude-sonnet-4';

    if (!apiKey) {
      return Response.json({ 
        error: 'OpenRouter API key not configured' 
      }, { status: 500 });
    }

    if (!imageBase64) {
      return Response.json({ 
        error: 'No image provided' 
      }, { status: 400 });
    }

    const prompt = `You are an elite advertising creative director and conversion rate optimization expert. Analyze this ${adType || 'advertisement'} with brutal honesty.

CONTEXT:
- Ad Type: ${adType || 'general advertisement'}
- Platform: ${platform || 'unknown'}
- Target Audience: ${targetAudience || 'general audience'}
- Business Goal: ${businessGoal || 'conversions'}

Analyze EVERYTHING you see: layout, visual hierarchy, copy, colors, imagery, CTA placement, emotional appeal, trust signals, and overall effectiveness.

Provide your analysis in this EXACT JSON format (no markdown, just pure JSON):
{
  "score": 72,
  "verdict": "A punchy one-line verdict on this ad's effectiveness",
  "summary": "2-3 sentence executive summary of what works and what doesn't",
  "visualAnalysis": {
    "hierarchy": "How the eye flows through the ad - what grabs attention first, second, third",
    "colorPsychology": "Analysis of color choices and their emotional/conversion impact",
    "imagery": "Assessment of images/graphics used - do they support or distract?",
    "layout": "Overall composition and use of space"
  },
  "copyAnalysis": {
    "headline": "Assessment of the main headline - does it hook?",
    "bodyText": "Analysis of supporting copy - clear, compelling, or cluttered?",
    "cta": "Call-to-action effectiveness - placement, wording, visibility",
    "voiceTone": "Does the voice match the target audience?"
  },
  "good": [
    {
      "finding": "Specific thing that works well",
      "why": "Why this is effective for the target audience",
      "impact": "High/Medium/Low impact on conversions"
    },
    {
      "finding": "Another strength",
      "why": "Concrete reasoning",
      "impact": "High/Medium/Low"
    },
    {
      "finding": "Third positive",
      "why": "Evidence-based reasoning",
      "impact": "High/Medium/Low"
    }
  ],
  "bad": [
    {
      "finding": "Specific weakness or missed opportunity",
      "why": "Why this hurts conversions",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard to fix",
      "fix": "Step-by-step instructions to improve this"
    },
    {
      "finding": "Another issue",
      "why": "Why it matters",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "How to fix it"
    },
    {
      "finding": "Third weakness",
      "why": "Impact on goals",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Actionable fix"
    }
  ],
  "ugly": [
    {
      "finding": "Critical problem that could be killing conversions",
      "why": "Why this is serious",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Urgent fix instructions"
    },
    {
      "finding": "Major red flag",
      "why": "Why this damages trust or response",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "How to address immediately"
    }
  ],
  "competitorKillShot": {
    "headline": "How a competitor could crush this ad",
    "strategies": [
      "Specific creative approach that would outperform this",
      "Messaging angle that would steal attention",
      "Visual strategy that would dominate",
      "Targeting refinement that would win",
      "Platform-specific tactic to exploit weaknesses"
    ]
  },
  "priorityFixes": [
    {
      "rank": 1,
      "issue": "Most important thing to fix",
      "benefit": "Expected improvement (e.g., '20-30% lift in CTR')",
      "difficulty": "Easy/Medium/Hard",
      "timeEstimate": "How long to implement",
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

Be specific about what you SEE in this ad. Reference actual elements, colors, text, and positioning. Your fixes should be actionable enough that a designer or marketer could implement them today.`;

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
        messages: [
          {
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
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ],
        max_tokens: 4000,
        temperature: 0
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return Response.json({ 
        error: errorData.error?.message || `API error: ${response.status}` 
      }, { status: response.status });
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
    console.error('Ad analysis error:', error);
    return Response.json({ 
      error: error.message || 'Failed to analyze ad' 
    }, { status: 500 });
  }
}
