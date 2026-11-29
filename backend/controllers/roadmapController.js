import { generateCareerRoadmap } from '../services/aiService.js';

const PRESETS = [
  {
    title: 'Frontend to Senior Full-Stack Engineer',
    current: 'Frontend Developer',
    target: 'Senior Full Stack Engineer',
    icon: '⚡',
    description: 'Bridge backend architecture, database indexing, microservices, and system scaling.'
  },
  {
    title: 'Web Developer to AI / Machine Learning Engineer',
    current: 'Full Stack Developer',
    target: 'AI / Machine Learning Engineer',
    icon: '🤖',
    description: 'Master Python, PyTorch, LLM fine-tuning, embeddings, vector databases, and MLOps.'
  },
  {
    title: 'Software Developer to Cloud & DevOps Architect',
    current: 'Software Developer',
    target: 'Cloud & DevOps Architect',
    icon: '☁️',
    description: 'Transition into Docker, Kubernetes, Terraform IaC, AWS/GCP, and CI/CD automation.'
  },
  {
    title: 'College Graduate to Associate Software Engineer',
    current: 'Computer Science Student',
    target: 'Associate Software Engineer',
    icon: '🎓',
    description: 'Master Data Structures & Algorithms, Git, clean architecture, and standard interview tracks.'
  }
];

export const getPresets = (req, res) => {
  return res.json({ success: true, presets: PRESETS });
};

export const generateRoadmap = async (req, res) => {
  try {
    const { currentRole, targetRole } = req.body;
    if (!currentRole || !targetRole) {
      return res.status(400).json({ success: false, message: 'Current role and target role are required.' });
    }

    const roadmap = await generateCareerRoadmap(currentRole, targetRole);
    return res.json({
      success: true,
      currentRole,
      targetRole,
      roadmap
    });
  } catch (err) {
    console.error('Roadmap Generation Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate career roadmap.' });
  }
};
