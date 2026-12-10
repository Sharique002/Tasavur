/**
 * AI-Powered Mentor Matching Service
 * Implements a multi-dimensional scoring algorithm with optional OpenAI enhancement
 * 
 * ALGORITHM OVERVIEW:
 * ┌─────────────────────────────────────────────────────────────────┐
 * │                    AI MENTOR MATCHING ENGINE                     │
 * ├─────────────────────────────────────────────────────────────────┤
 * │                                                                 │
 * │  INPUT: Mentorship Request + Available Mentors                  │
 * │                                                                 │
 * │  PHASE 1: Filter (Capacity, Active, Available)                  │
 * │  PHASE 2: Multi-Factor Scoring                                  │
 * │    ├── Skill Match (synonym-expanded)           30%             │
 * │    ├── Domain Match (cross-domain affinity)     15%             │
 * │    ├── Stage Compatibility                      15%             │
 * │    ├── Availability Score                       10%             │
 * │    ├── Rating & Experience Score                10%             │
 * │    ├── Capacity Score                            5%             │
 * │    ├── Semantic AI Score (embeddings)           10%             │
 * │    └── Past Success Rate                         5%             │
 * │  PHASE 3: AI-Powered Analysis (Optional)                        │
 * │    ├── Personalized Match Explanations                          │
 * │    ├── Skill Gap Analysis                                       │
 * │    └── Actionable Recommendations                               │
 * │  PHASE 4: Rank & Return Top Matches                             │
 * │                                                                 │
 * │  OUTPUT: Sorted matches with scores + AI insights               │
 * └─────────────────────────────────────────────────────────────────┘
 */

// =============================================================================
// SKILL TAXONOMY & SYNONYMS (for smarter matching)
// =============================================================================

const SKILL_SYNONYMS = {
  'javascript': ['js', 'node', 'nodejs', 'node.js', 'react', 'vue', 'angular'],
  'python': ['django', 'flask', 'fastapi', 'pytorch', 'tensorflow'],
  'machine learning': ['ml', 'ai', 'deep learning', 'neural networks', 'nlp', 'computer vision'],
  'marketing': ['digital marketing', 'growth hacking', 'seo', 'sem', 'content marketing', 'branding'],
  'fundraising': ['venture capital', 'vc', 'angel investing', 'seed funding', 'series a', 'pitch deck'],
  'sales': ['business development', 'b2b sales', 'enterprise sales', 'lead generation'],
  'product': ['product management', 'product strategy', 'product design', 'ux', 'ui', 'user experience'],
  'finance': ['financial modeling', 'accounting', 'budgeting', 'financial planning', 'unit economics'],
  'operations': ['supply chain', 'logistics', 'process optimization', 'lean', 'agile'],
  'leadership': ['team building', 'management', 'hiring', 'culture', 'organizational design'],
  'legal': ['compliance', 'ip', 'intellectual property', 'contracts', 'regulatory'],
  'data': ['data science', 'analytics', 'data engineering', 'big data', 'visualization'],
  'cloud': ['aws', 'azure', 'gcp', 'devops', 'infrastructure', 'kubernetes', 'docker'],
  'blockchain': ['web3', 'crypto', 'defi', 'smart contracts', 'solidity'],
  'design': ['ui design', 'ux design', 'graphic design', 'figma', 'design systems'],
};

/**
 * Mentor experience relevance by startup stage
 * Maps which mentor traits are most valuable at each startup stage
 */
const STAGE_MENTOR_FIT = {
  'Idea': {
    preferredExpertise: ['product', 'market research', 'validation', 'business model', 'lean startup'],
    experienceRange: [3, 15],
    description: 'Needs guidance on idea validation and market research',
  },
  'MVP': {
    preferredExpertise: ['product', 'engineering', 'user testing', 'mvp', 'prototyping', 'technical'],
    experienceRange: [3, 20],
    description: 'Needs help building and testing the MVP',
  },
  'Early-Stage': {
    preferredExpertise: ['fundraising', 'sales', 'marketing', 'growth', 'product-market fit', 'hiring'],
    experienceRange: [5, 25],
    description: 'Needs support in finding product-market fit and early growth',
  },
  'Growth': {
    preferredExpertise: ['scaling', 'leadership', 'fundraising', 'operations', 'team building', 'strategy'],
    experienceRange: [8, 30],
    description: 'Needs expertise in scaling operations and team',
  },
  'Scale-up': {
    preferredExpertise: ['leadership', 'strategy', 'international', 'ipo', 'm&a', 'enterprise', 'governance'],
    experienceRange: [10, 40],
    description: 'Needs strategic guidance for large-scale operations',
  },
};

// =============================================================================
// SCORE CALCULATION FUNCTIONS
// =============================================================================

/**
 * Calculate synonym-expanded skill match score
 * Uses synonym expansion and partial matching for better results
 * 
 * @param {Array} requestSkills - Skills requested
 * @param {Array} mentorSkills - Mentor's skills/expertise
 * @returns {Object} { score, matchedSkills, missingSkills }
 */
const calculateSkillMatch = (requestSkills, mentorSkills) => {
  if (!requestSkills || requestSkills.length === 0) {
    return { score: 50, matchedSkills: [], missingSkills: [] };
  }
  if (!mentorSkills || mentorSkills.length === 0) {
    return { score: 0, matchedSkills: [], missingSkills: requestSkills };
  }

  const requestNorm = requestSkills.map(s => s.toLowerCase().trim());
  const mentorNorm = mentorSkills.map(s => s.toLowerCase().trim());

  // Expand mentor skills with synonyms
  const expandedMentorSkills = new Set(mentorNorm);
  mentorNorm.forEach(skill => {
    Object.entries(SKILL_SYNONYMS).forEach(([key, synonyms]) => {
      if (skill.includes(key) || synonyms.some(syn => skill.includes(syn))) {
        expandedMentorSkills.add(key);
        synonyms.forEach(syn => expandedMentorSkills.add(syn));
      }
    });
  });

  let exactMatches = 0;
  let synonymMatches = 0;
  let partialMatches = 0;
  const matchedSkills = [];
  const missingSkills = [];

  requestNorm.forEach(requestSkill => {
    // Check exact match
    if (expandedMentorSkills.has(requestSkill)) {
      exactMatches++;
      matchedSkills.push({ skill: requestSkill, type: 'exact' });
      return;
    }

    // Check synonym match
    let foundSynonym = false;
    for (const [key, synonyms] of Object.entries(SKILL_SYNONYMS)) {
      if (requestSkill.includes(key) || synonyms.some(syn => requestSkill.includes(syn))) {
        if (expandedMentorSkills.has(key) || synonyms.some(syn => expandedMentorSkills.has(syn))) {
          synonymMatches++;
          matchedSkills.push({ skill: requestSkill, type: 'synonym' });
          foundSynonym = true;
          break;
        }
      }
    }
    if (foundSynonym) return;

    // Check partial match (substring)
    let foundPartial = false;
    for (const mentorSkill of expandedMentorSkills) {
      if (mentorSkill.includes(requestSkill) || requestSkill.includes(mentorSkill)) {
        partialMatches++;
        matchedSkills.push({ skill: requestSkill, type: 'partial' });
        foundPartial = true;
        break;
      }
    }

    if (!foundPartial) {
      missingSkills.push(requestSkill);
    }
  });

  // Weighted scoring: exact > synonym > partial
  const totalWeight = requestSkills.length;
  const weightedScore = (
    (exactMatches * 1.0) +
    (synonymMatches * 0.75) +
    (partialMatches * 0.5)
  ) / totalWeight;

  return {
    score: Math.min(Math.round(weightedScore * 100), 100),
    matchedSkills,
    missingSkills,
  };
};

/**
 * Calculate domain match score with cross-domain relevance
 * @param {Array} requestDomains - Domains requested
 * @param {Array} mentorDomains - Mentor's domains
 * @returns {Object} { score, matchedDomains }
 */
const calculateDomainMatch = (requestDomains, mentorDomains) => {
  if (!requestDomains || requestDomains.length === 0) {
    return { score: 50, matchedDomains: [] };
  }
  if (!mentorDomains || mentorDomains.length === 0) {
    return { score: 0, matchedDomains: [] };
  }

  // Cross-domain relevance matrix
  const domainAffinity = {
    'FinTech': ['SaaS', 'AI/ML'],
    'HealthTech': ['AI/ML', 'IoT'],
    'EdTech': ['SaaS', 'AI/ML'],
    'E-commerce': ['SaaS', 'FinTech'],
    'SaaS': ['FinTech', 'EdTech', 'E-commerce'],
    'AI/ML': ['HealthTech', 'FinTech', 'EdTech'],
    'IoT': ['HealthTech', 'CleanTech', 'AgriTech'],
    'CleanTech': ['IoT', 'AgriTech'],
    'AgriTech': ['IoT', 'CleanTech'],
    'Other': [],
  };

  let directMatches = 0;
  let affinityMatches = 0;
  const matchedDomains = [];

  requestDomains.forEach(domain => {
    if (mentorDomains.includes(domain)) {
      directMatches++;
      matchedDomains.push({ domain, type: 'direct' });
    } else {
      const relatedDomains = domainAffinity[domain] || [];
      if (relatedDomains.some(rd => mentorDomains.includes(rd))) {
        affinityMatches++;
        matchedDomains.push({ domain, type: 'related' });
      }
    }
  });

  const score = Math.round(((directMatches * 1.0 + affinityMatches * 0.4) / requestDomains.length) * 100);
  return { score: Math.min(score, 100), matchedDomains };
};

/**
 * Calculate startup stage compatibility score
 * Matches mentor experience level to what the startup stage needs
 * 
 * @param {String} startupStage - Startup's current stage
 * @param {Object} mentor - Mentor object
 * @returns {Object} { score, explanation }
 */
const calculateStageCompatibility = (startupStage, mentor) => {
  if (!startupStage || !STAGE_MENTOR_FIT[startupStage]) {
    return { score: 50, explanation: 'Stage information not available' };
  }

  const stageFit = STAGE_MENTOR_FIT[startupStage];
  let score = 0;
  const factors = [];

  // Experience range check (0-40 points)
  const experience = mentor.experience || 0;
  const [minExp, maxExp] = stageFit.experienceRange;
  if (experience >= minExp && experience <= maxExp) {
    const midpoint = (minExp + maxExp) / 2;
    const proximity = 1 - Math.abs(experience - midpoint) / (maxExp - minExp);
    score += Math.round(proximity * 40);
    factors.push(`${experience}yrs experience fits ${startupStage} stage well`);
  } else if (experience < minExp) {
    score += 10;
    factors.push('Slightly less experienced than ideal for this stage');
  } else {
    score += 25;
    factors.push('Highly experienced, may exceed stage requirements');
  }

  // Stage-relevant expertise check (0-60 points)
  const mentorExpertise = (mentor.expertise || []).map(e => e.toLowerCase());
  const relevantSkills = stageFit.preferredExpertise;
  const relevantMatches = relevantSkills.filter(skill =>
    mentorExpertise.some(me => me.includes(skill) || skill.includes(me))
  ).length;
  const expertiseScore = Math.round((relevantMatches / Math.max(relevantSkills.length, 1)) * 60);
  score += expertiseScore;

  if (relevantMatches > 0) {
    factors.push(`Has ${relevantMatches} skills relevant to ${startupStage} startups`);
  }

  return {
    score: Math.min(score, 100),
    explanation: factors.join('. ') || stageFit.description,
  };
};

/**
 * Calculate availability score with time-slot overlap detection
 * @param {Array} preferredTimes - Requested time slots
 * @param {String} mentorAvailability - Mentor availability status
 * @param {Array} mentorPreferredTimes - Mentor's preferred times
 * @returns {Object} { score, overlappingSlots }
 */
const calculateAvailabilityScore = (preferredTimes, mentorAvailability, mentorPreferredTimes) => {
  const statusScores = {
    'Available': 100,
    'Busy': 40,
    'Unavailable': 0,
  };

  let baseScore = statusScores[mentorAvailability] ?? 60;

  let overlappingSlots = 0;
  if (preferredTimes?.length > 0 && mentorPreferredTimes?.length > 0) {
    preferredTimes.forEach(reqSlot => {
      mentorPreferredTimes.forEach(mentorSlot => {
        if (reqSlot.day === mentorSlot.day) {
          overlappingSlots++;
        }
      });
    });

    if (overlappingSlots > 0) {
      baseScore = Math.min(baseScore + overlappingSlots * 15, 100);
    } else if (mentorAvailability === 'Available') {
      baseScore = 70;
    }
  }

  return { score: baseScore, overlappingSlots };
};

/**
 * Calculate rating score with experience & consistency bonus
 * @param {Number} mentorRating - Mentor's rating (0-5)
 * @param {Number} sessionsCompleted - Number of sessions completed
 * @param {Number} totalRatings - Total number of ratings
 * @returns {Object} { score, reliabilityLevel }
 */
const calculateRatingScore = (mentorRating, sessionsCompleted, totalRatings) => {
  const ratingScore = ((mentorRating || 0) / 5) * 60;
  const sessions = sessionsCompleted || 0;
  const experienceBonus = Math.min(Math.sqrt(sessions) * 5, 25);
  const ratings = totalRatings || 0;
  const reliabilityBonus = Math.min(ratings * 3, 15);

  let reliabilityLevel = 'New';
  if (ratings >= 10 && mentorRating >= 4.5) reliabilityLevel = 'Highly Trusted';
  else if (ratings >= 5 && mentorRating >= 4.0) reliabilityLevel = 'Trusted';
  else if (ratings >= 3) reliabilityLevel = 'Established';
  else if (sessions >= 1) reliabilityLevel = 'Active';

  return {
    score: Math.min(Math.round(ratingScore + experienceBonus + reliabilityBonus), 100),
    reliabilityLevel,
  };
};

/**
 * Calculate capacity score
 * @param {Number} currentMentees - Current number of mentees
 * @param {Number} maxMentees - Maximum capacity
 * @returns {Object} { score, availableSlots }
 */
const calculateCapacityScore = (currentMentees, maxMentees) => {
  const max = maxMentees || 5;
  const current = currentMentees || 0;
  if (current >= max) return { score: 0, availableSlots: 0 };

  const availableSlots = max - current;
  return {
    score: Math.round((availableSlots / max) * 100),
    availableSlots,
  };
};

/**
 * Calculate past mentorship success rate
 * @param {Object} mentor - Mentor object
 * @param {Object} request - Current request
 * @param {Array} pastRequests - Previous mentorship requests
 * @returns {Object} { score, successRate }
 */
const calculateSuccessRate = (mentor, request, pastRequests) => {
  if (!pastRequests || pastRequests.length === 0) {
    return { score: 50, successRate: null };
  }

  const mentorPastRequests = pastRequests.filter(pr =>
    pr.selectedMentor?.toString() === mentor._id.toString()
  );

  if (mentorPastRequests.length === 0) {
    return { score: 50, successRate: null };
  }

  const completed = mentorPastRequests.filter(pr => pr.status === 'Completed').length;
  const total = mentorPastRequests.length;
  const successRate = total > 0 ? Math.round((completed / total) * 100) : 50;

  let domainBonus = 0;
  if (request.domains?.length > 0) {
    const domainMatches = mentorPastRequests.filter(pr =>
      pr.status === 'Completed' &&
      pr.domains?.some(d => request.domains.includes(d))
    ).length;
    domainBonus = Math.min(domainMatches * 10, 20);
  }

  return {
    score: Math.min(Math.round(successRate * 0.8 + domainBonus), 100),
    successRate,
  };
};

// =============================================================================
// AI INTEGRATION (OPTIONAL - OPENAI)
// =============================================================================

/**
 * Calculate semantic similarity using OpenAI embeddings
 * @param {String} requestDescription - Request description
 * @param {String} mentorBio - Mentor's bio
 * @returns {Number|null} Score 0-100 or null if unavailable
 */
const calculateSemanticScore = async (requestDescription, mentorBio) => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key') {
    return null;
  }
  if (!requestDescription || !mentorBio) return null;

  try {
    const axios = require('axios');
    const response = await axios.post(
      'https://api.openai.com/v1/embeddings',
      {
        input: [requestDescription, mentorBio],
        model: 'text-embedding-3-small',
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 5000,
      }
    );

    const embeddings = response.data.data;
    if (!embeddings || embeddings.length < 2) return null;

    const similarity = cosineSimilarity(embeddings[0].embedding, embeddings[1].embedding);
    return Math.round(similarity * 100);
  } catch (error) {
    console.error('Semantic score error:', error.message);
    return null;
  }
};

/**
 * Cosine similarity between two vectors
 */
const cosineSimilarity = (vec1, vec2) => {
  if (!vec1 || !vec2 || vec1.length !== vec2.length) return 0;

  let dotProduct = 0, mag1 = 0, mag2 = 0;
  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    mag1 += vec1[i] * vec1[i];
    mag2 += vec2[i] * vec2[i];
  }

  mag1 = Math.sqrt(mag1);
  mag2 = Math.sqrt(mag2);
  if (mag1 === 0 || mag2 === 0) return 0;

  return dotProduct / (mag1 * mag2);
};

/**
 * Generate AI-powered detailed match analysis
 * Provides personalized explanations, skill gap analysis, and recommendations
 * 
 * @param {Object} request - Mentorship request
 * @param {Array} topMatches - Top mentor matches with scores
 * @param {Object} startup - Startup details
 * @returns {Object|null} AI analysis or null
 */
const generateAIMatchAnalysis = async (request, topMatches, startup) => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key') {
    return generateRuleBasedAnalysis(request, topMatches, startup);
  }

  try {
    const axios = require('axios');

    const mentorDetails = topMatches.slice(0, 5).map((match, i) => {
      const m = match.mentorData;
      return `${i + 1}. ${m.name} | Expertise: ${m.expertise?.join(', ')} | Domains: ${m.domains?.join(', ')} | Rating: ${m.rating}/5 | Sessions: ${m.sessionsCompleted} | Score: ${match.score}% | Skills: ${match.skillMatchScore}% | Stage: ${match.stageScore}%`;
    }).join('\n');

    const prompt = `You are an AI mentor matching advisor for a startup incubator. Analyze this matching result.

STARTUP: ${startup?.name || 'N/A'} | Stage: ${startup?.stage || 'N/A'} | Domain: ${startup?.domain || 'N/A'}
REQUEST:
- Topic: ${request.topic}
- Description: ${request.description}
- Skills Needed: ${request.skills?.join(', ')}
- Domains: ${request.domains?.join(', ')}
- Urgency: ${request.urgency}

TOP MATCHED MENTORS:
${mentorDetails}

Provide a JSON response with:
{
  "summary": "2-3 sentence overview of matching results",
  "topRecommendation": "Which mentor and why (1 sentence)",
  "skillGapAnalysis": ["Skills the founder should also develop"],
  "mentorInsights": [
    {"mentorName": "Name", "whyGoodFit": "1 sentence", "consideration": "1 potential concern"}
  ],
  "actionableAdvice": "1-2 sentences of advice for the founder"
}

Return ONLY valid JSON, no markdown.`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are an expert startup mentorship advisor. Always respond with valid JSON only.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    const content = response.data.choices[0]?.message?.content?.trim();
    if (!content) return generateRuleBasedAnalysis(request, topMatches, startup);

    try {
      return JSON.parse(content);
    } catch {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) return JSON.parse(jsonMatch[1].trim());
      return generateRuleBasedAnalysis(request, topMatches, startup);
    }
  } catch (error) {
    console.error('AI analysis error:', error.message);
    return generateRuleBasedAnalysis(request, topMatches, startup);
  }
};

/**
 * Generate rule-based analysis when OpenAI is not available
 * Uses algorithmic heuristics to provide useful insights
 */
const generateRuleBasedAnalysis = (request, topMatches, startup) => {
  if (!topMatches || topMatches.length === 0) {
    return {
      summary: 'No mentors matched your criteria. Consider broadening your skill requirements or domain preferences.',
      topRecommendation: null,
      skillGapAnalysis: [],
      mentorInsights: [],
      actionableAdvice: 'Try adding more general skills or removing domain restrictions to find compatible mentors.',
    };
  }

  const topMatch = topMatches[0];
  const topMentor = topMatch.mentorData;

  // Collect all missing skills across matches
  const allMissingSkills = new Set();
  topMatches.forEach(match => {
    (match.missingSkills || []).forEach(skill => allMissingSkills.add(skill));
  });

  // Generate mentor insights
  const mentorInsights = topMatches.slice(0, 3).map(match => {
    const m = match.mentorData;
    let whyGoodFit = '';
    let consideration = '';

    if (match.skillMatchScore >= 70) {
      whyGoodFit = `Strong skill alignment (${match.skillMatchScore}% match) with your requirements`;
    } else if (match.stageScore >= 70) {
      whyGoodFit = `Excellent experience for ${startup?.stage || 'your'} stage startups`;
    } else if (match.domainMatchScore >= 70) {
      whyGoodFit = `Deep domain expertise in ${m.domains?.join(', ') || 'your field'}`;
    } else {
      whyGoodFit = `Balanced profile with ${match.score}% overall compatibility`;
    }

    if (m.availability === 'Busy') {
      consideration = 'Currently busy - may have limited availability';
    } else if (match.capacityScore < 30) {
      consideration = 'Near capacity - limited mentee slots available';
    } else if ((m.sessionsCompleted || 0) < 3) {
      consideration = 'Relatively new mentor on the platform';
    } else {
      consideration = 'No major concerns identified';
    }

    return { mentorName: m.name, whyGoodFit, consideration };
  });

  // Build summary
  const avgScore = Math.round(topMatches.reduce((sum, m) => sum + m.score, 0) / topMatches.length);
  const summary = `Found ${topMatches.length} compatible mentors with an average match score of ${avgScore}%. ` +
    `Your top match, ${topMentor.name}, scored ${topMatch.score}% based on skill alignment, domain expertise, and ${startup?.stage || 'startup'} stage compatibility.`;

  const stageAdvice = STAGE_MENTOR_FIT[startup?.stage];
  const actionableAdvice = stageAdvice
    ? `As a ${startup.stage} stage startup, focus on ${stageAdvice.description.toLowerCase()}. ${topMentor.name}'s background aligns well with these needs.`
    : `Select a mentor whose expertise closely matches your most urgent challenges. Consider scheduling an initial session to assess chemistry.`;

  return {
    summary,
    topRecommendation: `${topMentor.name} is recommended due to their ${topMatch.score}% match score and expertise in ${topMentor.expertise?.slice(0, 3).join(', ') || 'relevant areas'}.`,
    skillGapAnalysis: Array.from(allMissingSkills).slice(0, 5),
    mentorInsights,
    actionableAdvice,
  };
};

/**
 * Get AI-powered mentor recommendation summary (legacy compatible)
 */
const getAIRecommendationSummary = async (request, topMatches) => {
  if (!topMatches || topMatches.length === 0) return null;
  const analysis = await generateAIMatchAnalysis(request, topMatches, null);
  return analysis?.summary || null;
};

// =============================================================================
// MAIN MATCHING ALGORITHM
// =============================================================================

/**
 * Main AI-powered matching algorithm
 * 
 * @param {Object} request - Mentorship request object
 * @param {Array} mentors - Available mentors
 * @param {Object} options - Matching options
 * @returns {Object} { matches: Array, aiAnalysis: Object|null }
 */
const matchMentors = async (request, mentors, options = {}) => {
  const {
    startup = null,
    pastRequests = [],
    includeAI = true,
    minScore = 0,
    maxResults = 10,
  } = options;

  const matches = [];

  for (const mentor of mentors) {
    // ── PHASE 1: FILTER ──
    const menteesCount = mentor.currentMentees?.length || 0;
    if (menteesCount >= (mentor.maxMentees || 5)) continue;
    if (!mentor.isActive) continue;
    if (mentor.availability === 'Unavailable') continue;

    // ── PHASE 2: MULTI-FACTOR SCORING ──
    const skillResult = calculateSkillMatch(request.skills, mentor.expertise);
    const domainResult = calculateDomainMatch(request.domains, mentor.domains);
    const stageResult = calculateStageCompatibility(startup?.stage || null, mentor);
    const availResult = calculateAvailabilityScore(request.preferredTimes, mentor.availability, mentor.preferredTimes);
    const ratingResult = calculateRatingScore(mentor.rating, mentor.sessionsCompleted, mentor.totalRatings);
    const capacityResult = calculateCapacityScore(mentor.currentMentees?.length, mentor.maxMentees);
    const successResult = calculateSuccessRate(mentor, request, pastRequests);

    let semanticScore = null;
    if (includeAI) {
      semanticScore = await calculateSemanticScore(request.description, mentor.bio || '');
    }

    // ── WEIGHT CONFIGURATION ──
    const weights = {
      skill: 0.30,
      domain: 0.15,
      stage: 0.15,
      availability: 0.10,
      rating: 0.10,
      capacity: 0.05,
      success: 0.05,
      semantic: 0.10,
    };

    let finalScore =
      skillResult.score * weights.skill +
      domainResult.score * weights.domain +
      stageResult.score * weights.stage +
      availResult.score * weights.availability +
      ratingResult.score * weights.rating +
      capacityResult.score * weights.capacity +
      successResult.score * weights.success;

    if (semanticScore !== null) {
      finalScore += semanticScore * weights.semantic;
    } else {
      const redistFactor = 1 / (1 - weights.semantic);
      finalScore *= redistFactor;
    }

    finalScore = Math.round(finalScore * 100) / 100;
    if (finalScore < minScore) continue;

    matches.push({
      mentor: mentor._id,
      mentorData: {
        _id: mentor._id,
        user: mentor.user,
        name: mentor.name,
        expertise: mentor.expertise,
        domains: mentor.domains,
        bio: mentor.bio,
        rating: mentor.rating,
        sessionsCompleted: mentor.sessionsCompleted,
        availability: mentor.availability,
        avatar: mentor.avatar,
        company: mentor.company,
        title: mentor.title,
        experience: mentor.experience,
        languages: mentor.languages,
      },
      score: finalScore,
      skillMatchScore: skillResult.score,
      domainMatchScore: domainResult.score,
      stageScore: stageResult.score,
      availabilityScore: availResult.score,
      ratingScore: ratingResult.score,
      capacityScore: capacityResult.score,
      successScore: successResult.score,
      semanticScore,
      matchedSkills: skillResult.matchedSkills,
      missingSkills: skillResult.missingSkills,
      matchedDomains: domainResult.matchedDomains,
      stageExplanation: stageResult.explanation,
      reliabilityLevel: ratingResult.reliabilityLevel,
      availableSlots: capacityResult.availableSlots,
      overlappingTimeSlots: availResult.overlappingSlots,
      pastSuccessRate: successResult.successRate,
      status: 'Suggested',
    });
  }

  // Sort by score (descending)
  matches.sort((a, b) => b.score - a.score);
  const topMatches = matches.slice(0, maxResults);

  // ── PHASE 3: AI ANALYSIS ──
  let aiAnalysis = null;
  if (includeAI && topMatches.length > 0) {
    try {
      aiAnalysis = await generateAIMatchAnalysis(request, topMatches, startup);
    } catch (error) {
      console.error('AI analysis error:', error.message);
      aiAnalysis = generateRuleBasedAnalysis(request, topMatches, startup);
    }
  }

  return { matches: topMatches, aiAnalysis };
};

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  matchMentors,
  calculateSkillMatch,
  calculateDomainMatch,
  calculateStageCompatibility,
  calculateAvailabilityScore,
  calculateRatingScore,
  calculateCapacityScore,
  calculateSuccessRate,
  calculateSemanticScore,
  cosineSimilarity,
  generateAIMatchAnalysis,
  generateRuleBasedAnalysis,
  getAIRecommendationSummary,
  SKILL_SYNONYMS,
  STAGE_MENTOR_FIT,
};
