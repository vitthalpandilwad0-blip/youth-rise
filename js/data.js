/* ==========================================================================
   YouthRISE — Comprehensive Opportunity & Profile Seed Dataset
   ========================================================================== */

const SEED_PROFILE_DEMO = {
  name: "Aarav Sharma",
  age: 20,
  educationLevel: "Undergraduate (B.Tech)",
  degreeBranch: "Computer Science & Engineering (AIML)",
  yearSemester: "2nd Year / 4th Semester",
  location: "Pune, Maharashtra, India",
  interests: ["Artificial Intelligence", "Machine Learning", "Web Development", "Hackathons", "Open Source"],
  technicalSkills: [
    { name: "Python", level: "Intermediate" },
    { name: "Machine Learning", level: "Basic" },
    { name: "Web Development", level: "Basic" },
    { name: "Git", level: "Basic" },
    { name: "SQL", level: "Basic" },
    { name: "Statistics", level: "Basic" }
  ],
  softSkills: ["Problem Solving", "Analytical Thinking", "Team Collaboration", "Communication"],
  careerGoal: "Machine Learning Engineer",
  preferredTypes: ["Internships", "Hackathons", "Projects", "Scholarships", "Courses"],
  availableTime: "15 hours/week",
  workMode: "Remote / Hybrid",
  expectedStipend: "₹15,000 - ₹25,000/month",
  github: "https://github.com/aarav-cse-ml",
  linkedin: "https://linkedin.com/in/aarav-sharma-aiml",
  portfolio: "https://aarav-sharma.dev",
  resumeText: `AARAV SHARMA
Pune, Maharashtra | aarav.sharma@email.com | github.com/aarav-cse-ml | linkedin.com/in/aarav-sharma-aiml

EDUCATION:
B.Tech in Computer Science & Engineering (AIML) - 2nd Year (CGPA: 8.7/10)
Pune Institute of Applied Technology, 2024 - 2028

TECHNICAL SKILLS:
Languages: Python, C++, HTML5, CSS3, JavaScript (Basics)
Frameworks & Libraries: NumPy, Pandas, Scikit-learn (Basic), Flask
Tools: Git, VS Code, Google Colab

PROJECTS:
1. Student Performance Predictor (Python, Scikit-learn, Flask)
   - Trained linear regression model on student test scores achieving 82% R2 score.
   - Built a lightweight Flask interface for predicting exam results based on study hours.

2. Responsive Campus Event Portal (HTML, CSS, JavaScript)
   - Created responsive multi-page web platform for college club announcements.

CERTIFICATIONS & ACHIEVEMENTS:
- Python for Everybody (Coursera)
- Finalist, College CodeSprint 2025
- Active Member, Google Developer Student Club`,
  opportunityReadinessScore: 72,
  resumeScore: 74,
  xp: 340,
  level: 3,
  levelName: "Builder"
};

const OPPORTUNITIES_DATABASE = [
  {
    id: "opp-1",
    title: "AI Research & Machine Learning Intern",
    organization: "NexGen AI Labs",
    orgVerified: true,
    trustScore: "verified", // verified, review, warning
    type: "Internships",
    domain: "AI/ML",
    location: "Remote / Bengaluru, India",
    region: "India",
    workMode: "Remote",
    paid: true,
    stipend: "₹22,000/month",
    duration: "3 Months",
    difficulty: "Intermediate",
    eligibility: "2nd to 4th Year B.Tech CSE/IT/Data Science students with Python knowledge",
    requiredSkills: [
      { name: "Python", requiredLevel: "Advanced" },
      { name: "Machine Learning", requiredLevel: "Intermediate" },
      { name: "SQL", requiredLevel: "Intermediate" },
      { name: "Git", requiredLevel: "Basic" },
      { name: "Statistics", requiredLevel: "Intermediate" }
    ],
    deadline: "2026-09-06", // 3 days
    closingSoon: true,
    trending: true,
    newlyAdded: false,
    equalOpportunity: true,
    description: "Work with senior researchers on predictive models, computer vision pipelines, and fine-tuning lightweight transformer models for automated edge devices.",
    officialSource: "https://nexgenailabs.ai/careers/internships-2026",
    benefits: "Certificate, Mentorship from AI Scientists, Pre-Placement Offer (PPO) potential",
    whyMatch: "Strong alignment with your CSE AIML background, Python programming base, and Machine Learning Engineer career goal.",
    skillsToImprove: "SQL (query optimization) and inferential Statistics are required at intermediate level."
  },
  {
    id: "opp-2",
    title: "National GenAI & Agentic Hackathon 2026",
    organization: "Ministry of Electronics & IT + TechNexus",
    orgVerified: true,
    trustScore: "verified",
    type: "Hackathons",
    domain: "AI/ML",
    location: "Online / Hybrid Finale in New Delhi",
    region: "India",
    workMode: "Online",
    paid: true,
    stipend: "₹5,00,000 Prize Pool + Cloud Credits",
    duration: "48 Hours",
    difficulty: "Intermediate",
    eligibility: "Open to all enrolled college students (teams of 2-4)",
    teamSize: "2 - 4 Members",
    requiredSkills: [
      { name: "Python", requiredLevel: "Intermediate" },
      { name: "Machine Learning", requiredLevel: "Basic" },
      { name: "Web Development", requiredLevel: "Intermediate" },
      { name: "Git", requiredLevel: "Basic" },
      { name: "APIs", requiredLevel: "Intermediate" }
    ],
    deadline: "2026-09-04", // 1 day
    closingSoon: true,
    trending: true,
    newlyAdded: true,
    equalOpportunity: true,
    description: "Build cutting-edge agentic workflows and AI solutions tackling public healthcare, rural education, and smart agricultural logistics.",
    officialSource: "https://genai-hackathon.gov.in",
    benefits: "Direct incubation fast-track, ₹5L cash pool, Google Cloud API credits",
    whyMatch: "Matches your interests in AI Hackathons and allows you to team up to build an end-to-end prototype.",
    skillsToImprove: "FastAPI / REST API integration and frontend dashboard connectivity."
  },
  {
    id: "opp-3",
    title: "Python & Machine Learning Certification Track",
    organization: "Global AI Tech Initiative",
    orgVerified: true,
    trustScore: "verified",
    type: "Certifications",
    domain: "Data Science",
    location: "Self-Paced Online",
    region: "Global",
    workMode: "Online",
    paid: false,
    stipend: "100% Free with Sponsored Certification Exam",
    duration: "6 Weeks",
    difficulty: "Beginner to Intermediate",
    eligibility: "College students pursuing STEM degrees",
    requiredSkills: [
      { name: "Python", requiredLevel: "Basic" },
      { name: "Statistics", requiredLevel: "Basic" }
    ],
    deadline: "2026-09-28", // within 30 days
    closingSoon: false,
    trending: true,
    newlyAdded: true,
    equalOpportunity: true,
    description: "Comprehensive industry-recognized credentials covering data preprocessing, exploratory data analysis, regression, classification, and model deployment.",
    officialSource: "https://globalaitech.org/certify",
    benefits: "Free industry badge, verified certificate, 5 capstone project templates",
    whyMatch: "Directly bridges your basic ML knowledge towards intermediate readiness.",
    skillsToImprove: "Complete hands-on assignments on Pandas and Scikit-learn."
  },
  {
    id: "opp-4",
    title: "EmpowerYouth STEM Merit Scholarship 2026",
    organization: "Tata Trust & YouthRISE Foundation",
    orgVerified: true,
    trustScore: "verified",
    type: "Scholarships",
    domain: "Research",
    location: "Maharashtra & Pan-India",
    region: "India",
    workMode: "Online",
    paid: true,
    stipend: "₹60,000/year + Laptop Grant",
    duration: "Academic Year 2026-27",
    difficulty: "All Levels",
    eligibility: "Undergraduate students in 1st or 2nd year of B.Tech/B.Sc STEM with >75% or 7.5 CGPA, family income < 8 LPA",
    requiredSkills: [
      { name: "Academic Performance", requiredLevel: "Intermediate" }
    ],
    deadline: "2026-09-10", // within 7 days
    closingSoon: true,
    trending: false,
    newlyAdded: false,
    equalOpportunity: true,
    description: "Merit-cum-means scholarship aimed at promising engineering and science students with high academic dedication and community involvement.",
    officialSource: "https://empoweryouth.org/stem-scholarship",
    benefits: "Direct bank transfer ₹60,000, 1-on-1 industry mentor, research project stipend",
    whyMatch: "Your 8.7 CGPA and 2nd-year B.Tech standing make you an ideal applicant.",
    skillsToImprove: "Prepare income certificate and faculty recommendation letters."
  },
  {
    id: "opp-5",
    title: "Junior Computer Vision & ML Intern",
    organization: "Cognitive Robotics Pvt Ltd",
    orgVerified: true,
    trustScore: "verified",
    type: "Internships",
    domain: "Robotics",
    location: "Pune, Maharashtra, India",
    region: "In My State",
    workMode: "Hybrid",
    paid: true,
    stipend: "₹18,000/month",
    duration: "6 Months",
    difficulty: "Intermediate",
    eligibility: "Engineering students in Pune region with OpenCV & Python experience",
    requiredSkills: [
      { name: "Python", requiredLevel: "Intermediate" },
      { name: "Machine Learning", requiredLevel: "Intermediate" },
      { name: "OpenCV", requiredLevel: "Basic" },
      { name: "Git", requiredLevel: "Basic" }
    ],
    deadline: "2026-09-18",
    closingSoon: false,
    trending: false,
    newlyAdded: true,
    equalOpportunity: false,
    description: "Assist our autonomous robotics team in camera calibration, YOLO object tracking, and embedded ROS pipeline debugging.",
    officialSource: "https://cognitiverobotics.in/internships",
    benefits: "Hands-on robotics hardware lab access, Pune transport subsidy, PPO option",
    whyMatch: "Located right in your home city of Pune with high overlap in Python and machine learning.",
    skillsToImprove: "Basic OpenCV and convolutional neural network fundamentals."
  },
  {
    id: "opp-6",
    title: "Full-Stack Web & AI Dashboard Developer",
    organization: "Skyline Cloud Solutions",
    orgVerified: true,
    trustScore: "verified",
    type: "Internships",
    domain: "Web Development",
    location: "Remote",
    region: "Global",
    workMode: "Remote",
    paid: true,
    stipend: "₹20,000/month",
    duration: "3 Months",
    difficulty: "Intermediate",
    eligibility: "Students with hands-on React/Next.js and REST API knowledge",
    requiredSkills: [
      { name: "Web Development", requiredLevel: "Intermediate" },
      { name: "Python", requiredLevel: "Intermediate" },
      { name: "SQL", requiredLevel: "Intermediate" },
      { name: "Git", requiredLevel: "Basic" }
    ],
    deadline: "2026-10-15",
    closingSoon: false,
    trending: true,
    newlyAdded: false,
    equalOpportunity: true,
    description: "Develop interactive analytics portals, chart visualizations, and AI assistant chat widgets for enterprise SaaS clients.",
    officialSource: "https://skylinecloud.io/careers",
    benefits: "Flexible hours (15-20 hrs/week), modern tech stack experience, work-from-home allowance",
    whyMatch: "Great opportunity to solidify your web development foundations alongside Python data backends.",
    skillsToImprove: "Build at least one full-stack project demonstrating database CRUD and REST APIs."
  },
  {
    id: "opp-7",
    title: "Rural & Underserved Tech Mentorship Fellowship",
    organization: "EqualEd Foundation & NASSCOM",
    orgVerified: true,
    trustScore: "verified",
    type: "Mentorship",
    domain: "Social Impact",
    location: "Remote Pan-India",
    region: "India",
    workMode: "Remote",
    paid: true,
    stipend: "₹10,000 Learning Grant + Free 1:1 Mentorship",
    duration: "4 Months",
    difficulty: "Beginner Friendly",
    eligibility: "Tier 2/3 college students, rural or economically weaker backgrounds",
    requiredSkills: [
      { name: "Eagerness to Learn", requiredLevel: "Basic" },
      { name: "Basic Coding", requiredLevel: "Basic" }
    ],
    deadline: "2026-09-08", // within 7 days
    closingSoon: true,
    trending: true,
    newlyAdded: true,
    equalOpportunity: true,
    description: "Bridging the tier-1/tier-3 tech opportunity divide. Weekly 1:1 mentorship from Google/Microsoft engineers, free mock interviews, and career counseling.",
    officialSource: "https://equaled.org/fellowship",
    benefits: "Free 1:1 mentor matching, laptop micro-grant, guaranteed resume review",
    whyMatch: "Perfect for accelerating your profile with zero fees and high personalized support.",
    skillsToImprove: "Complete personal statement and portfolio showcase."
  },
  {
    id: "opp-8",
    title: "Blockchain & Decentralized Identity Hackathon",
    organization: "Web3 Scholars Guild",
    orgVerified: false,
    trustScore: "review",
    type: "Hackathons",
    domain: "Blockchain",
    location: "Online",
    region: "Global",
    workMode: "Online",
    paid: true,
    stipend: "$15,000 in Grants",
    duration: "3 Days",
    difficulty: "Advanced",
    eligibility: "Open to global college coders",
    teamSize: "1 - 5 Members",
    requiredSkills: [
      { name: "Solidity", requiredLevel: "Intermediate" },
      { name: "Web Development", requiredLevel: "Intermediate" },
      { name: "Git", requiredLevel: "Intermediate" }
    ],
    deadline: "2026-10-30",
    closingSoon: false,
    trending: false,
    newlyAdded: false,
    equalOpportunity: false,
    description: "Build decentralized student credential verification mechanisms on EVM-compatible chains.",
    officialSource: "https://web3guild.net/hackathon",
    benefits: "Direct developer grants, VC pitch access",
    whyMatch: "Lower match due to specialized smart contract prerequisites.",
    skillsToImprove: "Smart contract development and Web3.js / Ethers.js."
  },
  {
    id: "opp-9",
    title: "Suspicious Remote Data Entry & Typing Gig",
    organization: "FastCash Global Services",
    orgVerified: false,
    trustScore: "warning",
    type: "Jobs",
    domain: "Business",
    location: "Remote",
    region: "Global",
    workMode: "Remote",
    paid: true,
    stipend: "₹50,000/week (Claims)",
    duration: "Flexible",
    difficulty: "None",
    eligibility: "Requires upfront ₹999 security deposit for software kit",
    requiredSkills: [
      { name: "Typing", requiredLevel: "Basic" }
    ],
    deadline: "2026-09-05",
    closingSoon: true,
    trending: false,
    newlyAdded: true,
    equalOpportunity: false,
    description: "CAUTION: Flagged by YouthRISE Trust Engine. Asking for registration fee or bank OTP.",
    officialSource: "http://unverified-fast-jobs.xyz",
    benefits: "None",
    whyMatch: "Not recommended. Security warning triggered.",
    skillsToImprove: "Do not apply."
  },
  {
    id: "opp-10",
    title: "Women In AI & Cloud Fellowship 2026",
    organization: "Ada Lovelace Initiative & AWS",
    orgVerified: true,
    trustScore: "verified",
    type: "Scholarships",
    domain: "Cloud Computing",
    location: "Remote / Hybrid",
    region: "India",
    workMode: "Remote",
    paid: true,
    stipend: "₹75,000 Stipend + AWS Free Tier $500",
    duration: "6 Months",
    difficulty: "Intermediate",
    eligibility: "Female students enrolled in tech/engineering degree programs across India",
    requiredSkills: [
      { name: "Python", requiredLevel: "Basic" },
      { name: "Cloud Fundamentals", requiredLevel: "Basic" }
    ],
    deadline: "2026-09-25",
    closingSoon: false,
    trending: true,
    newlyAdded: false,
    equalOpportunity: true,
    description: "Dedicated fellowship empowering women engineering leaders with hands-on AWS cloud certifications, AI micro-projects, and top tech leadership sessions.",
    officialSource: "https://adalovelace.org/fellowship",
    benefits: "AWS Certified Practitioner exam voucher, ₹75k cash award, mentorship",
    whyMatch: "High-impact opportunity with premier industry backing.",
    skillsToImprove: "Basic cloud architecture concepts."
  }
];

const PREDEFINED_PROJECTS = [
  {
    id: "proj-1",
    title: "Student Performance & At-Risk Predictor",
    domain: "AI/ML",
    difficulty: "Beginner to Intermediate",
    technology: "Python, Scikit-learn, Pandas, Streamlit",
    timeRequired: "1 - 2 Weeks",
    problemStatement: "Educational institutions struggle to identify struggling students early in the semester before semester-end exams.",
    objective: "Build an end-to-end predictive machine learning model with an intuitive student progress dashboard.",
    keyFeatures: [
      "Exploratory Data Analysis with correlation heatmaps",
      "Multiple model comparisons (Linear Regression, Random Forest, Decision Tree)",
      "Interactive Streamlit web interface for teacher parameter adjustments",
      "Automated PDF report generation with intervention suggestions"
    ],
    steps: [
      "Step 1: Clean and preprocess student academic and attendance dataset using Pandas.",
      "Step 2: Train regression and classification models; evaluate using MSE and F1-score.",
      "Step 3: Save model artifact using Joblib / Pickle.",
      "Step 4: Build web dashboard with input sliders for study hours, attendance %, and previous test scores.",
      "Step 5: Deploy free on Streamlit Cloud or Hugging Face Spaces."
    ],
    githubStructure: `student-performance-predictor/
├── data/
│   └── student_data.csv
├── notebooks/
│   └── 01_eda_and_model_training.ipynb
├── app/
│   ├── app.py
│   └── model.pkl
├── requirements.txt
└── README.md`,
    resumeBullet: "Engineered an end-to-end student performance prediction tool using Python, Scikit-learn, and Streamlit, reaching 86% accuracy across 1,000+ benchmark profiles with real-time risk classification.",
    futureImprovements: "Integrate LLM-generated customized study schedules for at-risk students."
  },
  {
    id: "proj-2",
    title: "AI Resume & ATS Optimization Analyzer",
    domain: "AI/ML",
    difficulty: "Intermediate",
    technology: "Python, NLP, SpaCy, Sentence-Transformers, FastAPI",
    timeRequired: "2 - 3 Weeks",
    problemStatement: "Students submit generic resumes that fail Applicant Tracking Systems (ATS) keyword matching, leading to high rejection rates.",
    objective: "Develop an automated resume scoring and semantic keyword comparison engine.",
    keyFeatures: [
      "PDF and DOCX text extraction with structural section parsing",
      "Semantic similarity calculation using cosine distance on Sentence-BERT embeddings",
      "Missing critical technical keywords and action verb identification",
      "Actionable feedback generator highlighting quantifiable achievements"
    ],
    steps: [
      "Step 1: Implement PDF extraction using PyPDF2 or pdfminer.six.",
      "Step 2: Extract technical skills using custom Named Entity Recognition (NER) in SpaCy.",
      "Step 3: Calculate semantic overlap with job description via sentence-transformers.",
      "Step 4: Generate score out of 100 with red/yellow/green color indicators.",
      "Step 5: Provide REST API with FastAPI and interactive frontend UI."
    ],
    githubStructure: `ai-resume-ats-analyzer/
├── backend/
│   ├── main.py
│   ├── parser.py
│   └── scorer.py
├── frontend/
│   └── index.html
├── models/
│   └── skills_dictionary.json
├── requirements.txt
└── README.md`,
    resumeBullet: "Architected an AI-powered ATS resume evaluator with NLP (SpaCy, SBERT) that parses resume PDFs, scores skill alignment against job descriptions, and identifies critical competency gaps.",
    futureImprovements: "Automated LaTeX resume formatting and bullet point rewrite suggestions."
  },
  {
    id: "proj-3",
    title: "College FAQ & Academic Chatbot",
    domain: "AI/ML",
    difficulty: "Beginner",
    technology: "Python, LangChain / ChromaDB, Hugging Face, Gradio",
    timeRequired: "1 Week",
    problemStatement: "Students waste hours searching university portals for exam timetables, syllabus documents, and scholarship deadlines.",
    objective: "Create a Retrieval-Augmented Generation (RAG) assistant that accurately answers college queries from official PDFs.",
    keyFeatures: [
      "PDF chunking and embedding storage in lightweight vector database",
      "Zero-hallucination semantic search answering college inquiries",
      "Source document citations with exact page references",
      "Dark-mode mobile responsive chat UI"
    ],
    steps: [
      "Step 1: Collect college circulars, student handbook, and academic syllabus PDFs.",
      "Step 2: Split text into 500-token chunks with 50-token overlap.",
      "Step 3: Generate embeddings with all-MiniLM-L6-v2 and store in ChromaDB.",
      "Step 4: Query vector store and prompt LLM to summarize answer strictly from sources.",
      "Step 5: Package in Gradio interface and push to HuggingFace Spaces."
    ],
    githubStructure: `college-faq-bot/
├── documents/
│   └── syllabus_and_circulars/
├── vector_store/
├── rag_engine.py
├── app.py
├── requirements.txt
└── README.md`,
    resumeBullet: "Built a college-specific RAG chatbot using LangChain and vector embeddings to answer academic queries with 94% source attribution accuracy, cutting routine inquiry resolution time.",
    futureImprovements: "Voice interaction support in regional languages (Hindi, Marathi)."
  },
  {
    id: "proj-4",
    title: "Fake News & Misinformation Detection Engine",
    domain: "Data Science",
    difficulty: "Intermediate",
    technology: "Python, NLTK, TF-IDF, PassiveAggressiveClassifier, Flask",
    timeRequired: "2 Weeks",
    problemStatement: "Viral misinformation spreads rapidly across social media platforms without verifiable veracity scores.",
    objective: "Train a text classification pipeline to classify news headlines as authentic or misleading.",
    keyFeatures: [
      "Text preprocessing (tokenization, stop-word removal, lemmatization)",
      "TF-IDF vectorizer matrix transformation",
      "PassiveAggressiveClassifier with 93% test accuracy",
      "Confidence score percentage breakdown"
    ],
    steps: [
      "Step 1: Load Kaggle Fake News dataset (20,000+ labeled articles).",
      "Step 2: Clean punctuation, URLs, and lower-case text using regex.",
      "Step 3: Train TF-IDF vectorizer and split 80/20 train/test.",
      "Step 4: Benchmark Naive Bayes vs PassiveAggressive vs Logistic Regression.",
      "Step 5: Export serialized model and build test web client."
    ],
    githubStructure: `fake-news-detector/
├── data/
│   └── news.csv
├── src/
│   ├── preprocess.py
│   └── train.py
├── web/
│   ├── app.py
│   └── templates/index.html
└── README.md`,
    resumeBullet: "Developed an automated news authenticity classifier utilizing TF-IDF and PassiveAggressive algorithm, achieving 93.4% accuracy across 20k+ news articles with live confidence metrics.",
    futureImprovements: "Browser extension for real-time fact-checking on Twitter / LinkedIn."
  },
  {
    id: "proj-5",
    title: "Personalized Course & Learning Recommendation System",
    domain: "AI/ML",
    difficulty: "Intermediate",
    technology: "Python, Collaborative Filtering, Cosine Similarity, FastAPI",
    timeRequired: "2 - 3 Weeks",
    problemStatement: "Learners encounter choice paralysis when choosing from thousands of technical tutorials and courses.",
    objective: "Design a hybrid recommendation system combining content-based filtering and user skill profile matching.",
    keyFeatures: [
      "Skill-vector dot product scoring",
      "Dynamic course difficulty level step-up",
      "Prerequisite roadmap generation"
    ],
    steps: [
      "Step 1: Scrape or curate 500+ free tech courses with skill tags.",
      "Step 2: Compute TF-IDF matrix for course syllabus descriptions.",
      "Step 3: Measure user skill vector similarity against course vectors.",
      "Step 4: Rank and filter out already completed topics.",
      "Step 5: Serve recommendations via REST endpoints."
    ],
    githubStructure: `learning-recommender/
├── data/
│   └── courses.json
├── engine/
│   └── recommender.py
├── api/
│   └── main.py
└── README.md`,
    resumeBullet: "Created a personalized learning recommendation engine implementing hybrid collaborative and content-based filtering, matching student skill gaps to curated courses with 89% user preference correlation.",
    futureImprovements: "Integration with YouTube API for real-time tutorial playlists."
  }
];

const PREDEFINED_MENTORS = [
  {
    id: "mentor-1",
    name: "Dr. Ananya Sharma",
    title: "Principal AI Scientist at TechNova",
    domain: "AI/ML",
    skills: ["Machine Learning", "Deep Learning", "NLP", "Python", "Research Publications"],
    experience: "12+ Years",
    company: "TechNova (Ex-Google Brain)",
    availability: "Weekends (2 slots left)",
    rating: 4.9,
    sessionsConducted: 142,
    bio: "Passionate about mentoring young engineering students in AI research, open-source projects, and publishing their first peer-reviewed papers.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80"
  },
  {
    id: "mentor-2",
    name: "Rohan Verma",
    title: "Lead Data Engineer & ML Systems",
    domain: "Data Science",
    skills: ["SQL", "Python", "MLOps", "Spark", "Cloud Pipelines"],
    experience: "8+ Years",
    company: "Swiggy Infrastructure",
    availability: "Thursday evenings",
    rating: 4.8,
    sessionsConducted: 98,
    bio: "Helping college students bridge academic theory with real-world high-throughput data systems and production ML deployments.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
  },
  {
    id: "mentor-3",
    name: "Priya Patel",
    title: "Staff Frontend Architect",
    domain: "Web Development",
    skills: ["React", "TypeScript", "UI/UX", "Next.js", "System Design"],
    experience: "9+ Years",
    company: "Zomato",
    availability: "Sunday mornings",
    rating: 5.0,
    sessionsConducted: 110,
    bio: "Guidance on cracking top tech frontend roles, mastering modern JavaScript ecosystems, and creating standout portfolios.",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80"
  },
  {
    id: "mentor-4",
    name: "Vikram Nair",
    title: "AI Startup Founder & Tech Speaker",
    domain: "AI/ML",
    skills: ["Startups", "Generative AI", "Product Architecture", "Fundraising"],
    experience: "10+ Years",
    company: "CogniPath AI (YC W24)",
    availability: "Bi-weekly Saturdays",
    rating: 4.9,
    sessionsConducted: 76,
    bio: "Mentoring student founders and aspiring ML engineers on turning side-projects into funded venture startups.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
  }
];

const PREDEFINED_PEER_POSTS = [
  {
    id: "peer-1",
    author: "Sneha Kulkarni",
    college: "COEP Tech Pune",
    year: "3rd Year CSE",
    seeking: "Looking for an AI/ML Teammate",
    event: "National GenAI Hackathon 2026",
    description: "Our team has 2 developers (1 Frontend React specialist and 1 FastAPI/Backend engineer). We need an enthusiastic AIML student who can work with Hugging Face models, embeddings, and prompt orchestration.",
    tags: ["AI/ML", "Python", "Hackathon", "GenAI"],
    responses: 3,
    postedTime: "2 hours ago"
  },
  {
    id: "peer-2",
    author: "Kabir Mehta",
    college: "VJTI Mumbai",
    year: "2nd Year IT",
    seeking: "Looking for a UI/UX & Tailwind Designer",
    event: "Smart India Hackathon (Internal Round)",
    description: "Building a rural healthcare appointment and telemedicine web application. We need someone passionate about clean, mobile-first accessible design in Figma & Tailwind CSS.",
    tags: ["UI/UX", "TailwindCSS", "Figma", "Social Impact"],
    responses: 5,
    postedTime: "5 hours ago"
  },
  {
    id: "peer-3",
    author: "Tanya Sen",
    college: "NIT Trichy",
    year: "2nd Year ECE",
    seeking: "Study Partner for SQL & Data Structures",
    event: "30-Day Interview Prep Challenge",
    description: "Starting the 30-day LeetCode + SQL interview preparation sprint tomorrow. Looking for an accountability study partner to solve 2 problems daily and do code reviews together.",
    tags: ["SQL", "DSA", "Study Partner", "LeetCode"],
    responses: 7,
    postedTime: "Yesterday"
  }
];

const PREDEFINED_COURSES = [
  {
    id: "course-1",
    title: "Complete Python for Data Science & AI",
    platform: "YouthRISE Academy",
    skills: ["Python", "NumPy", "Pandas"],
    duration: "15 Hours",
    difficulty: "Beginner to Intermediate",
    progress: 100,
    status: "Completed",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=400&q=80",
    url: "#",
    free: true
  },
  {
    id: "course-2",
    title: "Statistics & Probability for Machine Learning",
    platform: "MIT OpenCourseWare & YouthRISE",
    skills: ["Statistics", "Probability", "Hypothesis Testing"],
    duration: "20 Hours",
    difficulty: "Intermediate",
    progress: 60,
    status: "In Progress",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80",
    url: "#",
    free: true
  },
  {
    id: "course-3",
    title: "SQL & Relational Database Mastery for Developers",
    platform: "Stanford Online Free Track",
    skills: ["SQL", "PostgreSQL", "Database Design"],
    duration: "18 Hours",
    difficulty: "Intermediate",
    progress: 30,
    status: "In Progress",
    image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=400&q=80",
    url: "#",
    free: true
  },
  {
    id: "course-4",
    title: "Machine Learning with Scikit-Learn & Math Foundations",
    platform: "YouthRISE AI Guild",
    skills: ["Machine Learning", "Scikit-Learn", "Model Evaluation"],
    duration: "25 Hours",
    difficulty: "Intermediate",
    progress: 40,
    status: "In Progress",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=400&q=80",
    url: "#",
    free: true
  },
  {
    id: "course-5",
    title: "Modern Full-Stack Development with Tailwind & React",
    platform: "OpenTech Free Curriculum",
    skills: ["Web Development", "React", "Tailwind CSS"],
    duration: "30 Hours",
    difficulty: "Beginner",
    progress: 75,
    status: "In Progress",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=400&q=80",
    url: "#",
    free: true
  }
];

const INITIAL_APPLICATIONS = [
  {
    id: "app-101",
    opportunityId: "opp-1",
    title: "AI Research & Machine Learning Intern",
    organization: "NexGen AI Labs",
    status: "Applied", // Wishlist, Preparing, Applied, Shortlisted, Interview, Selected, Rejected
    appliedDate: "2026-08-30",
    deadline: "2026-09-06",
    notes: "Submitted tailored resume and student performance predictor project link.",
    interviewDate: ""
  },
  {
    id: "app-102",
    opportunityId: "opp-2",
    title: "National GenAI & Agentic Hackathon 2026",
    organization: "Ministry of Electronics & IT",
    status: "Shortlisted",
    appliedDate: "2026-08-25",
    deadline: "2026-09-04",
    notes: "Round 1 abstract accepted! Preparing presentation and prototype demo.",
    interviewDate: "2026-09-04 10:00 AM"
  },
  {
    id: "app-103",
    opportunityId: "opp-4",
    title: "EmpowerYouth STEM Merit Scholarship",
    organization: "Tata Trust",
    status: "Preparing",
    appliedDate: "",
    deadline: "2026-09-10",
    notes: "Gathering college semester transcripts and income statement.",
    interviewDate: ""
  },
  {
    id: "app-104",
    opportunityId: "opp-5",
    title: "Junior Computer Vision Intern",
    organization: "Cognitive Robotics",
    status: "Wishlist",
    appliedDate: "",
    deadline: "2026-09-18",
    notes: "Need to brush up OpenCV before applying.",
    interviewDate: ""
  },
  {
    id: "app-105",
    opportunityId: "opp-7",
    title: "Rural Tech Mentorship Fellowship",
    organization: "EqualEd Foundation",
    status: "Interview",
    appliedDate: "2026-08-20",
    deadline: "2026-09-08",
    notes: "1:1 Mentor matching interview scheduled with Dr. Ananya.",
    interviewDate: "2026-09-05 04:30 PM"
  }
];
