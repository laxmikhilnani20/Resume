(function (root) {
  'use strict';

  // Knowledge base for the local "Ask Laxmi" assistant.
  // Facts come from Laxmi's latest resume, the portfolio content and the project READMEs.
  const KB = [
    {
      id: 'intro',
      question: 'Who is Laxmi Khilnani?',
      keywords: [
        'who is she',
        'who is laxmi',
        'laxmi khilnani',
        'about laxmi',
        'introduction',
        'introduce',
        'background',
        'profile',
        'overview',
        'ai engineer',
        'summary'
      ],
      answer: "Laxmi Khilnani is a B.Tech Computer Science and Engineering graduate from Symbiosis International University, Nagpur, with a CGPA of 8.47/10.0. She works as an AI Engineer, Data Analyst and Researcher, and is currently a Graduate Engineer Trainee (AI Engineering) at National Highways Infra Trust (NHIT). She is based in Nagpur, India, and has engineering experience across NHIT, HCL Technologies, Baseraa, HumanizeIQ, Infosys, First Impression Technologies and Meta Craftlab, along with 3 IEEE publications and a published patent.",
      links: [
        { label: "Open Laxmi's builder profile", case: 'about:builder' },
        { label: 'See technical depth', case: 'about:technical' },
        { label: 'Go to About', section: 'about' }
      ]
    },
    {
      id: 'nhit',
      question: 'What does Laxmi do at NHIT?',
      keywords: [
        'nhit',
        'national highways',
        'national highways infra trust',
        'graduate engineer trainee',
        'highway',
        'rag pipelines',
        'operational metrics',
        'contracts'
      ],
      answer: "Laxmi is a Graduate Engineer Trainee (AI Engineering) at National Highways Infra Trust (NHIT), India, from October 2026 to present. She builds domain-specific RAG pipelines across highway infrastructure documentation, regulatory compliances and contracts, and works with Microsoft Power Automate workflows that integrate LLM orchestration to extract and validate operational metrics.",
      links: [
        { label: 'Open the NHIT case study', case: 'experience:nhit' },
        { label: 'Go to Experience', section: 'experience' }
      ]
    },
    {
      id: 'hcl',
      question: 'What did Laxmi do at HCL Technologies?',
      keywords: [
        'hcl',
        'hcl technologies',
        'academic trainee',
        'data engineering',
        'snowflake schemas',
        'pl/sql',
        'plsql',
        'virtual warehouses',
        'query optimisation',
        'stored procedures',
        'triggers'
      ],
      answer: "Laxmi worked as an Academic Trainee (Data Engineering) at HCL Technologies in Nagpur, India, from March 2026 to October 2026. She worked on Snowflake schemas, virtual warehouses and query optimisation, wrote PL/SQL stored procedures, functions and triggers, and built Python scripts for extraction, transformation and validation of data.",
      links: [
        { label: 'Open the HCL case study', case: 'experience:hcl' },
        { label: 'Go to Experience', section: 'experience' }
      ]
    },
    {
      id: 'baseraa',
      question: 'What did Laxmi do at Baseraa?',
      keywords: [
        'baseraa',
        'parkq',
        'part-time ai intern',
        'generative models',
        'ad creatives',
        'ad creative generation',
        'bengaluru'
      ],
      answer: "Laxmi was a Part-time AI Intern at Baseraa in Bengaluru, India (Remote), from December 2025 to March 2026. She delivered an end-to-end Automatic License Plate Recognition (ALPR) system for PARKQ with custom OCR pipelines, and researched generative models for ad creative generation.",
      links: [
        { label: 'Open the Baseraa case study', case: 'experience:baseraa' },
        { label: 'See the License Plate Detection project', case: 'project:license-plate' }
      ]
    },
    {
      id: 'humanizeiq',
      question: 'What did Laxmi do at HumanizeIQ?',
      keywords: [
        'humanizeiq',
        'project aura',
        '3d ai tutor',
        'ai tutor',
        'dify',
        'n8n',
        'ats resume parser',
        'outreach pipeline',
        'ai engineer intern'
      ],
      answer: "Laxmi was an AI Engineer Intern at HumanizeIQ in New Jersey, USA (Remote), from July 2025 to October 2025. She built Project Aura, an interactive 3D AI tutor using Google GenAI Studio and Hugging Face Transformers, and a chained LLM sales outreach pipeline sent through Dify and n8n. She also worked on sequential LLM pipelines and an ATS resume parser.",
      links: [
        { label: 'Open the HumanizeIQ case study', case: 'experience:humanizeiq' },
        { label: 'Go to Experience', section: 'experience' }
      ]
    },
    {
      id: 'infosys',
      question: 'What did Laxmi do at Infosys?',
      keywords: [
        'infosys',
        'springboard',
        'infosys springboard',
        'springboard intern',
        'legal compliance',
        'vector knowledge base',
        'rag legal',
        'retrieval prompts'
      ],
      answer: "Laxmi was a Springboard Intern at Infosys (Remote) from December 2024 to February 2025. She built an end-to-end RAG legal compliance checker that included a vector knowledge base, retrieval and generation prompts, and a full-stack interface for end users.",
      links: [
        { label: 'Open the Infosys Springboard case study', case: 'experience:infosys' },
        { label: 'See the AI-Powered Compliance Checker project', case: 'project:compliance-checker' }
      ]
    },
    {
      id: 'first-impression',
      question: 'What did Laxmi do at First Impression Technologies?',
      keywords: [
        'first impression',
        'first impression technologies',
        'data science intern',
        'dashboards',
        'snowflake dashboards',
        'business trends',
        'data visualisation'
      ],
      answer: "Laxmi was a Data Science Intern at First Impression Technologies in Nagpur, India, from July 2024 to August 2024. She handled large datasets in Snowflake and Python, and built interactive Snowflake dashboards that made business trends easier to identify.",
      links: [
        { label: 'Open the First Impression case study', case: 'experience:first-impression' },
        { label: 'Go to Experience', section: 'experience' }
      ]
    },
    {
      id: 'meta-craftlab',
      question: 'What did Laxmi do at Meta Craftlab?',
      keywords: [
        'meta craftlab',
        'craftlab',
        'front-end engineer',
        'frontend engineer',
        'frontend',
        'sveltekit',
        'svelte',
        'agile'
      ],
      answer: "Laxmi was a Front-End Engineer Intern at Meta Craftlab (Remote) from June 2024 to July 2024. She built SvelteKit components in an Agile team, connected the frontend to backend APIs, and worked through Git-managed workflows.",
      links: [
        { label: 'Open the Meta Craftlab case study', case: 'experience:meta-craftlab' },
        { label: 'Go to Experience', section: 'experience' }
      ]
    },
    {
      id: 'experience-list',
      question: "What is Laxmi's work experience?",
      keywords: [
        'experience',
        'work experience',
        'employment',
        'companies',
        'roles',
        'career history',
        'jobs',
        'where has she worked',
        'employers',
        'internships'
      ],
      answer: "Laxmi has 7 roles on the portfolio: Graduate Engineer Trainee (AI Engineering) at NHIT (Oct 2026–Present); Academic Trainee (Data Engineering) at HCL Technologies (Mar–Oct 2026); Part-time AI Intern at Baseraa (Dec 2025–Mar 2026); AI Engineer Intern at HumanizeIQ (Jul–Oct 2025); Springboard Intern at Infosys (Dec 2024–Feb 2025); Data Science Intern at First Impression Technologies (Jul–Aug 2024); and Front-End Engineer Intern at Meta Craftlab (Jun–Jul 2024).",
      links: [
        { label: 'Explore Experience', section: 'experience' },
        { label: 'Open the NHIT case study', case: 'experience:nhit' },
        { label: 'Open the HCL case study', case: 'experience:hcl' }
      ]
    },
    {
      id: 'education',
      question: 'Where did Laxmi study?',
      keywords: [
        'education',
        'study',
        'studied',
        'university',
        'college',
        'degree',
        'b.tech',
        'btech',
        'cgpa',
        'graduated',
        'symbiosis',
        'where did she study'
      ],
      answer: "Laxmi studied at Symbiosis International University, Nagpur, where she earned a B.Tech in Computer Science & Engineering from 2022 to 2026 and graduated with a CGPA of 8.47/10.0. Her coursework covered data structures and algorithms, operating systems, computer networks, DBMS, machine learning, web technologies, software engineering, artificial intelligence and data science. She speaks Hindi (Native) and English (Professional).",
      links: [
        { label: 'Open the education case study', case: 'education:sit' },
        { label: 'Go to Education', section: 'education' }
      ]
    },
    {
      id: 'data-analyst',
      question: 'Is Laxmi a good fit for a data analyst role?',
      keywords: [
        'data analyst',
        'data analytics',
        'analyst',
        'data analysis',
        'sql',
        'pandas',
        'numpy',
        'power bi',
        'tableau',
        'ibm spss',
        'spss',
        'data visualization',
        'analytics'
      ],
      answer: "Yes — Laxmi works as a Data Analyst alongside her AI engineering and research work, with hands-on experience in SQL, PL/SQL, Pandas, NumPy, Power BI, Tableau, Snowflake, Streamlit and IBM SPSS. She built the Macro-Economic Predictive Engine with 35+ ensemble models and a Streamlit dashboard, created interactive Snowflake dashboards at First Impression Technologies, and worked on Snowflake schemas and PL/SQL at HCL Technologies. She also holds the IBM Data Science Professional certification.",
      links: [
        { label: 'Open the Macro-Economic Predictive Engine', case: 'project:macro-forecast' },
        { label: 'Open the First Impression case study', case: 'experience:first-impression' },
        { label: 'Open the HCL case study', case: 'experience:hcl' },
        { label: 'Go to Skills', section: 'skills' }
      ]
    },
    {
      id: 'ai-ml-skills',
      question: "What are Laxmi's AI and machine learning skills?",
      keywords: [
        'skills',
        'what are her skills',
        'technical skills',
        'ai ml',
        'machine learning',
        'deep learning',
        'nlp',
        'computer vision',
        'llm',
        'llms',
        'rag',
        'agentic workflows',
        'llm chaining',
        'prompt engineering',
        'tensorflow',
        'scikit-learn',
        'hugging face',
        'opencv',
        'langchain',
        'agentic'
      ],
      answer: "Laxmi's AI and ML toolkit includes Python, RAG pipelines, agentic workflows, LLM chaining and prompt engineering, NLP, computer vision and deep learning. She works with TensorFlow, Scikit-learn, Hugging Face Transformers, OpenCV, LangChain, Dify and n8n, and has applied these skills to products such as Project Aura, the RAG compliance checker and real-time face matching.",
      links: [
        { label: 'Go to Skills', section: 'skills' },
        { label: 'Open the technical profile', case: 'about:technical' }
      ]
    },
    {
      id: 'programming',
      question: 'Which programming languages does Laxmi know?',
      keywords: [
        'programming',
        'programming languages',
        'programming language',
        'python',
        'sql',
        'pl/sql',
        'c++',
        'javascript',
        'typescript',
        'java',
        'coding',
        'developer'
      ],
      answer: "Laxmi programs in Python, SQL, PL/SQL, C++, JavaScript (ES6+), TypeScript and Java. She uses Python for data pipelines, machine learning and computer vision, SQL and PL/SQL for data warehousing and Snowflake work, and JavaScript/TypeScript for frontend development such as SvelteKit components at Meta Craftlab.",
      links: [
        { label: 'Go to Skills', section: 'skills' },
        { label: 'Open the technical profile', case: 'about:technical' }
      ]
    },
    {
      id: 'tools',
      question: 'Which tools and platforms does Laxmi use?',
      keywords: [
        'tools',
        'toolkit',
        'platforms',
        'microsoft power automate',
        'power automate',
        'gcp',
        'snowflake',
        'mongodb',
        'rest apis',
        'docker',
        'streamlit',
        'dify',
        'n8n',
        'power bi',
        'tableau',
        'ibm spss'
      ],
      answer: "Laxmi works with Microsoft Power Automate, Google Cloud Platform (GCP), Snowflake, MongoDB, REST APIs, Git, Docker, Streamlit, Dify and n8n. She also uses Power BI, Tableau and IBM SPSS for data analysis and visualisation, and Git-managed workflows for collaboration.",
      links: [
        { label: 'Go to Skills', section: 'skills' },
        { label: 'Open the technical profile', case: 'about:technical' }
      ]
    },
    {
      id: 'projects',
      question: "What are Laxmi's strongest projects?",
      keywords: [
        'projects',
        'project',
        'strongest projects',
        'portfolio projects',
        'what has she built',
        'showcase'
      ],
      answer: "Laxmi's portfolio highlights 6 projects: Real-Time Missing Person Detection (MTCNN + FaceNet, Flask, PyTorch, Docker), the Macro-Economic Predictive Engine (35+ ensemble models, Streamlit), the AI-Powered Compliance Checker (RAG legal assistant from Infosys Springboard), Blockchain Event Verification (tamper-proof event records for SIT Nagpur), License Plate Detection (YOLOv5 ONNX + Tesseract OCR) and a Full-Stack Quiz Application (React, Python, SQL).",
      links: [
        { label: 'Go to Projects', section: 'projects' },
        { label: 'Open the Missing Person Detection project', case: 'project:missing-person' },
        { label: 'Open the Macro-Economic Predictive Engine', case: 'project:macro-forecast' }
      ]
    },
    {
      id: 'project-missing-person',
      question: 'What is the Real-Time Missing Person Detection project?',
      keywords: [
        'missing person',
        'face recognition',
        'face matching',
        'mtcnn',
        'facenet',
        'flask',
        'pytorch',
        'rtsp',
        'ip cameras',
        'cctv',
        'multithreading'
      ],
      answer: "The Real-Time Missing Person Detection project is a production-ready Flask web app that matches missing-person faces against live IP camera and RTSP streams. It uses MTCNN for face detection and FaceNet embeddings for matching, is built with PyTorch, uses multithreading for concurrent streams, and is containerised with Docker.",
      links: [
        { label: 'Open the Missing Person Detection case study', case: 'project:missing-person' }
      ]
    },
    {
      id: 'project-forecast',
      question: 'What is the Macro-Economic Predictive Engine?',
      keywords: [
        'macro-economic',
        'macro economic',
        'macroeconomic',
        'predictive engine',
        'forecast',
        'forecasting',
        'ensemble models',
        'african countries',
        'import analytics',
        'eda'
      ],
      answer: "The Macro-Economic Predictive Engine is an interactive Streamlit dashboard for African countries import analytics. It performs EDA with 15+ visualization types and uses 35+ ensemble models for forecasting and scenario simulation, with interactive filters, built in Python with Scikit-learn, Pandas, NumPy, XGBoost, LightGBM, Prophet and Plotly. A live demo is available at https://ds-mini-project.streamlit.app.",
      links: [
        { label: 'Open the Macro-Economic Predictive Engine case study', case: 'project:macro-forecast' },
        { label: 'Open the live Streamlit app', href: 'https://ds-mini-project.streamlit.app' }
      ]
    },
    {
      id: 'project-compliance',
      question: 'What is the AI-Powered Compliance Checker?',
      keywords: [
        'compliance checker',
        'ai-powered compliance checker',
        'compliance',
        'rag',
        'retrieval augmented generation',
        'full-stack interface',
        'generation prompts'
      ],
      answer: "The AI-Powered Compliance Checker is a Retrieval-Augmented Generation compliance checker built at Infosys Springboard. It answers legal questions from a vector knowledge base using retrieval and generation prompts, and ships with a full-stack interface. It is built with Python, RAG, NLP, GenAI and Streamlit.",
      links: [
        { label: 'Open the AI-Powered Compliance Checker case study', case: 'project:compliance-checker' },
        { label: 'Open the Infosys Springboard case study', case: 'experience:infosys' }
      ]
    },
    {
      id: 'project-blockchain',
      question: 'What is the Blockchain Event Verification project?',
      keywords: [
        'blockchain',
        'event verification',
        'blockchain event verification',
        'decentralized verification',
        'tamper-proof',
        'event records',
        'web3',
        '2000+ students'
      ],
      answer: "Blockchain Event Verification is a decentralised verification platform built for SIT Nagpur. It keeps event records immutable on a blockchain, serving 2000+ students and reducing verification fraud. It is built with Python, Flask, MongoDB, Web3 and blockchain technology.",
      links: [
        { label: 'Open the Blockchain Event Verification case study', case: 'project:blockchain-verification' }
      ]
    },
    {
      id: 'project-alpr',
      question: 'What is the License Plate Detection (ALPR) project?',
      keywords: [
        'license plate',
        'license plate detection',
        'alpr',
        'automatic license plate recognition',
        'yolov5',
        'onnx',
        'tesseract',
        'ocr',
        'opencv dnn'
      ],
      answer: "License Plate Detection (ALPR) is an end-to-end Automatic License Plate Recognition pipeline. It uses YOLOv5 ONNX for plate detection and Tesseract OCR for character extraction, with OpenCV DNN for image handling, all in Python.",
      links: [
        { label: 'Open the License Plate Detection case study', case: 'project:license-plate' },
        { label: 'Open the Baseraa case study', case: 'experience:baseraa' }
      ]
    },
    {
      id: 'project-quiz',
      question: 'What is the Full-Stack Quiz Application?',
      keywords: [
        'quiz',
        'quiz application',
        'full-stack quiz',
        'react',
        'reactjs',
        'sql schemas',
        'rest apis',
        'concurrent users',
        'leaderboards',
        'real-time scoring'
      ],
      answer: "The Full-Stack Quiz Application is a scalable quiz platform serving 1000+ concurrent users with real-time scoring and dynamic leaderboards. It uses a ReactJS frontend, a Python backend, an SQL database with optimised schemas, and REST APIs.",
      links: [
        { label: 'Open the Full-Stack Quiz Application case study', case: 'project:quiz-app' }
      ]
    },
    {
      id: 'research',
      question: 'What has Laxmi researched?',
      keywords: [
        'research',
        'researched',
        'research papers',
        'publications',
        'ieee',
        'papers',
        'published',
        'academic research'
      ],
      answer: "Laxmi has authored 3 IEEE research papers: \"Effect of AI on the Financial Sector: Risk Control and Business Outcome\" at ICRITO 2024 (Amity University, Noida, March 14–15, 2024); \"Advanced Technology in Energy-Efficient Dew Computing\" at IEEE ICSD 2024 (Uttaranchal University, May 2–3, 2024); and \"AI and Blockchain for Decentralised E-Voting\" at IEEE ICECCT 2024 (CSVTU Bhilai, June 26–28, 2024).",
      links: [
        { label: 'Open the AI in Finance paper', case: 'research:ai-finance' },
        { label: 'Open the Dew Computing paper', case: 'research:dew-computing' },
        { label: 'Open the E-Voting paper', case: 'research:e-voting' },
        { label: 'Go to Research', section: 'research' }
      ]
    },
    {
      id: 'patent',
      question: 'Does Laxmi have a patent?',
      keywords: [
        'patent',
        'patents',
        'published patent',
        'patent published',
        'inventor',
        'invention',
        'website security',
        'vulnerability detection',
        'threat mitigation'
      ],
      answer: "Yes. Laxmi is listed on a published patent titled \"System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation\" (status: Published) from Symbiosis Institute of Technology (SIT), Nagpur, together with Dr. Latika Pinjarkar, Abbas Jabalpurwala and Abdullah Master as listed on the SIT Nagpur patents page.",
      links: [
        { label: 'Open the patent case study', case: 'patent:website-security' },
        { label: 'Go to Research', section: 'research' }
      ]
    },
    {
      id: 'certifications',
      question: "What are Laxmi's certifications?",
      keywords: [
        'certifications',
        'certification',
        'certified',
        'certificates',
        'credentials',
        'aws',
        'aws certified ai practitioner',
        'machine learning specialization',
        'ibm data science',
        'ibm data science professional',
        'servicenow',
        'servicenow csa',
        'servicenow cad',
        'deeplearning.ai',
        'stanford'
      ],
      answer: "Laxmi's certifications include AWS Certified AI Practitioner, Machine Learning Specialization (DeepLearning.AI & Stanford), IBM Data Science Professional, and ServiceNow Certified System Administrator (CSA) plus Certified Application Developer (CAD).",
      links: [
        { label: 'Go to Certificates', section: 'certificates' },
        { label: 'Verify AWS Certified AI Practitioner', href: 'https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url' }
      ]
    },
    {
      id: 'leadership',
      question: 'What leadership experience does Laxmi have?',
      keywords: [
        'leadership',
        'leadership roles',
        'csi',
        'csi lead',
        'ieee',
        'ieee vice chair',
        'vice chair',
        'student chapter',
        'workshops',
        'hackathons',
        'mentoring'
      ],
      answer: "Laxmi was CSI Lead at CSI, SIT Nagpur (2024–2025), organizing technical events, workshops and hackathons and training 200+ students. She was also IEEE Vice Chair for the IEEE Student Chapter at SIT Nagpur (2023–2024), where she coordinated competitions, acted as a technical member across university clubs and facilitated industry-academia connections, boosting student participation by 40% across regional events.",
      links: [
        { label: 'Open the CSI Lead case study', case: 'leadership:csi' },
        { label: 'Open the IEEE Vice Chair case study', case: 'leadership:ieee' },
        { label: 'Go to Leadership', section: 'leadership' }
      ]
    },
    {
      id: 'volunteering',
      question: 'What volunteering has Laxmi done?',
      keywords: [
        'volunteering',
        'volunteer',
        'kara foundation',
        'kara',
        'community service',
        'social impact',
        'women safety',
        'fight against drugs',
        'food donation'
      ],
      answer: "Laxmi volunteered with the Kara Foundation in Nagpur from July to November 2024, contributing 120+ hours of community service across three initiatives: Fight Against Drugs, Women Safety & Empowerment, and a Food Donation Drive.",
      links: [
        { label: 'Open the Kara Foundation case study', case: 'volunteering:kara' },
        { label: 'Go to Volunteering', section: 'volunteering' }
      ]
    },
    {
      id: 'awards',
      question: 'What awards has Laxmi received?',
      keywords: [
        'awards',
        'award',
        'achievements',
        'best student award',
        'hack-o-week',
        'acm hack-o-week',
        'tech-kruti',
        'krutiverse',
        'hackathon',
        'recognition'
      ],
      answer: "Laxmi received the Best Student Award from Symbiosis Institute of Technology, Nagpur, for the academic year 2025–26. She secured 1st position at ACM Hack-O-Week 3.0 (Session 2024–25) and participated in the Tech-Kruti 2K25 Krutiverse Hackathon (March 28–29, 2025).",
      links: [
        { label: 'Go to Achievements', section: 'achievements' },
        { label: 'Go to Certificates', section: 'certificates' }
      ]
    },
    {
      id: 'contact',
      question: 'How can I contact Laxmi?',
      keywords: [
        'contact',
        'contact her',
        'how can i contact',
        'email',
        'mail',
        'phone',
        'phone number',
        'call',
        'linkedin',
        'github',
        'google scholar',
        'scholar',
        'reach out'
      ],
      answer: "You can reach Laxmi by email at laxmikhilnani04@gmail.com. She is based in Nagpur, India, and is also on LinkedIn, GitHub and Google Scholar.",
      links: [
        { label: 'Email laxmikhilnani04@gmail.com', href: 'mailto:laxmikhilnani04@gmail.com' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/laxmi-khilnani20' },
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20' },
        { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=XkvpwXAAAAAJ&hl=en' },
        { label: 'Go to Contact', section: 'contact' }
      ]
    },
    {
      id: 'availability',
      question: 'Is Laxmi open to work?',
      keywords: [
        'open to work',
        'availability',
        'available',
        'available for hire',
        'hiring',
        'job',
        'jobs',
        'opportunity',
        'opportunities',
        'full-time',
        'full time',
        'internship',
        'research collaborations',
        'collaboration'
      ],
      answer: "Yes. Laxmi is open to full-time roles, internships and research collaborations. You can reach her at laxmikhilnani04@gmail.com, and her résumé is available as a PDF on the portfolio.",
      links: [
        { label: 'Go to Contact', section: 'contact' },
        { label: 'Download résumé', href: 'Laxmi_Khilnani_Resume.pdf' }
      ]
    },
    {
      id: 'resume',
      question: "Can I download Laxmi's résumé?",
      keywords: [
        'resume',
        'download resume',
        'résumé',
        'cv',
        'curriculum vitae',
        'pdf',
        'download cv'
      ],
      answer: "Yes. Laxmi's one-page résumé is available as a PDF: Laxmi_Khilnani_Resume.pdf. It is linked from the navigation and the contact section of the portfolio.",
      links: [
        { label: 'Download résumé (PDF)', href: 'Laxmi_Khilnani_Resume.pdf' },
        { label: 'Go to Contact', section: 'contact' }
      ]
    },
    {
      id: 'strengths',
      question: 'What makes Laxmi a strong candidate?',
      keywords: [
        'strong candidate',
        'strengths',
        'strength',
        'why hire',
        'hire her',
        'standout',
        'qualifications',
        'good candidate',
        'best fit'
      ],
      answer: "Laxmi combines hands-on AI engineering with data analytics. She has engineering experience across 7 roles on the portfolio, including her current role as Graduate Engineer Trainee (AI Engineering) at NHIT, and has authored 3 IEEE research papers plus a published patent. She graduated with a CGPA of 8.47/10.0 and holds AWS Certified AI Practitioner and IBM Data Science Professional certifications. She also served as CSI Lead and IEEE Vice Chair at SIT Nagpur.",
      links: [
        { label: 'See technical depth', case: 'about:technical' },
        { label: 'Open the NHIT case study', case: 'experience:nhit' },
        { label: 'Open the AI-Powered Compliance Checker', case: 'project:compliance-checker' },
        { label: 'Go to Contact', section: 'contact' }
      ]
    },
    {
      id: 'location',
      question: 'Where is Laxmi based?',
      keywords: [
        'where is she based',
        'location',
        'based',
        'nagpur',
        'city',
        'where does she live',
        'remote'
      ],
      answer: "Laxmi is based in Nagpur, Maharashtra, India. You can reach her at laxmikhilnani04@gmail.com.",
      links: [
        { label: 'Go to Contact', section: 'contact' }
      ]
    }
  ];

  root.ASSISTANT_KB = KB;
  if (typeof module !== 'undefined' && module.exports) module.exports = KB;
})(typeof window !== 'undefined' ? window : globalThis);
