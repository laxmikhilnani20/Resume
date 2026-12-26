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
    },

    'experience:nhit': {
      id: 'experience:nhit',
      kind: 'experience',
      title: 'Graduate Engineer Trainee — AI Engineering',
      kicker: 'Experience · AI Engineering',
      summary: 'Building domain-specific RAG pipelines for highway infrastructure documentation, regulatory compliances and contracts, plus Power Automate workflows with LLM orchestration to extract and validate operational metrics.',
      meta: [
        { label: 'Role', value: 'Graduate Engineer Trainee — AI Engineering' },
        { label: 'Org', value: 'National Highways Infra Trust (NHIT), India' },
        { label: 'Timeline', value: 'October 2026 – Present' }
      ],
      stack: ['Python', 'RAG', 'LLM Orchestration', 'Microsoft Power Automate', 'Prompt Engineering', 'Vector Search'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I do at NHIT',
          text: 'At National Highways Infra Trust (NHIT) I work as a Graduate Engineer Trainee in AI Engineering. The domain is dense: highway infrastructure documentation, regulatory compliances and contracts all hold operational answers in long prose. I architect domain-specific RAG pipelines so those documents can be queried in plain language, and I engineer Microsoft Power Automate workflows that integrate LLM orchestration to extract and validate operational metrics.'
        },
        {
          type: 'diagram',
          heading: 'How the RAG pipeline works',
          diagram: 'nhitRag',
          caption: 'Highway docs, contracts and regulations are ingested, chunked and embedded into a vector index; retrieval and ranking feed LLM orchestration, which produces validated operational metrics for Power Automate workflows.'
        },
        {
          type: 'bullets',
          heading: 'What I build',
          items: [
            'Domain-specific RAG pipelines across highway infrastructure documentation, regulatory compliances and contracts, so queries match on meaning rather than exact keywords.',
            'Document ingestion, chunking and embedding into a vector index, followed by retrieval and ranking that selects the passages most relevant to each question.',
            'LLM orchestration over the retrieved context to produce answers and extract operational metrics grounded in the source documents.',
            'Validation of the extracted operational metrics before they are used downstream.',
            'Microsoft Power Automate workflows that integrate the LLM orchestration and carry the validated metrics into operational processes.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'Present', label: 'current role at NHIT' },
            { value: 'RAG pipelines', label: 'domain-specific, across highway documentation, compliances and contracts' },
            { value: 'Power Automate', label: 'automated workflows with LLM orchestration' },
            { value: 'Validated metrics', label: 'operational metrics extracted from documents' }
          ]
        }
      ]
    },

    'experience:hcl': {
      id: 'experience:hcl',
      kind: 'experience',
      title: 'Academic Trainee — Data Engineering',
      kicker: 'Experience · Data Engineering',
      summary: 'Data engineering at HCL Technologies: Snowflake schema design, virtual warehouses and query optimisation, PL/SQL procedures, functions and triggers, and Python extraction, transformation and validation scripts.',
      meta: [
        { label: 'Role', value: 'Academic Trainee — Data Engineering' },
        { label: 'Org', value: 'HCL Technologies · Nagpur, India' },
        { label: 'Timeline', value: 'March 2026 – October 2026' }
      ],
      stack: ['Snowflake', 'PL/SQL', 'SQL', 'Python', 'Data Modelling', 'ETL'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I did at HCL Technologies',
          text: 'At HCL Technologies I worked as an Academic Trainee in Data Engineering on large structured datasets in a production environment. I designed Snowflake schemas, configured virtual warehouses and optimised queries, wrote PL/SQL stored procedures, functions and triggers to support database workflows, and built Python scripts that automate data extraction, transformation and validation across internal data systems.'
        },
        {
          type: 'diagram',
          heading: 'How the data flows',
          diagram: 'hclData',
          caption: 'Source systems land in Snowflake staging, are shaped into schemas and served by virtual warehouses, with PL/SQL procedures and triggers plus Python validation producing production datasets.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Snowflake schema design for large structured datasets, with a clear path from staging to production datasets.',
            'Virtual warehouse configuration and query optimisation so warehouse compute matched the workload.',
            'PL/SQL stored procedures, functions and triggers to support database workflows.',
            'Python scripts to automate data extraction, transformation and validation across internal data systems.',
            'Validation checks that caught bad rows before data reached production datasets.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'Snowflake', label: 'schema design, virtual warehouses and query optimisation' },
            { value: 'PL/SQL', label: 'stored procedures, functions and triggers' },
            { value: 'Python', label: 'extraction, transformation and validation scripts' },
            { value: 'Production datasets', label: 'validated data for downstream use' }
          ]
        }
      ]
    },

    'experience:baseraa': {
      id: 'experience:baseraa',
      kind: 'experience',
      title: 'Part-time AI Intern',
      kicker: 'Experience · Computer Vision & Generative AI',
      summary: 'Delivered an end-to-end Automatic License Plate Recognition system for PARKQ with custom OCR pipelines, and researched generative models for ad creative generation.',
      meta: [
        { label: 'Role', value: 'Part-time AI Intern' },
        { label: 'Org', value: 'Baseraa · Bengaluru, India (Remote)' },
        { label: 'Timeline', value: 'December 2025 – March 2026' }
      ],
      stack: ['Python', 'OpenCV', 'YOLO', 'Tesseract OCR', 'Computer Vision', 'Generative AI'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I did at Baseraa',
          text: 'At Baseraa I delivered an end-to-end Automated License Plate Recognition (ALPR) system for the PARKQ application, improving parking workflow automation through custom OCR pipelines. Alongside that I researched and prototyped generative models for ad creative generation, contributing to the product\'s AI-driven content features.'
        },
        {
          type: 'diagram',
          heading: 'How the ALPR pipeline works',
          diagram: 'baseraaAlpr',
          caption: 'Camera or video frames go through plate detection, cropping and preprocessing, then custom OCR returns the plate text for the PARKQ parking flow; a parallel branch turns product briefs into generative ad creatives.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'End-to-end ALPR for PARKQ: plate detection on camera or video frames, crop and preprocessing, and OCR to extract the plate text.',
            'Custom OCR pipelines tuned for the parking workflow so recognised plates feed directly into PARKQ.',
            'Research and prototyping of generative models for ad creative generation from a product brief.',
            'A delivery that combined a production-facing vision pipeline with exploratory generative AI research.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'PARKQ', label: 'parking application served' },
            { value: 'End-to-end', label: 'ALPR delivery' },
            { value: 'Custom OCR pipelines', label: 'plate text extraction' },
            { value: 'Generative models', label: 'research for ad creative generation' }
          ]
        }
      ]
    },

    'experience:humanizeiq': {
      id: 'experience:humanizeiq',
      kind: 'experience',
      title: 'AI Engineer Intern',
      kicker: 'Experience · Applied AI',
      summary: 'Built Project Aura, a 3D AI tutor on Google GenAI Studio and Hugging Face Transformers, plus a chained LLM sales outreach tool sent via Dify and n8n, sequential LLM pipelines and an ATS resume parser.',
      meta: [
        { label: 'Role', value: 'AI Engineer Intern' },
        { label: 'Org', value: 'HumanizeIQ · New Jersey, USA (Remote)' },
        { label: 'Timeline', value: 'July 2025 – October 2025' }
      ],
      links: [
        { label: 'PDF proof', href: 'proofs/HumanizeIQ Completion.pdf' }
      ],
      stack: ['Python', 'Google GenAI Studio', 'Hugging Face Transformers', 'Dify', 'n8n', 'NLP', 'LLM Chaining'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I did at HumanizeIQ',
          text: 'At HumanizeIQ I worked across applied AI products. I built Project Aura, an interactive 3D AI tutoring platform for real-time, personalised student interaction using Google GenAI Studio and Hugging Face Transformers. I also developed a sales outreach tool built on a chained LLM pipeline: it takes a product and a LinkedIn profile, generates a tailored message, and sends it automatically through Dify and n8n.'
        },
        {
          type: 'diagram',
          heading: 'How the systems work',
          diagram: 'humanizeiq',
          caption: 'Top row: a student interacts with the 3D AI tutor Aura, powered by Google GenAI Studio and Hugging Face Transformers. Bottom row: a product and LinkedIn profile pass through a chained LLM pipeline to produce a tailored message, sent via Dify and n8n.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Project Aura: an interactive 3D AI tutoring platform built with Google GenAI Studio and Hugging Face Transformers for real-time, personalised student interaction.',
            'A sales outreach tool with a chained LLM pipeline that takes a product and a LinkedIn profile, generates a tailored message, and sends it automatically via Dify and n8n.',
            'Sequential LLM pipelines in Python for multi-step reasoning tasks across internal projects.',
            'An ATS resume parser in Python and NLP that reformats profiles to match company-specific requirements.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'Project Aura', label: 'interactive 3D AI tutor' },
            { value: 'Chained LLM pipeline', label: 'sales outreach from product + LinkedIn profile' },
            { value: 'Dify + n8n', label: 'automated outreach delivery' },
            { value: 'ATS resume parser', label: 'company-specific profile formatting' }
          ]
        },
        {
          type: 'links',
          heading: 'Proof',
          items: [
            { label: 'Completion proof (PDF)', href: 'proofs/HumanizeIQ Completion.pdf' }
          ]
        }
      ]
    },

    'experience:infosys': {
      id: 'experience:infosys',
      kind: 'experience',
      title: 'Springboard Intern',
      kicker: 'Experience · RAG & NLP',
      summary: 'Built an end-to-end RAG legal compliance checker at Infosys Springboard: vector knowledge base, retrieval and generation prompts, and a full-stack interface for end users.',
      meta: [
        { label: 'Role', value: 'Springboard Intern' },
        { label: 'Org', value: 'Infosys · Remote' },
        { label: 'Timeline', value: 'December 2024 – February 2025' }
      ],
      links: [
        { label: 'PDF proof', href: 'proofs/infosys.pdf' }
      ],
      stack: ['Python', 'RAG', 'NLP', 'GenAI', 'Streamlit'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I did at Infosys',
          text: 'During my Infosys Springboard internship I built a legal compliance checker using Retrieval-Augmented Generation. Legal documents are indexed into a vector knowledge base, a retriever selects the relevant passages for each question, and retrieval and generation prompts turn those passages into a grounded compliance answer. I also built the full-stack interface that end users interact with.'
        },
        {
          type: 'diagram',
          heading: 'How the pipeline works',
          diagram: 'infosysRag',
          caption: 'Legal documents are chunked and embedded into a vector knowledge base, the retriever selects context, a prompt plus LLM produces a compliance check, and the answer is shown in the Streamlit UI.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'A vector knowledge base built from legal and compliance documents for semantic retrieval.',
            'Retrieval and generation prompts that keep the answer tied to the retrieved source passages.',
            'An end-to-end compliance check flow from a legal question to a grounded answer.',
            'A full-stack Streamlit interface where end users ask compliance questions and read the generated answers.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'RAG', label: 'retrieval-augmented generation' },
            { value: 'Vector knowledge base', label: 'semantic document retrieval' },
            { value: 'Retrieval + generation prompts', label: 'grounded compliance answers' },
            { value: 'Full-stack interface', label: 'end-user experience' }
          ]
        },
        {
          type: 'links',
          heading: 'Proof',
          items: [
            { label: 'Certificate proof (PDF)', href: 'proofs/infosys.pdf' }
          ]
        }
      ]
    },

    'experience:first-impression': {
      id: 'experience:first-impression',
      kind: 'experience',
      title: 'Data Science Intern',
      kicker: 'Experience · Data Science & Analytics',
      summary: 'Handled large datasets in Snowflake and Python and built interactive Snowflake dashboards that made business trends easier to spot.',
      meta: [
        { label: 'Role', value: 'Data Science Intern' },
        { label: 'Org', value: 'First Impression Technologies · Nagpur, India' },
        { label: 'Timeline', value: 'July 2024 – August 2024' }
      ],
      links: [
        { label: 'PDF proof', href: 'proofs/First Impression.pdf' }
      ],
      stack: ['Python', 'Snowflake', 'SQL', 'Data Visualisation', 'Dashboards'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I did at First Impression Technologies',
          text: 'At First Impression Technologies I worked as a Data Science Intern on large datasets held in Snowflake and processed in Python. I cleaned and prepared the data, then built interactive Snowflake dashboards so the team could identify business trends and make decisions from the numbers instead of raw tables.'
        },
        {
          type: 'diagram',
          heading: 'How the data flows',
          diagram: 'firstImpression',
          caption: 'Raw business data is cleaned in Python, loaded into Snowflake, surfaced through interactive dashboards, and used by business units to spot trends.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Cleaned and prepared large datasets using Python before analysis in Snowflake.',
            'Worked with large datasets in Snowflake to explore and query business data.',
            'Built interactive Snowflake dashboards that made business trends easier to identify.',
            'Turned dashboard views into decision-ready insight for business units.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'Snowflake + Python', label: 'large dataset handling' },
            { value: 'Interactive dashboards', label: 'business trend identification' },
            { value: 'Business units', label: 'decision support through analytics' }
          ]
        },
        {
          type: 'links',
          heading: 'Proof',
          items: [
            { label: 'Certificate proof (PDF)', href: 'proofs/First Impression.pdf' }
          ]
        }
      ]
    },

    'experience:meta-craftlab': {
      id: 'experience:meta-craftlab',
      kind: 'experience',
      title: 'Front-End Engineer Intern',
      kicker: 'Experience · Front-End Engineering',
      summary: 'Built SvelteKit components in an Agile team, connected frontend work to backend APIs, and worked through Git-managed workflows.',
      meta: [
        { label: 'Role', value: 'Front-End Engineer Intern' },
        { label: 'Org', value: 'Meta Craftlab · Remote' },
        { label: 'Timeline', value: 'June 2024 – July 2024' }
      ],
      links: [
        { label: 'PDF proof', href: 'proofs/metacraftlab.pdf' }
      ],
      stack: ['SvelteKit', 'JavaScript', 'TypeScript', 'REST APIs', 'Git', 'Agile'],
      blocks: [
        {
          type: 'prose',
          heading: 'What I did at Meta Craftlab',
          text: 'At Meta Craftlab I worked as a Front-End Engineer Intern in an Agile team. I built SvelteKit components, connected the frontend to backend APIs, and kept changes moving through Git-managed workflows with the rest of the team.'
        },
        {
          type: 'diagram',
          heading: 'How the frontend fits together',
          diagram: 'metaCraftlab',
          caption: 'SvelteKit components call REST APIs that are handled by backend services, with the team working through Git-managed Agile workflows.'
        },
        {
          type: 'bullets',
          heading: 'What I built',
          items: [
            'Built reusable SvelteKit components as part of an Agile team.',
            'Connected frontend components to backend APIs so the UI reflected real data.',
            'Followed Git-managed workflows for branches, reviews and integration with teammates.',
            'Contributed to an iterative Agile delivery cycle with regular check-ins and changes in scope.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'SvelteKit', label: 'component development' },
            { value: 'Frontend ↔ backend APIs', label: 'data integration' },
            { value: 'Git-managed workflows', label: 'collaboration and delivery' },
            { value: 'Agile team', label: 'iterative development' }
          ]
        },
        {
          type: 'links',
          heading: 'Proof',
          items: [
            { label: 'Certificate proof (PDF)', href: 'proofs/metacraftlab.pdf' }
          ]
        }
      ]
    },

    'education:sit': {
      id: 'education:sit',
      kind: 'education',
      title: 'Symbiosis International University, Nagpur',
      kicker: 'Education · Computer Science & Engineering',
      summary: 'B.Tech in Computer Science & Engineering at Symbiosis International University, Nagpur (2022–2026), graduated with a CGPA of 8.47 / 10.0 and the Best Student Award for AY 2025–26.',
      meta: [
        { label: 'Degree', value: 'B.Tech Computer Science & Engineering' },
        { label: 'Institution', value: 'Symbiosis International University, Nagpur' },
        { label: 'Timeline', value: '2022 – 2026 · Graduated' },
        { label: 'CGPA', value: '8.47 / 10.0' }
      ],
      stack: ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Data Structures & Algorithms', 'Database Management Systems', 'Web Technologies'],
      blocks: [
        {
          type: 'prose',
          heading: 'My degree',
          text: 'I completed my B.Tech in Computer Science & Engineering at Symbiosis International University, Nagpur, from 2022 to 2026 and graduated with a CGPA of 8.47 / 10.0. The programme gave me the foundations I use daily as an AI Engineer and Data Analyst: algorithms, systems, databases, machine learning and software engineering. I was also recognised with the Best Student Award for Academic Year 2025–26.'
        },
        {
          type: 'diagram',
          heading: 'The journey at a glance',
          diagram: 'educationPath',
          caption: '2022 start of B.Tech CSE, 2024 IEEE Vice Chair, 2025 CSI Lead, and 2026 graduation with a CGPA of 8.47.'
        },
        {
          type: 'bullets',
          heading: 'Relevant coursework',
          items: [
            'Data Structures & Algorithms',
            'Operating Systems',
            'Computer Networks',
            'Database Management Systems',
            'Machine Learning',
            'Web Technologies',
            'Software Engineering',
            'Artificial Intelligence',
            'Data Science'
          ]
        },
        {
          type: 'bullets',
          heading: 'Languages & recognition',
          items: [
            'Hindi — Native',
            'English — Professional',
            'Best Student Award, SIT Nagpur — Academic Year 2025–26'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '8.47 / 10.0', label: 'CGPA' },
            { value: '2022 – 2026', label: 'B.Tech Computer Science & Engineering' },
            { value: 'Graduated', label: 'degree completed' },
            { value: 'Best Student Award', label: 'Academic Year 2025–26' }
          ]
        }
      ]
    },

    'leadership:csi': {
      id: 'leadership:csi',
      kind: 'leadership',
      title: 'CSI Lead',
      kicker: 'Leadership · Computer Society of India',
      summary: 'Led the CSI chapter at SIT Nagpur, organising technical events, workshops and hackathons and training 200+ students.',
      meta: [
        { label: 'Role', value: 'CSI Lead' },
        { label: 'Org', value: 'Computer Society of India, SIT Nagpur' },
        { label: 'Timeline', value: '2024 – 2025' }
      ],
      stack: ['Event Organization', 'Technical Workshops', 'Hackathons', 'Chapter Leadership', 'Mentoring'],
      blocks: [
        {
          type: 'prose',
          heading: 'Leading the CSI chapter',
          text: 'As CSI Lead at the Computer Society of India chapter of Symbiosis Institute of Technology, Nagpur, I led the chapter across 2024–2025. The work was technical and organisational at the same time: running technical events, workshops and hackathons, and coordinating the student community\'s technical initiatives. Across the chapter\'s programmes we trained 200+ students.'
        },
        {
          type: 'bullets',
          heading: 'What I did',
          items: [
            'Led the CSI chapter at SIT Nagpur and coordinated the student community\'s technical initiatives.',
            'Organised technical events that gave students a venue to learn and compete.',
            'Ran workshops and hackathons, training 200+ students.',
            'Worked with teams of students and faculty to plan and deliver activities end to end.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '200+', label: 'students trained' },
            { value: 'Technical events', label: 'organised as chapter lead' },
            { value: 'Workshops', label: 'hands-on technical sessions' },
            { value: 'Hackathons', label: 'organised for students' }
          ]
        }
      ]
    },

    'leadership:ieee': {
      id: 'leadership:ieee',
      kind: 'leadership',
      title: 'IEEE Vice Chair',
      kicker: 'Leadership · IEEE Student Chapter',
      summary: 'Served as IEEE Student Chapter Vice Chair at SIT Nagpur, acting as technical member across university clubs, heading competitions and facilitating industry–academia connections, boosting student participation by 40% across regional events.',
      meta: [
        { label: 'Role', value: 'IEEE Vice Chair' },
        { label: 'Org', value: 'IEEE Student Chapter, SIT Nagpur' },
        { label: 'Timeline', value: '2023 – 2024' }
      ],
      stack: ['Competition Management', 'Club Coordination', 'Industry–Academia Relations', 'Technical Leadership'],
      blocks: [
        {
          type: 'prose',
          heading: 'Leading the IEEE Student Chapter',
          text: 'As Vice Chair of the IEEE Student Chapter at SIT Nagpur in 2023–2024, I acted as a technical member in various university clubs, headed competitions, and facilitated industry–academia connections for students. The chapter\'s work boosted student participation by 40% across regional events.'
        },
        {
          type: 'bullets',
          heading: 'What I did',
          items: [
            'Served as Vice Chair of the IEEE Student Chapter, SIT Nagpur.',
            'Acted as a technical member across various university clubs.',
            'Headed competitions and coordinated their planning and delivery.',
            'Facilitated industry–academia connections so students could meet practitioners and researchers.',
            'Helped boost student participation by 40% across regional events.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '40%', label: 'increase in student participation across regional events' },
            { value: 'Vice Chair', label: 'IEEE Student Chapter, SIT Nagpur' },
            { value: 'Competitions', label: 'headed and coordinated' },
            { value: 'Industry–academia', label: 'connections facilitated for students' }
          ]
        }
      ]
    },

    'volunteering:kara': {
      id: 'volunteering:kara',
      kind: 'volunteering',
      title: 'Kara Foundation',
      kicker: 'Volunteering · Community Service',
      summary: 'Over 120 hours of community service with Kara Foundation in Nagpur across Fight Against Drugs, Women Safety & Empowerment and a Food Donation Drive.',
      meta: [
        { label: 'Role', value: 'Volunteer' },
        { label: 'Org', value: 'Community Service Organization · Nagpur' },
        { label: 'Timeline', value: 'July – November 2024' },
        { label: 'Hours', value: '120+ hours' }
      ],
      links: [
        { label: 'PDF proof', href: 'proofs/kara_foundation.pdf' }
      ],
      stack: ['Community Service', 'Awareness Campaigns', 'Event Coordination'],
      blocks: [
        {
          type: 'prose',
          heading: 'Volunteering with Kara Foundation',
          text: 'From July to November 2024 I volunteered with Kara Foundation, a community service organization in Nagpur, completing over 120 hours of direct community service. I participated in three major initiatives: Fight Against Drugs, Women Safety & Empowerment, and a Food Donation Drive for malnourished kids in the slums of Nagpur.'
        },
        {
          type: 'bullets',
          heading: 'Initiatives I worked on',
          items: [
            'Fight Against Drugs — community awareness work on substance abuse.',
            'Women Safety & Empowerment — helping run activities focused on safety and empowerment.',
            'Food Donation Drive — distributing food to malnourished children in the slums of Nagpur.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '120+ hours', label: 'direct community service' },
            { value: 'Fight Against Drugs', label: 'community initiative' },
            { value: 'Women Safety & Empowerment', label: 'community initiative' },
            { value: 'Food Donation Drive', label: 'support for malnourished children in Nagpur' }
          ]
        },
        {
          type: 'links',
          heading: 'Proof',
          items: [
            { label: 'Certificate proof (PDF)', href: 'proofs/kara_foundation.pdf' }
          ]
        }
      ]
    },

    'about:builder': {
      id: 'about:builder',
      kind: 'about',
      title: 'Innovation-Driven Builder',
      kicker: 'About · Builder',
      summary: 'AI Engineer, Data Analyst and researcher: B.Tech CSE graduate with an 8.47 CGPA, 3 IEEE publications and 1 published patent, with 10+ projects across AI, ML, web and cloud.',
      meta: [
        { label: 'Identity', value: 'AI Engineer · Data Analyst · Researcher' },
        { label: 'Education', value: 'B.Tech Computer Science & Engineering, Symbiosis International University, Nagpur' },
        { label: 'CGPA', value: '8.47 / 10.0' },
        { label: 'Research', value: '3 IEEE publications · 1 published patent' }
      ],
      stack: ['RAG', 'LLM Pipelines', 'Computer Vision', 'Data Analytics', 'Full-Stack Development', 'Python'],
      blocks: [
        {
          type: 'prose',
          heading: 'Who I am',
          text: 'I am an AI Engineer, Data Analyst and researcher. I am a B.Tech Computer Science & Engineering graduate from Symbiosis International University, Nagpur, with a CGPA of 8.47 / 10.0. I have 3 IEEE research publications and 1 published patent, and I have built 10+ projects across AI, machine learning, web and cloud solutions. What drives me is turning an idea into something that actually ships: GenAI systems, LLM pipelines, data analysis and real-world deployable AI.'
        },
        {
          type: 'bullets',
          heading: 'What I bring',
          items: [
            'B.Tech CSE graduate with an 8.47 / 10.0 CGPA at Symbiosis International University, Nagpur.',
            'AI Engineer, Data Analyst and researcher — from RAG and computer vision to dashboards.',
            '3 IEEE research publications and 1 published patent.',
            '10+ projects across AI, ML models, web and cloud solutions.',
            'Focus on GenAI, LLM systems and real-world deployable AI.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: '8.47', label: 'CGPA out of 10.0' },
            { value: '3 IEEE publications', label: 'peer-reviewed research' },
            { value: '1 published patent', label: 'AI-based website security' },
            { value: '10+ projects', label: 'across AI, ML, web and cloud' }
          ]
        }
      ]
    },

    'about:technical': {
      id: 'about:technical',
      kind: 'about',
      title: 'Technical Depth',
      kicker: 'About · Technical',
      summary: 'Python, Java, JavaScript, TypeScript and SQL/PL-SQL; RAG, LLM pipelines and computer vision; Snowflake, GCP, MongoDB and ServiceNow; AWS Certified AI Practitioner and IBM Data Science Professional, currently at NHIT.',
      meta: [
        { label: 'Languages', value: 'Python, Java, JavaScript, TypeScript, SQL/PL-SQL' },
        { label: 'AI focus', value: 'RAG, LLM pipelines, computer vision, machine learning' },
        { label: 'Platforms', value: 'Snowflake, GCP, MongoDB, ServiceNow (CSA + CAD)' },
        { label: 'Current role', value: 'Graduate Engineer Trainee (AI Engineering), National Highways Infra Trust (NHIT)' }
      ],
      stack: ['Python', 'Java', 'JavaScript', 'TypeScript', 'SQL', 'PL/SQL', 'RAG', 'LLM Pipelines', 'Computer Vision', 'Snowflake', 'GCP', 'MongoDB', 'ServiceNow', 'Microsoft Power Automate'],
      blocks: [
        {
          type: 'prose',
          heading: 'How I work across the stack',
          text: 'My technical foundation spans programming, applied AI and data platforms. I write Python, Java, JavaScript, TypeScript and SQL/PL-SQL. On the AI side I build RAG systems, LLM pipelines and computer vision applications. On the data side I work with Snowflake, GCP and MongoDB, and I hold ServiceNow CSA and CAD. I am an AWS Certified AI Practitioner and an IBM Data Science Professional. Today I am a Graduate Engineer Trainee (AI Engineering) at National Highways Infra Trust (NHIT), building RAG pipelines and Power Automate workflows with LLM orchestration.'
        },
        {
          type: 'bullets',
          heading: 'Core toolkit',
          items: [
            'Languages: Python, Java, JavaScript, TypeScript, SQL and PL/SQL.',
            'AI & ML: RAG, LLM pipelines, prompt engineering, Hugging Face Transformers, computer vision.',
            'Data & cloud: Snowflake, GCP, MongoDB, interactive dashboards and SQL analytics.',
            'Enterprise platforms: ServiceNow (CSA + CAD), Microsoft Power Automate.',
            'Certifications: AWS Certified AI Practitioner; IBM Data Science Professional.',
            'Current role: Graduate Engineer Trainee (AI Engineering) at NHIT, building RAG pipelines across highway infrastructure documentation, regulatory compliances and contracts.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'AWS Certified AI Practitioner', label: 'certification' },
            { value: 'IBM Data Science Professional', label: 'certification' },
            { value: 'ServiceNow', label: 'CSA + CAD certified' },
            { value: 'Present', label: 'current role at NHIT' }
          ]
        }
      ]
    },

    'about:leadership': {
      id: 'about:leadership',
      kind: 'about',
      title: 'Leadership & Impact',
      kicker: 'About · Leadership',
      summary: 'CSI Lead and IEEE Vice Chair at SIT Nagpur (2023–2026), engineering experience across NHIT, HCL, Baseraa, HumanizeIQ, Infosys and more, Best Student Award AY 2025–26 and 120+ volunteering hours.',
      meta: [
        { label: 'Leadership', value: 'CSI Lead & IEEE Vice Chair, SIT Nagpur' },
        { label: 'Timeline', value: '2023 – 2026' },
        { label: 'Recognition', value: 'Best Student Award, Academic Year 2025–26' },
        { label: 'Community', value: '120+ volunteering hours' }
      ],
      stack: ['Technical Leadership', 'Event Management', 'Community Engagement', 'Mentoring'],
      blocks: [
        {
          type: 'prose',
          heading: 'Leading and giving back',
          text: 'Leadership and impact sit alongside my engineering work. I served as IEEE Vice Chair and then CSI Lead at SIT Nagpur between 2023 and 2026, coordinating clubs, competitions, technical events, workshops and hackathons. I bring engineering experience across NHIT, HCL, Baseraa, HumanizeIQ, Infosys and more. I was honoured with the Best Student Award for Academic Year 2025–26 at SIT Nagpur, and I have contributed 120+ hours of volunteering in community development initiatives.'
        },
        {
          type: 'bullets',
          heading: 'Highlights',
          items: [
            'CSI Lead and IEEE Vice Chair at SIT Nagpur (2023–2026), leading technical events, workshops, hackathons and competitions.',
            'Trained 200+ students through CSI programmes and boosted student participation by 40% across regional events as IEEE Vice Chair.',
            'Engineering experience across NHIT, HCL, Baseraa, HumanizeIQ, Infosys and more.',
            'Best Student Award, SIT Nagpur — Academic Year 2025–26.',
            '120+ volunteering hours with Kara Foundation in Nagpur across Fight Against Drugs, Women Safety & Empowerment and a Food Donation Drive.'
          ]
        },
        {
          type: 'metrics',
          heading: 'At a glance',
          items: [
            { value: 'CSI Lead & IEEE Vice Chair', label: 'SIT Nagpur, 2023–2026' },
            { value: '200+', label: 'students trained' },
            { value: '40%', label: 'increase in student participation across regional events' },
            { value: 'Best Student Award', label: 'Academic Year 2025–26' },
            { value: '120+ hours', label: 'volunteering in community development' },
            { value: '6+ roles', label: 'engineering experience across NHIT, HCL, Baseraa, HumanizeIQ, Infosys and more' }
          ]
        }
      ]
    }
  };

  root.PORTFOLIO_CASES = CASES;
  if (typeof module !== 'undefined' && module.exports) module.exports = CASES;
})(typeof window !== 'undefined' ? window : globalThis);
