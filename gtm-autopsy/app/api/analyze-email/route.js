export async function POST(request) {
  try {
    const { imageBase64, imageType, emailHtml, emailType, targetAudience, businessGoal, industry } = await request.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_MODEL_ID || 'anthropic/claude-sonnet-4';

    if (!apiKey) {
      return Response.json({ error: 'OpenRouter API key not configured' }, { status: 500 });
    }

    if (!imageBase64 && !emailHtml) {
      return Response.json({ error: 'No email content provided - upload a screenshot or paste HTML' }, { status: 400 });
    }

    const prompt = `You are an elite email marketing strategist and conversion optimization expert. Analyze this ${emailType || 'marketing email'} with brutal honesty.

CONTEXT:
- Email Type: ${emailType || 'marketing email'}
- Industry: ${industry || 'unknown'}
- Target Audience: ${targetAudience || 'general audience'}
- Business Goal: ${businessGoal || 'conversions/clicks'}

${emailHtml ? `EMAIL HTML/TEXT:\n${emailHtml}\n` : ''}

Analyze EVERYTHING: subject line potential, preview text, header design, body layout, copy effectiveness, CTA placement, mobile readability, spam triggers, and overall conversion potential.

Provide your analysis in this EXACT JSON format (no markdown, just pure JSON):
{
  "score": 72,
  "verdict": "A punchy one-line verdict on this email's effectiveness",
  "summary": "2-3 sentence executive summary",
  "structureAnalysis": {
    "subjectLine": "Assessment of subject line (if visible) - open rate potential",
    "previewText": "Preview text effectiveness",
    "header": "Header/logo area analysis",
    "bodyLayout": "Overall structure and scanability",
    "footer": "Footer completeness and compliance"
  },
  "copyAnalysis": {
    "headline": "Main headline effectiveness",
    "bodyText": "Body copy assessment - clarity, persuasion, length",
    "cta": "Call-to-action analysis - wording, placement, visibility",
    "personalization": "Level and effectiveness of personalization",
    "urgency": "Use of urgency/scarcity tactics"
  },
  "designAnalysis": {
    "visualHierarchy": "How the eye flows through the email",
    "colorScheme": "Color choices and their impact",
    "imagery": "Image usage and effectiveness",
    "whitespace": "Use of spacing and breathing room",
    "mobileReadiness": "How this will render on mobile"
  },
  "deliverabilityFlags": {
    "spamTriggers": "Potential spam filter issues",
    "imageToTextRatio": "Balance of images vs text",
    "linkDensity": "Number and placement of links",
    "complianceIssues": "CAN-SPAM/GDPR concerns"
  },
  "good": [
    {
      "finding": "Specific thing that works well",
      "why": "Why this is effective",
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
      "why": "Why this hurts performance",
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
      "finding": "Critical problem killing opens/clicks",
      "why": "Why this is serious",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Urgent fix"
    },
    {
      "finding": "Major red flag",
      "why": "Damage explanation",
      "impact": "High",
      "difficulty": "Easy/Medium/Hard",
      "fix": "Immediate action"
    }
  ],
  "competitorKillShot": {
    "headline": "How a competitor could crush this email",
    "strategies": [
      "Subject line approach that would get higher opens",
      "Design change that would dominate",
      "Copy angle that would outperform",
      "CTA strategy that would win clicks",
      "Personalization tactic to steal engagement"
    ]
  },
  "subjectLineAlternatives": [
    "Better subject line option 1",
    "Better subject line option 2",
    "Better subject line option 3"
  ],
  "priorityFixes": [
    {
      "rank": 1,
      "issue": "Most important fix",
      "benefit": "Expected improvement (e.g., '+15-25% open rate')",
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

Be specific about what you SEE. Reference actual content, colors, and layout choices.`;

    const messages = [{
      role: 'user',
      content: imageBase64 ? [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: imageType || 'image/png',
            data: imageBase64
          }
        },
        { type: 'text', text: prompt }
      ] : prompt
    }];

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
        messages: messages,
        max_tokens: 4000,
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
    console.error('Email analysis error:', error);
    return Response.json({ error: error.message || 'Failed to analyze email' }, { status: 500 });
  }
}
