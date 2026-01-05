export async function POST(request) {
  try {
    const { slides, deckType, targetAudience, businessGoal, askAmount, industry } = await request.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL_ID || 'anthropic/claude-sonnet-4';

    if (!apiKey) {
      return Response.json({ error: 'OpenRouter API key not configured' }, { status: 500 });
    }

    if (!slides || slides.length === 0) {
      return Response.json({ error: 'No slides provided' }, { status: 400 });
    }

    const prompt = `You are an elite pitch deck consultant who has helped raise billions in funding and close enterprise deals. Analyze this ${deckType || 'pitch deck'} with brutal honesty.

CONTEXT:
- Deck Type: ${deckType || 'pitch deck'}
- Industry: ${industry || 'unknown'}
- Target Audience: ${targetAudience || 'investors/decision makers'}
- Business Goal: ${businessGoal || 'funding/deal closure'}
${askAmount ? `- Ask Amount: ${askAmount}` : ''}
- Number of Slides: ${slides.length}

Analyze the ENTIRE deck: story arc, slide flow, design consistency, data visualization, persuasion structure, and overall deal-closing potential.

Provide your analysis in this EXACT JSON format (no markdown, just pure JSON):
{
  "score": 72,
  "verdict": "A punchy one-line verdict on this deck's effectiveness",
  "summary": "2-3 sentence executive summary of the deck's strengths and fatal flaws",
  "storyAnalysis": {
    "narrativeArc": "Does the deck tell a compelling story? Assessment of beginning-middle-end",
    "problemSetup": "How well is the problem/pain point established?",
    "solutionClarity": "Is the solution clear and compelling?",
    "proofPoints": "Quality of evidence, traction, and social proof",
    "askClarity": "Is what you're asking for crystal clear?"
  },
  "slideFlow": {
    "openingHook": "Does slide 1 grab attention?",
    "logicalProgression": "Do slides flow logically?",
    "pacing": "Is information revealed at the right pace?",
    "closingStrength": "Does the ending compel action?"
  },
  "designAnalysis": {
    "consistency": "Visual consistency across slides",
    "readability": "Can this be read from the back of the room?",
    "dataVisualization": "Are charts/graphs effective?",
    "brandPresence": "Professional brand presentation",
    "slideClutter": "Information density assessment"
  },
  "persuasionAnalysis": {
    "credibilitySignals": "Team, traction, logos, testimonials",
    "emotionalAppeal": "Does it connect emotionally?",
    "logicalArgument": "Is the business case sound?",
    "urgencyCreation": "Why now? Why you?",
    "objectionHandling": "Are likely objections addressed?"
  },
  "slideBySlide": [
    {
      "slideNumber": 1,
      "purpose": "What this slide is trying to do",
      "effectiveness": "High/Medium/Low",
      "issue": "Main problem (if any)",
      "fix": "Quick improvement"
    }
  ],
  "good": [
    {
      "finding": "Specific strength",
      "why": "Why this works",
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
      "finding": "Specific weakness",
      "why": "Why this hurts your chances",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "How to fix"
    },
    {
      "finding": "Another issue",
      "why": "Impact",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Fix instructions"
    },
    {
      "finding": "Third weakness",
      "why": "Why it matters",
      "impact": "High/Medium/Low",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Fix"
    }
  ],
  "ugly": [
    {
      "finding": "Critical flaw that could kill the deal",
      "why": "Why this is fatal",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Urgent fix"
    },
    {
      "finding": "Major red flag",
      "why": "Deal-breaker explanation",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Immediate action"
    }
  ],
  "competitorKillShot": {
    "headline": "How a competitor pitching the same investors could crush you",
    "strategies": [
      "Story angle that would be more compelling",
      "Data presentation that would dominate",
      "Team positioning that would win confidence",
      "Market framing that would be more attractive",
      "Ask structure that would close faster"
    ]
  },
  "missingSlides": [
    "Slide that should be added and why",
    "Another missing element",
    "Third gap in the deck"
  ],
  "slideOrder": {
    "current": "Brief description of current order",
    "recommended": "Recommended reordering and why"
  },
  "priorityFixes": [
    {
      "rank": 1,
      "issue": "Most critical fix",
      "benefit": "Expected improvement (e.g., 'Addresses #1 investor objection')",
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

Be brutally specific. Reference actual slide content. Your feedback should be actionable enough to implement before the next pitch.`;

    // Build message content with all slide images
    const messageContent = [];
    
    for (let i = 0; i < slides.length; i++) {
      messageContent.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: slides[i].type || 'image/png',
          data: slides[i].data
        }
      });
      messageContent.push({
        type: 'text',
        text: `[SLIDE ${i + 1}${slides[i].notes ? ` - Notes: ${slides[i].notes}` : ''}]`
      });
    }
    
    messageContent.push({ type: 'text', text: prompt });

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
        messages: [{ role: 'user', content: messageContent }],
        max_tokens: 5000,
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
    console.error('Deck analysis error:', error);
    return Response.json({ error: error.message || 'Failed to analyze deck' }, { status: 500 });
  }
}
