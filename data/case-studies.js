(function (root) {
  'use strict';

  const CASES = {
    'project:missing-person': {
      id: 'project:missing-person',
      kind: 'project',
      title: 'Real-Time Missing Person Detection',
      kicker: 'Project · Computer Vision',
      summary: 'A production-ready Flask app that matches missing-person faces against live IP camera and RTSP streams using MTCNN detection and FaceNet embeddings.',
      meta: [
        { label: 'Role', value: 'Project builder' },
        { label: 'Focus', value: 'Real-time face detection and recognition' },
        { label: 'Deployment', value: 'Flask web app, containerised with Docker' }
      ],
      links: [
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/Finding_Missing_Person' }
      ],
      stack: ['Python', 'OpenCV', 'MTCNN', 'FaceNet', 'PyTorch', 'Flask', 'Multithreading', 'Docker'],
      blocks: [
        {
          type: 'prose',
          heading: 'The problem',
          text: 'Missing-person searches are slow when CCTV footage has to be reviewed by hand. I built a system that watches live IP camera streams continuously and raises an alert as soon as a registered face matches, so operators can act immediately instead of scrolling through recordings after the fact.'
        },
        {
          type: 'diagram',
          heading: 'How the pipeline works',
          diagram: 'missingPerson',
          caption: 'IP camera frames pass through MTCNN face detection and FaceNet embeddings, then match against the missing-person database before alerting the Flask dashboard.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Multi-camera ingestion from IP cameras over HTTP, HTTPS and RTSP, with multithreading and a queue-based pipeline so each stream is processed independently.',
            'Face detection with MTCNN and face recognition with FaceNet embeddings in PyTorch, compared against every registered missing person with cosine similarity.',
            'A production-ready Flask web dashboard with live camera feeds, WebSocket alerts, confidence scores, detection logs and saved snapshots.',
            'Missing-person registration from a photo, hot add and remove of cameras, and configurable confidence thresholds without restarting the app.',
            'Docker containerisation so the full stack starts on any machine without a local Python or PyTorch setup.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'Multi-camera', label: 'live IP camera streams' },
            { value: 'MTCNN + FaceNet', label: 'face detection and recognition' },
            { value: 'Real-time', label: 'WebSocket alerts and detection logging' },
            { value: 'Docker', label: 'containerised deployment' }
          ]
        },
        {
          type: 'links',
          heading: 'Project links',
          items: [
            { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/Finding_Missing_Person' }
          ]
        }
      ]
    },

    'project:macro-forecast': {
      id: 'project:macro-forecast',
      kind: 'project',
      title: 'Macro-Economic Predictive Engine',
      kicker: 'Project · Data Analytics & ML',
      summary: 'An interactive Streamlit dashboard for African countries import analytics, with 15+ visualization types and 35+ ensemble models for forecasting and scenario simulation.',
      meta: [
        { label: 'Role', value: 'Project builder' },
        { label: 'Focus', value: 'Data analytics and ensemble ML' },
        { label: 'Interface', value: 'Interactive Streamlit dashboard' }
      ],
      links: [
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/DS_Mini_Project' },
        { label: 'Live Demo', href: 'https://ds-mini-project.streamlit.app' }
      ],
      stack: ['Python', 'Streamlit', 'Scikit-learn', 'Ensemble ML', 'Pandas', 'NumPy', 'XGBoost', 'LightGBM', 'Prophet', 'Plotly'],
      blocks: [
        {
          type: 'prose',
          heading: 'The problem',
          text: 'Import records for African countries span many nations, commodities and years, which makes trends hard to see and future demand hard to plan for. I built a Macro-Economic Predictive Engine that turns that data into African countries import analytics: interactive exploration, forecasting and scenario simulation in one Streamlit app that non-technical stakeholders can use directly.'
        },
        {
          type: 'diagram',
          heading: 'How it works',
          diagram: 'macroForecast',
          caption: 'African trade datasets go through EDA and feature engineering, feed 35+ ensemble models, and surface the best model in a Streamlit app with scenario simulation.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Exploratory analysis with 15+ visualization types, including monthly, yearly and seasonal time series, country and commodity rankings, distributions, quantity-versus-value scatter plots, moving averages, cumulative trends, year-over-year growth and quarterly patterns.',
            'Interactive filters by country, commodity, date range and transaction value, with smart currency formatting and live summary statistics.',
            '35+ ensemble models benchmarked for regression forecasting with R², MAE and RMSE, including Linear Regression, Random Forest, XGBoost, LightGBM and Prophet.',
            'Country classification models and commodity co-occurrence clustering with PCA visualisation and cosine similarity for market-basket analysis.',
            'Scenario simulation and multi-year forecasts with confidence intervals so stakeholders can test assumptions before committing a procurement plan.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '35+ ensemble models', label: 'trained and benchmarked' },
            { value: '15+ visualizations', label: 'across 15+ visualization types' },
            { value: 'African countries', label: 'import analytics focus' },
            { value: 'Scenario simulation', label: 'interactive what-if exploration' }
          ]
        },
        {
          type: 'lab',
          heading: 'Try the forecast lab',
          lab: 'forecast'
        },
        {
          type: 'links',
          heading: 'Project links',
          items: [
            { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/DS_Mini_Project' },
            { label: 'Live Demo', href: 'https://ds-mini-project.streamlit.app' }
          ]
        }
      ]
    },

    'project:compliance-checker': {
      id: 'project:compliance-checker',
      kind: 'project',
      title: 'AI-Powered Compliance Checker',
      kicker: 'Project · RAG & NLP',
      summary: 'A Retrieval-Augmented Generation compliance checker built at Infosys Springboard that answers legal questions from a vector knowledge base using retrieval and generation prompts.',
      meta: [
        { label: 'Role', value: 'Project builder' },
        { label: 'Programme', value: 'Infosys Springboard' },
        { label: 'Focus', value: 'Legal compliance with RAG' }
      ],
      links: [
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant' }
      ],
      stack: ['Python', 'RAG', 'NLP', 'GenAI', 'Streamlit'],
      blocks: [
        {
          type: 'prose',
          heading: 'The problem',
          text: 'Compliance questions depend on specific clauses buried in dense legal documents, and a generic chatbot can answer confidently without staying faithful to the source. I built an AI-Powered Compliance Checker at Infosys Springboard that retrieves the relevant passages from a vector knowledge base first, then uses generation prompts to produce an answer grounded in those passages.'
        },
        {
          type: 'diagram',
          heading: 'How the pipeline works',
          diagram: 'complianceRag',
          caption: 'Legal documents are indexed in a vector knowledge base, retrieved for each question, passed through generation prompts and returned as a compliance answer in the full-stack UI.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Ingested legal and compliance documents into a vector knowledge base so retrieval matches on meaning rather than exact keywords.',
            'Wrote the retrieval + generation prompts that turn a legal question into a grounded, source-aware compliance answer.',
            'Built the full-stack UI in Streamlit so end users can ask compliance questions and read the generated answers.',
            'Wired the complete Infosys Springboard flow from document ingestion through retrieval to the final answer.',
            'Kept the architecture inspectable: retrieval selects the context, and generation is constrained to answer from that context.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'RAG', label: 'retrieval-augmented generation' },
            { value: 'Vector knowledge base', label: 'semantic document retrieval' },
            { value: 'Retrieval + generation prompts', label: 'grounded answer pipeline' },
            { value: 'Full-stack UI', label: 'built with Streamlit' }
          ]
        },
        {
          type: 'lab',
          heading: 'Try the RAG lab',
          lab: 'rag'
        },
        {
          type: 'links',
          heading: 'Project links',
          items: [
            { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant' }
          ]
        }
      ]
    },

    'project:blockchain-verification': {
      id: 'project:blockchain-verification',
      kind: 'project',
      title: 'Blockchain Event Verification',
      kicker: 'Project · Blockchain',
      summary: 'A decentralised verification platform for SIT Nagpur that keeps event records immutable on a blockchain, serving 2000+ students and reducing verification fraud.',
      meta: [
        { label: 'Role', value: 'Project builder' },
        { label: 'Deployment', value: 'SIT Nagpur' },
        { label: 'Focus', value: 'Tamper-proof event record verification' }
      ],
      links: [
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/Code_bros_unstop_web3' }
      ],
      stack: ['Python', 'Flask', 'MongoDB', 'Web3', 'Blockchain'],
      blocks: [
        {
          type: 'prose',
          heading: 'The problem',
          text: 'Event certificates and participation records are easy to forge when verification depends on a central database or a paper signature. I built Blockchain Event Verification, a decentralised verification platform for SIT Nagpur that anchors event records on a blockchain. Event record immutability means a record cannot be altered without breaking verification, so students and verifiers can trust the result. The platform served 2000+ students and reduced verification fraud.'
        },
        {
          type: 'diagram',
          heading: 'How verification works',
          diagram: 'blockchainEvents',
          caption: 'Each event record is hashed into a block and chained; a tampered record produces a hash mismatch in the verification portal.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Anchored event records as hashes in a blockchain so the stored record is immutable and independently verifiable.',
            'Built a verification portal that recomputes the record hash and flags a mismatch when a record has been tampered with.',
            'Implemented the application with Python and Flask, MongoDB for application data, and Web3 for blockchain interaction.',
            'Deployed the platform for SIT Nagpur event records across 2000+ students, reducing verification fraud.',
            'Gave verifiers a simple check instead of trusting a central list: the chain itself is the source of truth.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '2000+', label: 'students served' },
            { value: 'SIT Nagpur', label: 'campus deployment' },
            { value: 'Immutable', label: 'event records anchored on chain' },
            { value: 'Reduced', label: 'verification fraud' }
          ]
        },
        {
          type: 'lab',
          heading: 'Try the ledger lab',
          lab: 'ledger'
        },
        {
          type: 'links',
          heading: 'Project links',
          items: [
            { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/Code_bros_unstop_web3' }
          ]
        }
      ]
    },

    'project:license-plate': {
      id: 'project:license-plate',
      kind: 'project',
      title: 'License Plate Detection (ALPR)',
      kicker: 'Project · Computer Vision',
      summary: 'An end-to-end Automatic License Plate Recognition pipeline using YOLOv5 ONNX for plate detection and Tesseract OCR for character extraction.',
      meta: [
        { label: 'Role', value: 'Project builder' },
        { label: 'Focus', value: 'Automatic License Plate Recognition' },
        { label: 'Pipeline', value: 'YOLOv5 ONNX + Tesseract OCR' }
      ],
      links: [
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection' }
      ],
      stack: ['Python', 'OpenCV', 'YOLOv5 (ONNX)', 'Tesseract OCR'],
      blocks: [
        {
          type: 'prose',
          heading: 'The problem',
          text: 'Automatic license plate recognition needs two reliable stages: locating the plate in a frame and reading its characters. I built an end-to-end YOLOv5 ONNX + Tesseract OCR pipeline that detects the plate with YOLOv5, crops and preprocesses it, then extracts the alphanumeric plate text with Tesseract OCR, using OpenCV for image processing and inference.'
        },
        {
          type: 'diagram',
          heading: 'How the pipeline works',
          diagram: 'anpr',
          caption: 'An input frame is passed to YOLOv5 ONNX for plate detection, the plate is cropped and preprocessed, and Tesseract OCR returns the plate text.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Plate detection with a YOLOv5 model in ONNX format, using non-maximum suppression to keep the best bounding box.',
            'Plate crop preprocessing with grayscale conversion, resizing and thresholding to make the characters easier to read.',
            'Character recognition with Tesseract OCR through Pytesseract, returning the plate string for the detected region.',
            'Inference through the OpenCV DNN module for CPU and GPU compatibility, with an interactive Jupyter notebook for uploading an image and seeing the detected plate in real time.',
            'A two-stage architecture that keeps detection and OCR independent, so either stage can be swapped or tuned.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'YOLOv5 ONNX', label: 'plate detection' },
            { value: 'Tesseract OCR', label: 'character recognition' },
            { value: 'OpenCV DNN', label: 'inference engine' },
            { value: 'Two-stage', label: 'detection and OCR pipeline' }
          ]
        },
        {
          type: 'lab',
          heading: 'Try the ALPR lab',
          lab: 'alpr'
        },
        {
          type: 'links',
          heading: 'Project links',
          items: [
            { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection' }
          ]
        }
      ]
    },

    'project:quiz-app': {
      id: 'project:quiz-app',
      kind: 'project',
      title: 'Full-Stack Quiz Application',
      kicker: 'Project · Full-Stack',
      summary: 'A scalable quiz platform serving 1000+ concurrent users with real-time scoring, dynamic leaderboards and optimised SQL schemas across a React and Python stack.',
      meta: [
        { label: 'Role', value: 'Project builder' },
        { label: 'Focus', value: 'Full-stack web application' },
        { label: 'Architecture', value: 'ReactJS frontend, Python backend, SQL database' }
      ],
      links: [
        { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/ifsd-project' }
      ],
      stack: ['ReactJS', 'Python', 'SQL', 'REST APIs'],
      blocks: [
        {
          type: 'prose',
          heading: 'The problem',
          text: 'A quiz platform has to stay responsive when a whole class submits answers at the same moment, and the leaderboard has to reflect results as they happen. I built a full-stack quiz application that serves 1000+ concurrent users with real-time scoring and dynamic leaderboards, with a ReactJS frontend talking to a Python backend over REST APIs and optimised SQL schemas underneath.'
        },
        {
          type: 'diagram',
          heading: 'How it works',
          diagram: 'quizApp',
          caption: 'The React frontend calls the REST API, which runs on a Python backend over SQL schemas to update live scoring and leaderboards.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Designed optimised SQL schemas for quiz questions, submitted answers, scores and leaderboard queries.',
            'Implemented real-time scoring so results update as answers are submitted.',
            'Built dynamic leaderboards that re-rank participants during a live quiz session.',
            'Developed the ReactJS frontend and connected it to the Python backend through REST APIs.',
            'Tuned the stack for 1000+ concurrent users without losing responsiveness.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '1000+ concurrent users', label: 'served by the platform' },
            { value: 'Real-time', label: 'scoring' },
            { value: 'Dynamic', label: 'leaderboards' },
            { value: 'Optimised SQL schemas', label: 'query performance' }
          ]
        },
        {
          type: 'links',
          heading: 'Project links',
          items: [
            { label: 'GitHub', href: 'https://github.com/laxmikhilnani20/ifsd-project' }
          ]
        }
      ]
    },

    'research:ai-finance': {
      id: 'research:ai-finance',
      kind: 'research',
      title: 'Effect of AI on the Financial Sector: Risk Control and Business Outcome',
      kicker: 'Research · IEEE ICRITO 2024',
      summary: 'A published IEEE ICRITO 2024 paper examining AI in algorithmic trading and the governance implications for financial risk management.',
      meta: [
        { label: 'Venue', value: 'ICRITO 2024 · Amity University, Noida' },
        { label: 'Date', value: 'March 14–15, 2024' },
        { label: 'Status', value: 'Published' }
      ],
      links: [
        { label: 'Google Scholar', href: 'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u-x6o8ySG0sC' },
        { label: 'PDF proof', href: 'proofs/AI in Finance.pdf' }
      ],
      stack: ['Python'],
      blocks: [
        {
          type: 'prose',
          heading: 'Overview',
          text: 'This paper studies the effect of AI on the financial sector through two lenses: risk control and business outcome. I examined how AI is used in algorithmic trading and the governance implications for financial risk management, where automated decisions need oversight as much as performance metrics. The paper was presented at ICRITO 2024 at Amity University, Noida on March 14–15, 2024.'
        },
        {
          type: 'diagram',
          heading: 'Conceptual model',
          diagram: 'aiFinance',
          caption: 'AI models generate trading and risk signals, which feed risk control and business outcomes, with governance feedback closing the loop.'
        },
        {
          type: 'bullets',
          heading: 'Focus areas',
          items: [
            'How AI models are applied in algorithmic trading and financial analysis.',
            'Risk-control mechanisms that keep AI-driven financial decisions accountable.',
            'Governance implications for institutions adopting AI in finance.',
            'How stronger risk control connects to business outcomes.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'ICRITO 2024', label: 'IEEE conference' },
            { value: 'Published', label: 'peer-reviewed paper' },
            { value: 'Risk control', label: 'financial risk management' },
            { value: 'Business outcome', label: 'business impact focus' }
          ]
        },
        {
          type: 'links',
          heading: 'Paper links',
          items: [
            { label: 'Google Scholar', href: 'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u-x6o8ySG0sC' },
            { label: 'PDF proof', href: 'proofs/AI in Finance.pdf' }
          ]
        }
      ]
    },

    'research:dew-computing': {
      id: 'research:dew-computing',
      kind: 'research',
      title: 'Advanced Technology in Energy-Efficient Dew Computing',
      kicker: 'Research · IEEE ICSD 2024',
      summary: 'A published IEEE ICSD 2024 paper on an edge and dew architecture that reduces IoT power consumption by moving computation closer to devices.',
      meta: [
        { label: 'Venue', value: 'IEEE ICSD 2024 · Uttaranchal University' },
        { label: 'Date', value: 'May 2–3, 2024' },
        { label: 'Status', value: 'Published' }
      ],
      links: [
        { label: 'Google Scholar', href: 'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C' }
      ],
      stack: ['Distributed computing'],
      blocks: [
        {
          type: 'prose',
          heading: 'Overview',
          text: 'Dew computing adds a lightweight layer between edge servers and IoT devices so work can happen close to the devices even when the cloud is unreachable or expensive to reach. This paper explores advanced technology in energy-efficient dew computing, proposing an edge/dew architecture for reducing IoT power consumption by distributing computation across the cloud, dew and edge layers. It was presented at IEEE ICSD 2024 at Uttaranchal University on May 2–3, 2024.'
        },
        {
          type: 'diagram',
          heading: 'Architecture',
          diagram: 'dewComputing',
          caption: 'Computation is distributed across cloud, dew layer, edge and IoT devices, with the dew layer sitting closest to the devices.'
        },
        {
          type: 'bullets',
          heading: 'Focus areas',
          items: [
            'Where computation should run across cloud, dew, edge and IoT tiers.',
            'How a dew layer close to the devices reduces power consumption on IoT hardware.',
            'The trade-off between local responsiveness and coordination with edge and cloud resources.',
            'Energy efficiency as a design constraint for distributed IoT architectures.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'IEEE ICSD 2024', label: 'conference venue' },
            { value: 'Published', label: 'peer-reviewed paper' },
            { value: 'Energy-efficient', label: 'dew computing architecture' },
            { value: 'IoT', label: 'power-conscious devices' }
          ]
        },
        {
          type: 'links',
          heading: 'Paper links',
          items: [
            { label: 'Google Scholar', href: 'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C' }
          ]
        }
      ]
    },

    'research:e-voting': {
      id: 'research:e-voting',
      kind: 'research',
      title: 'AI and Blockchain for Decentralised E-Voting',
      kicker: 'Research · IEEE ICECCT 2024',
      summary: 'A published IEEE ICECCT 2024 paper designing a tamper-proof voting system that combines distributed ledger technology with cryptographic verification.',
      meta: [
        { label: 'Venue', value: 'IEEE ICECCT 2024 · CSVTU Bhilai' },
        { label: 'Date', value: 'June 26–28, 2024' },
        { label: 'Status', value: 'Published' }
      ],
      links: [
        { label: 'Google Scholar', href: 'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C' },
        { label: 'PDF proof', href: 'proofs/AI and Blockchain.pdf' }
      ],
      stack: ['Blockchain'],
      blocks: [
        {
          type: 'prose',
          heading: 'Overview',
          text: 'Electronic voting has to satisfy two hard requirements at once: a vote must stay private, and the count must be impossible to alter. This paper presents a design for tamper-proof voting combining distributed ledger + cryptographic verification, alongside AI and blockchain concepts, so each vote is recorded on a ledger and the final tally can be independently verified. It was presented at IEEE ICECCT 2024 at CSVTU Bhilai on June 26–28, 2024.'
        },
        {
          type: 'diagram',
          heading: 'System flow',
          diagram: 'eVoting',
          caption: 'A voter casts an encrypted vote, the distributed ledger records it through consensus, and the result is a verified tally.'
        },
        {
          type: 'bullets',
          heading: 'Focus areas',
          items: [
            'A tamper-proof voting flow that records votes on a distributed ledger.',
            'Cryptographic verification so the recorded tally can be checked against the ledger.',
            'Consensus as the mechanism for agreeing on the final count across decentralised nodes.',
            'The combined role of AI and blockchain in a decentralised e-voting system.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'IEEE ICECCT 2024', label: 'conference venue' },
            { value: 'Published', label: 'peer-reviewed paper' },
            { value: 'Tamper-proof', label: 'voting records' },
            { value: 'Distributed ledger', label: 'with cryptographic verification' }
          ]
        },
        {
          type: 'links',
          heading: 'Paper links',
          items: [
            { label: 'Google Scholar', href: 'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C' },
            { label: 'PDF proof', href: 'proofs/AI and Blockchain.pdf' }
          ]
        }
      ]
    },

    'patent:website-security': {
      id: 'patent:website-security',
      kind: 'patent',
      title: 'System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation',
      kicker: 'Patent · Published',
      summary: 'A published patent for automated website security vulnerability detection with AI-based threat mitigation, with Symbiosis Institute of Technology, Nagpur.',
      meta: [
        { label: 'Status', value: 'Published' },
        { label: 'Institution', value: 'Symbiosis Institute of Technology, Nagpur' },
        { label: 'Co-inventors', value: 'Dr. Latika Pinjarkar, Abbas Jabalpurwala, Abdullah Master' }
      ],
      links: [],
      stack: ['AI', 'Web Security'],
      blocks: [
        {
          type: 'prose',
          heading: 'Overview',
          text: 'This patent describes a system and method for automated detection of website security vulnerabilities with AI-based threat mitigation. Instead of relying on manual scanning and reactive patching, the approach automates vulnerability detection and uses artificial intelligence to classify threats and drive mitigation. The patent is published, and the institution is Symbiosis Institute of Technology, Nagpur, with co-inventors Dr. Latika Pinjarkar, Abbas Jabalpurwala and Abdullah Master.'
        },
        {
          type: 'diagram',
          heading: 'How the system works',
          diagram: 'patentSecurity',
          caption: 'Website traffic is analysed by AI vulnerability detection, threats are classified, and mitigation is automated.'
        },
        {
          type: 'bullets',
          heading: 'What it covers',
          items: [
            'Automated detection of website security vulnerabilities.',
            'Artificial intelligence based classification of detected threats.',
            'Automated threat mitigation once a vulnerability is identified.',
            'Status: Published, with Symbiosis Institute of Technology, Nagpur.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'Published', label: 'patent status' },
            { value: 'Automated', label: 'vulnerability detection' },
            { value: 'AI-based', label: 'threat mitigation' },
            { value: 'SIT Nagpur', label: 'institution' }
          ]
        }
      ]
    }
  };

  root.PORTFOLIO_CASES = CASES;
  if (typeof module !== 'undefined' && module.exports) module.exports = CASES;
})(typeof window !== 'undefined' ? window : globalThis);
