const express = require('express');
const multer = require('multer');
const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const SKILLS_LIST = [
  // Languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'rust', 'go',
  'swift', 'kotlin', 'php', 'ruby', 'scala', 'r', 'matlab',
  // Frontend
  'react', 'vue', 'angular', 'svelte', 'next.js', 'html', 'css', 'sass',
  'tailwind', 'webpack', 'vite', 'redux', 'graphql',
  // Backend
  'node', 'express', 'django', 'flask', 'fastapi', 'spring', 'rails',
  'rest api', 'microservices', 'grpc',
  // Databases
  'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch',
  'sqlite', 'dynamodb', 'firebase',
  // DevOps / Cloud
  'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'terraform', 'ansible',
  'ci/cd', 'github actions', 'jenkins', 'linux', 'bash',
  // Data / ML
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas',
  'numpy', 'scikit-learn', 'data science', 'data analysis', 'tableau',
  'power bi', 'excel', 'spark', 'hadoop',
  // Other
  'git', 'agile', 'scrum', 'product management', 'figma', 'ux', 'ui design',
  'devops', 'security', 'blockchain', 'ios', 'android',
];

const JOB_TITLE_PATTERNS = [
  /(?:senior|sr\.?|junior|jr\.?|lead|staff|principal|associate)?\s*(?:software|full[\s-]?stack|frontend|front[\s-]end|backend|back[\s-]end|mobile|ios|android|data|devops|cloud|machine learning|ml|ai|platform|infrastructure|embedded|qa|test|security|network|systems|solutions)\s+(?:engineer|developer|architect|scientist|analyst|specialist)/gi,
  /(?:product|engineering|technical|data|design|project|program|marketing|sales|hr|people|finance)\s+(?:manager|director|lead|head|vp|vice president)/gi,
  /(?:ux|ui|product|graphic|visual|interaction)\s+(?:designer|researcher)/gi,
  /(?:data|business|financial|systems|security)\s+analyst/gi,
  /(?:site reliability|platform|cloud|security|network|database)\s+engineer/gi,
  /(?:cto|ceo|cpo|vp|director)\s+of\s+\w+/gi,
];

router.post('/parse', upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    let text = '';
    const mime = req.file.mimetype;

    if (mime === 'application/pdf' || req.file.originalname.endsWith('.pdf')) {
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(req.file.buffer);
      text = data.text;
    } else if (
      mime.includes('word') ||
      mime.includes('openxmlformats') ||
      req.file.originalname.endsWith('.docx')
    ) {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      text = result.value;
    } else {
      // Plain text fallback
      text = req.file.buffer.toString('utf-8');
    }

    const lowerText = text.toLowerCase();

    // Extract skills
    const foundSkills = SKILLS_LIST.filter((skill) =>
      lowerText.includes(skill.toLowerCase())
    );

    // Extract job titles
    const foundTitles = [];
    JOB_TITLE_PATTERNS.forEach((pattern) => {
      const matches = text.match(pattern);
      if (matches) foundTitles.push(...matches);
    });
    const uniqueTitles = [...new Set(foundTitles.map((t) => t.trim()))].slice(0, 5);

    // Extract name (first non-empty line usually)
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const nameLine = lines[0] || '';

    // Extract email
    const emailMatch = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);

    // Build suggested search query
    const primaryTitle = uniqueTitles[0] || lines.find(l => l.length < 60 && l.length > 5) || '';
    const topSkills = foundSkills.slice(0, 5).join(', ');

    res.json({
      name: nameLine.length < 60 ? nameLine : '',
      email: emailMatch ? emailMatch[0] : null,
      skills: [...new Set(foundSkills)],
      suggestedTitles: uniqueTitles,
      suggestedQuery: primaryTitle,
      topSkills,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
