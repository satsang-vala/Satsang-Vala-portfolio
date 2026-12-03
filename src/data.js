// Everything personal lives here. Edit this file, not the components.
export const EMAIL = 'satsangvala@gmail.com'
export const GITHUB = 'https://github.com/satsang-vala'
export const LINKEDIN = 'https://www.linkedin.com/in/satsang-vala'
export const LEETCODE = 'https://leetcode.com/u/satsang_123/'

export const skills = [
  { group: 'Programming', items: ['Python', 'SQL', 'MySQL'] },
  { group: 'Data science', items: ['NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'Scikit-learn'] },
  { group: 'AI and ML', items: ['Machine Learning', 'Deep Learning', 'Large Language Models', 'Retrieval-Augmented Generation', 'Whisper', 'Embeddings and semantic search'] },
  { group: 'Tools', items: ['Git and GitHub', 'Tableau', 'Jupyter Notebook', 'VS Code'] },
]

export const projects = [
  {
    title: 'RAG AI Video Question Answering System',
    summary:
      'Ask a question about an educational course video and get an answer along with the video segments and timestamps it came from.',
    features: [
      'Extracts audio from video with FFmpeg',
      'Transcribes speech with OpenAI Whisper, including a Hindi-to-English workflow',
      'Creates embeddings with BGE-M3 through Ollama',
      'Finds relevant segments with cosine similarity',
      'Generates answers with the Grok API',
    ],
    stack: ['Python', 'Whisper', 'FFmpeg', 'Ollama', 'BGE-M3', 'NumPy', 'Pandas', 'Scikit-learn', 'RAG', 'Grok API'],
    repo: 'https://github.com/satsang-vala/RAG-video-search-engine',
    demo: null,
    pipeline: [
      ['Course video', 'Source lectures'],
      ['Audio extraction', 'FFmpeg'],
      ['Transcription', 'Whisper, Hindi to English'],
      ['Embeddings', 'BGE-M3 via Ollama'],
      ['Retrieval', 'Cosine similarity returns segments and timestamps'],
      ['Answer', 'Grok API'],
    ],
  },
  {
    title: 'California House Price Prediction',
    summary:
      'A machine learning project that predicts California housing prices, from exploring the dataset to preprocessing and evaluating a regression model.',
    features: [
      'Exploratory data analysis and visualisation',
      'Scikit-learn preprocessing pipelines',
      'Random Forest regression',
      'Model evaluation',
    ],
    stack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Scikit-learn', 'Machine Learning'],
    repo: 'https://github.com/satsang-vala/California-Housing-Price-Prediction',
    demo: null,
    pipeline: [
      ['Dataset', 'California housing data'],
      ['Exploration', 'Pandas, Matplotlib, Seaborn'],
      ['Preprocessing', 'Scikit-learn pipelines'],
      ['Model', 'Random Forest regression'],
      ['Evaluation', 'Held-out data'],
    ],
  },
]

export const education = [
  { title: 'Jawahar Navodaya Vidyalaya, Porbandar', detail: '12th Standard' },
  { title: 'Vsitr Kadi', detail: 'B.E. in Computer Engineering' },
]

export const certifications = [
  { title: 'Python Data Science', org: 'CodeWithHarry' },
  { title: 'Python with Data Science', org: 'NPTEL, IIT Madras' },
  { title: 'Data Science Internship', org: 'Unified Mentor' },
  { title: 'Job simulation', org: 'Deloitte Forage' },
  { title: 'Tableau course', org: 'Tableau' },
  { title: 'SQL and Python', org: 'CodeWithHarry' },
]

export const experience = [
  {
    role: 'Data Science Intern',
    org: 'Unified Mentor Private Limited',
    period: '', // optional, for example 'Jun to Aug 2025'
    points: [], // optional, add only what you actually did
  },
]
