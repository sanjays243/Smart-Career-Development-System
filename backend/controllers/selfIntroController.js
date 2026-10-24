import { getDB, memoryStore } from '../config/db.js';

const TEMPLATES = [
  {
    id: 'fresher',
    title: 'New Graduate / Entry Level Pitch',
    structure: 'Hi, I am [Name], a passionate [Role] graduate with strong foundation in [Skills]. Recently I built [Highlight], which solved [Problem]. I am eager to apply my analytical mindset and drive to [Target Company].'
  },
  {
    id: 'experienced',
    title: 'Experienced Professional / Senior Pitch',
    structure: 'Hello, my name is [Name]. With [Experience] years in tech, I specialize in [Skills]. At my previous role, I led [Highlight], increasing efficiency by 35%. I thrive at architecting reliable, maintainable systems.'
  },
  {
    id: 'elevator-30s',
    title: '30-Second Quick Elevator Pitch',
    structure: 'I am [Name], a [Role] who turns complex business requirements into fast, intuitive applications using [Skills]. My core strength is [Highlight]. Let us connect!'
  }
];

export const getTemplates = (req, res) => {
  return res.json({ success: true, templates: TEMPLATES });
};

export const generatePitch = (req, res) => {
  const { name, role, experienceYears, skills, highlight, templateId } = req.body;

  const candidateName = name || 'Developer';
  const candidateRole = role || 'Full Stack Engineer';
  const exp = experienceYears || '2';
  const candidateSkills = skills || 'React, Node.js, Express, SQL';
  const candidateHighlight = highlight || 'building resilient microservices and performant UIs';

  let pitch = '';

  if (templateId === 'fresher') {
    pitch = `Hello! My name is ${candidateName}. As an aspiring ${candidateRole}, I have dedicated my efforts to mastering ${candidateSkills}. A key milestone in my journey was ${candidateHighlight}. I am passionate about writing clean, maintainable code and excited to contribute value to a high-performing engineering team.`;
  } else if (templateId === 'elevator-30s') {
    pitch = `Hi! I'm ${candidateName}, a ${candidateRole} specializing in ${candidateSkills}. I excel at ${candidateHighlight}. I'm always looking to connect with teams solving impactful, high-scale engineering challenges.`;
  } else {
    // Default standard pitch
    pitch = `Hello! My name is ${candidateName}. I am a passionate ${candidateRole} with ${exp} years of industry experience. 

My core expertise spans ${candidateSkills}. In my recent work, I specialized in ${candidateHighlight}.

I am excited to bring my technical skills, disciplined problem-solving approach, and commitment to engineering excellence to your team. Thank you!`;
  }

  return res.json({
    success: true,
    pitch,
    wordCount: pitch.split(/\s+/).length,
    estimatedSpeechDuration: '45-60 seconds'
  });
};

export const savePitch = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { title, roleTitle, script } = req.body;

    if (!script) {
      return res.status(400).json({ success: false, message: 'Script text is required.' });
    }

    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [result] = await pool.query(
        'INSERT INTO self_intros (user_id, title, role_title, script) VALUES (?, ?, ?, ?)',
        [userId, title || 'Elevator Pitch', roleTitle || 'Software Engineer', script]
      );
      return res.status(201).json({ success: true, message: 'Pitch saved successfully!', id: result.insertId });
    } else {
      const entry = {
        id: memoryStore.self_intros.length + 1,
        user_id: userId,
        title: title || 'Elevator Pitch',
        role_title: roleTitle || 'Software Engineer',
        script,
        created_at: new Date()
      };
      memoryStore.self_intros.push(entry);
      return res.status(201).json({ success: true, message: 'Pitch saved (Memory mode)!', id: entry.id });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to save pitch.' });
  }
};

export const getSavedPitches = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { pool, isConnected } = getDB();

    if (isConnected && pool) {
      const [rows] = await pool.query(
        'SELECT * FROM self_intros WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );
      return res.json({ success: true, pitches: rows });
    } else {
      const list = memoryStore.self_intros.filter(p => p.user_id === userId);
      return res.json({ success: true, pitches: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch saved pitches.' });
  }
};
