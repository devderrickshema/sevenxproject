/**
 * Job Recommendation Engine
 * Uses TF-IDF inspired keyword similarity scoring to match users to jobs
 */

/**
 * Tokenize and normalize a string into keywords
 * @param {string} text
 * @returns {string[]} array of lowercase tokens
 */
const tokenize = (text = '') => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
};

/**
 * Calculate cosine similarity between two keyword arrays
 * @param {string[]} setA
 * @param {string[]} setB
 * @returns {number} similarity score 0..1
 */
const cosineSimilarity = (setA, setB) => {
  if (!setA.length || !setB.length) return 0;

  // Build term frequency maps
  const freqA = {};
  const freqB = {};

  setA.forEach((term) => { freqA[term] = (freqA[term] || 0) + 1; });
  setB.forEach((term) => { freqB[term] = (freqB[term] || 0) + 1; });

  // Dot product
  const allTerms = new Set([...Object.keys(freqA), ...Object.keys(freqB)]);
  let dotProduct = 0;
  let magA = 0;
  let magB = 0;

  allTerms.forEach((term) => {
    const a = freqA[term] || 0;
    const b = freqB[term] || 0;
    dotProduct += a * b;
    magA += a * a;
    magB += b * b;
  });

  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (Math.sqrt(magA) * Math.sqrt(magB));
};

/**
 * Score a job against a user profile
 * @param {object} job - Job document
 * @param {object} userProfile - User profile object
 * @returns {number} score 0..100
 */
const scoreJobForUser = (job, userProfile) => {
  let score = 0;

  // 1. Skills similarity (weight: 40%)
  const userSkills = (userProfile.skills || []).map((s) => s.toLowerCase());
  const jobSkills = (job.skills || []).map((s) => s.toLowerCase());
  if (userSkills.length && jobSkills.length) {
    const skillOverlap = userSkills.filter((s) => jobSkills.includes(s)).length;
    const skillScore = skillOverlap / Math.max(userSkills.length, jobSkills.length);
    score += skillScore * 40;
  }

  // 2. Job title similarity (weight: 30%)
  if (userProfile.preferredJobTitle) {
    const userTitleTokens = tokenize(userProfile.preferredJobTitle);
    const jobTitleTokens = tokenize(job.title);
    const titleSimilarity = cosineSimilarity(userTitleTokens, jobTitleTokens);
    score += titleSimilarity * 30;

    // Also compare with job description tokens for broader matching
    const descTokens = tokenize(job.description).slice(0, 100); // limit for perf
    const descSimilarity = cosineSimilarity(userTitleTokens, descTokens);
    score += descSimilarity * 5;
  }

  // 3. Location match (weight: 15%)
  if (userProfile.preferredLocation && job.location) {
    const userLoc = userProfile.preferredLocation.toLowerCase();
    const jobLoc = job.location.toLowerCase();
    if (jobLoc.includes(userLoc) || userLoc.includes(jobLoc)) {
      score += 15;
    } else if (job.isRemote || userProfile.preferredJobType === 'remote') {
      score += 8; // Partial credit for remote
    }
  }

  // 4. Job type match (weight: 10%)
  if (userProfile.preferredJobType && job.jobType) {
    if (userProfile.preferredJobType === job.jobType) {
      score += 10;
    }
  }

  // 5. Experience level match (weight: 5%)
  if (userProfile.experienceLevel && job.experienceLevel) {
    if (userProfile.experienceLevel === job.experienceLevel) {
      score += 5;
    }
  }

  // Bonus: Featured jobs get a small boost
  if (job.isFeatured) score += 2;

  return Math.min(Math.round(score), 100);
};

/**
 * Get recommended jobs for a user
 * @param {object[]} jobs - Array of active job documents
 * @param {object} userProfile - User profile object
 * @param {number} limit - Max results
 * @returns {object[]} Scored and sorted job array
 */
const getRecommendedJobs = (jobs, userProfile, limit = 6) => {
  // If user has no profile data, return featured/recent jobs
  const hasProfile =
    (userProfile.skills && userProfile.skills.length > 0) ||
    userProfile.preferredJobTitle ||
    userProfile.preferredLocation;

  if (!hasProfile) {
    return jobs
      .filter((j) => j.status === 'active')
      .sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.createdAt - a.createdAt)
      .slice(0, limit)
      .map((j) => ({ ...j.toObject?.() ?? j, matchScore: 0, matchReason: 'Popular jobs' }));
  }

  // Score all active jobs
  const scored = jobs
    .filter((j) => j.status === 'active')
    .map((job) => {
      const score = scoreJobForUser(job, userProfile);
      const reasons = [];

      if (userProfile.skills?.length) {
        const jobSkills = (job.skills || []).map((s) => s.toLowerCase());
        const matched = (userProfile.skills || []).filter((s) =>
          jobSkills.includes(s.toLowerCase())
        );
        if (matched.length) reasons.push(`Matches your skills: ${matched.slice(0, 3).join(', ')}`);
      }
      if (userProfile.preferredLocation && job.location.toLowerCase().includes(userProfile.preferredLocation.toLowerCase())) {
        reasons.push('Matches your preferred location');
      }
      if (userProfile.preferredJobType === job.jobType) {
        reasons.push(`Matches your preferred job type`);
      }

      return {
        ...(job.toObject?.() ?? job),
        matchScore: score,
        matchReason: reasons.length ? reasons[0] : 'Recommended for you',
      };
    });

  // Sort by score desc, then by date
  return scored
    .sort((a, b) => b.matchScore - a.matchScore || b.createdAt - a.createdAt)
    .slice(0, limit);
};

module.exports = { getRecommendedJobs, scoreJobForUser };
