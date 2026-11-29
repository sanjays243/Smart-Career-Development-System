import { generateOutreach } from '../services/aiService.js';

export const createOutreach = async (req, res) => {
  try {
    const { type, candidateName, role, company, skills, highlights } = req.body;
    if (!type) {
      return res.status(400).json({ success: false, message: 'Outreach type is required.' });
    }

    const result = await generateOutreach({
      type,
      candidateName,
      role,
      company,
      skills,
      highlights
    });

    return res.json({
      success: true,
      type,
      ...result
    });
  } catch (err) {
    console.error('Outreach Generation Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate outreach pitch.' });
  }
};
