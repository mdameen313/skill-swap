export const SKILL_CATEGORIES = {
  dev: {
    label: 'Development',
    color: 'indigo',
    class: 'skill-tag-dev',
    skills: ['JavaScript', 'Python', 'React', 'Node.js', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'SQL', 'MongoDB', 'PostgreSQL', 'Docker', 'Git', 'REST APIs', 'GraphQL', 'Next.js', 'Vue.js', 'Angular', 'Flutter', 'Swift', 'Kotlin', 'HTML/CSS', 'Django', 'FastAPI', 'Spring Boot', 'PHP', 'Ruby', 'C#', '.NET', 'Scala', 'Haskell', 'Clojure'],
  },
  cloud: {
    label: 'Cloud & DevOps',
    color: 'blue',
    class: 'skill-tag-cloud',
    skills: ['AWS', 'Azure', 'Google Cloud', 'Kubernetes', 'Docker', 'Jenkins', 'GitLab CI/CD', 'GitHub Actions', 'Terraform', 'CloudFormation', 'Ansible', 'Prometheus', 'ECS', 'Lambda', 'App Engine', 'Cloud Functions', 'EC2', 'S3', 'RDS', 'DynamoDB', 'Firestore', 'BigQuery', 'Cloud Storage', 'Cloud Run', 'Heroku'],
  },
  design: {
    label: 'Design',
    color: 'purple',
    class: 'skill-tag-design',
    skills: ['Figma', 'UI/UX Design', 'Adobe Photoshop', 'Illustrator', 'After Effects', 'Blender', '3D Modeling', 'Motion Graphics', 'Brand Design', 'Prototyping', 'Design Systems', 'Color Theory', 'Typography', 'Wireframing', 'User Research'],
  },
  data: {
    label: 'Data & Science',
    color: 'emerald',
    class: 'skill-tag-data',
    skills: ['Data Science', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Statistics', 'Data Visualization', 'Power BI', 'Tableau', 'R', 'Deep Learning', 'NLP', 'Computer Vision', 'Excel Advanced', 'MATLAB', 'Scikit-learn', 'Jupyter', 'Kaggle'],
  },
  soft: {
    label: 'Soft Skills',
    color: 'amber',
    class: 'skill-tag-soft',
    skills: ['Public Speaking', 'Leadership', 'Communication', 'Time Management', 'Critical Thinking', 'Problem Solving', 'Writing', 'Negotiation', 'Teamwork', 'Project Management', 'Resume Building', 'Interview Prep', 'Networking', 'Entrepreneurship', 'Presentation Skills'],
  },
};

export const ALL_SKILLS = Object.values(SKILL_CATEGORIES).flatMap(c => c.skills);

export function getSkillCategory(skillName) {
  for (const [key, category] of Object.entries(SKILL_CATEGORIES)) {
    if (category.skills.some(s => s.toLowerCase() === skillName.toLowerCase())) {
      return key;
    }
  }
  // Default: try to guess
  const lower = skillName.toLowerCase();
  if (lower.includes('design') || lower.includes('figma') || lower.includes('ui') || lower.includes('ux')) return 'design';
  if (lower.includes('data') || lower.includes('ml') || lower.includes('ai') || lower.includes('learn')) return 'data';
  if (lower.includes('cloud') || lower.includes('aws') || lower.includes('azure') || lower.includes('kubern') || lower.includes('docker') || lower.includes('devops')) return 'cloud';
  if (lower.includes('speak') || lower.includes('lead') || lower.includes('manage') || lower.includes('commun')) return 'soft';
  return 'dev';
}

export function getSkillTagClass(skillName) {
  const cat = getSkillCategory(skillName);
  return SKILL_CATEGORIES[cat]?.class || 'skill-tag-dev';
}

export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
export const BRANCHES = ['CSE', 'ISE', 'ECE', 'ME', 'Civil', 'Other'];

export const STATUS_COLORS = {
  pending: 'text-amber-400 bg-amber-500/20 border-amber-500/30',
  accepted: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30',
  declined: 'text-red-400 bg-red-500/20 border-red-500/30',
  completed: 'text-indigo-400 bg-indigo-500/20 border-indigo-500/30',
};
