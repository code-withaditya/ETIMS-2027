import { BROCHURE_DATA, SHARED_TRACK_IMAGES } from '@/data/brochureData';

export interface TrackTopicDetail {
  name: string;
  explanation: string;
  keywords: string[];
}

export interface TrackContent {
  code: string; // t1..t8
  trackId: string; // T1..T8
  title: string;
  department: string;
  image: string;
  accent: string;
  description: string;
  topics: TrackTopicDetail[];
  relatedTracks: { code: string; title: string }[];
}

export const TRACK_TOPICS_MAP: Record<string, TrackContent> = {
  t1: {
    code: 't1',
    trackId: 'T1',
    title: 'Computer Science and Artificial Intelligence',
    department: 'Department of Computer Science and Engineering',
    image: SHARED_TRACK_IMAGES.T1.image,
    accent: '#1E3A8A',
    description: 'Artificial intelligence, high-performance computing, data science, vision, NLP, software engineering, cybersecurity, and blockchain technologies.',
    topics: [
      {
        name: 'AI, machine learning and deep learning',
        explanation: 'Development of intelligent algorithms, neural networks, and automated reasoning models for predictive analytics and classification.',
        keywords: ['Neural Networks', 'Predictive Modeling', 'Pattern Recognition']
      },
      {
        name: 'Data science',
        explanation: 'Extraction of actionable insights and knowledge from large-scale structured and unstructured datasets.',
        keywords: ['Big Data', 'Statistical Analytics', 'Data Visualization']
      },
      {
        name: 'Cloud and high-performance computing',
        explanation: 'Scalable distributed systems, parallel processing architectures, and virtualized enterprise infrastructure.',
        keywords: ['Distributed Systems', 'Parallel Processing', 'Virtualization']
      },
      {
        name: 'Cybersecurity and blockchain',
        explanation: 'Securing digital assets, cryptographic protocols, decentralized ledgers, and threat mitigation frameworks.',
        keywords: ['Cryptography', 'Decentralized Ledgers', 'Network Security']
      },
      {
        name: 'Computer vision and NLP',
        explanation: 'Enabling machines to interpret visual imagery, video, and human natural language accurately.',
        keywords: ['Image Processing', 'Text Mining', 'Generative Models']
      },
      {
        name: 'Software engineering',
        explanation: 'Rigorous methodologies, design patterns, testing, and lifecycle management for reliable software systems.',
        keywords: ['System Architecture', 'Agile Methodologies', 'Code Quality']
      }
    ],
    relatedTracks: [
      { code: 't5', title: 'Electronics and Communication Engineering' },
      { code: 't7', title: 'Management' }
    ]
  },
  t2: {
    code: 't2',
    trackId: 'T2',
    title: 'Civil Engineering and Infrastructure',
    department: 'Department of Civil Engineering',
    image: SHARED_TRACK_IMAGES.T2.image,
    accent: '#0F766E',
    description: 'Structural and geotechnical engineering, sustainable infrastructure, transportation, hydrology, and advanced construction materials.',
    topics: [
      {
        name: 'Structural, geotechnical, transportation and railway engineering',
        explanation: 'Design and safety analysis of buildings, foundations, highways, and railway systems under static and dynamic loads.',
        keywords: ['Foundation Design', 'Highway Engineering', 'Load Analysis']
      },
      {
        name: 'Pavements',
        explanation: 'Material characterization, stress distribution, and durability optimization for flexible and rigid road pavements.',
        keywords: ['Bituminous Mixes', 'Concrete Slabs', 'Surface Friction']
      },
      {
        name: 'Water resources and environmental engineering',
        explanation: 'Hydrological modelling, watershed management, wastewater treatment, and pollution control technologies.',
        keywords: ['Hydrology', 'Wastewater Treatment', 'Eco-hydraulics']
      },
      {
        name: 'Construction management',
        explanation: 'Project planning, scheduling, cost estimation, quality control, and safety administration on construction sites.',
        keywords: ['Project Scheduling', 'Cost Estimation', 'Site Safety']
      },
      {
        name: 'Advanced construction materials',
        explanation: 'Development and testing of eco-friendly, high-strength, and self-healing building composites.',
        keywords: ['High-Strength Concrete', 'Eco-composites', 'Material Durability']
      },
      {
        name: 'Geospatial technologies',
        explanation: 'Application of GIS, remote sensing, and surveying tools for spatial mapping and urban planning.',
        keywords: ['GIS Mapping', 'Remote Sensing', 'Spatial Analysis']
      }
    ],
    relatedTracks: [
      { code: 't4', title: 'Mechanical and Manufacturing Engineering' },
      { code: 't6', title: 'Applied Science' }
    ]
  },
  t3: {
    code: 't3',
    trackId: 'T3',
    title: 'Electrical Engineering',
    department: 'Department of Electrical and Electronics Engineering',
    image: SHARED_TRACK_IMAGES.T3.image,
    accent: '#B45309',
    description: 'Renewable energy, smart grids, power electronics, drives, electric mobility, and modern energy management systems.',
    topics: [
      {
        name: 'Renewable energy',
        explanation: 'Integration, conversion, and optimization of solar, wind, and alternate clean energy sources.',
        keywords: ['Solar PV Systems', 'Wind Turbines', 'Clean Energy']
      },
      {
        name: 'Power systems and smart grids',
        explanation: 'Modernization of electrical transmission networks with automated monitoring, demand response, and stability controls.',
        keywords: ['Grid Stability', 'Demand Response', 'Smart Metering']
      },
      {
        name: 'Power electronics and drives',
        explanation: 'Static power converters, motor speed controllers, and efficient energy conversion topologies.',
        keywords: ['Inverters', 'AC/DC Converters', 'Motor Control']
      },
      {
        name: 'Electrical machines',
        explanation: 'Design, performance analysis, and efficiency enhancement of transformers, generators, and motors.',
        keywords: ['Transformers', 'Synchronous Machines', 'Electromagnetics']
      },
      {
        name: 'Energy storage',
        explanation: 'Battery technologies, supercapacitors, and grid-scale storage systems for uninterrupted power supply.',
        keywords: ['Lithium-ion', 'Supercapacitors', 'Battery Management']
      },
      {
        name: 'Electric vehicles',
        explanation: 'Powertrain integration, charging infrastructure, and vehicle-to-grid (V2G) power transfer.',
        keywords: ['EV Powertrains', 'Charging Stations', 'V2G Integration']
      },
      {
        name: 'Energy management',
        explanation: 'Optimizing industrial and commercial power consumption through smart auditing and load balancing.',
        keywords: ['Energy Auditing', 'Load Balancing', 'Power Efficiency']
      }
    ],
    relatedTracks: [
      { code: 't4', title: 'Mechanical and Manufacturing Engineering' },
      { code: 't5', title: 'Electronics and Communication Engineering' }
    ]
  },
  t4: {
    code: 't4',
    trackId: 'T4',
    title: 'Mechanical and Manufacturing Engineering',
    department: 'Department of Mechanical Engineering',
    image: SHARED_TRACK_IMAGES.T4.image,
    accent: '#7A1F3D',
    description: 'Additive manufacturing, smart Industry 4.0 systems, robotics, thermal-fluid dynamics, automotive, and computational mechanics.',
    topics: [
      {
        name: 'Advanced and additive manufacturing',
        explanation: '3D printing, rapid prototyping, and precision machining processes for complex geometries.',
        keywords: ['3D Printing', 'Rapid Prototyping', 'Laser Sintering']
      },
      {
        name: 'Industry 4.0 and smart manufacturing',
        explanation: 'Cyber-physical production systems, industrial IoT, and automated factory floors.',
        keywords: ['Industrial IoT', 'Digital Twins', 'Automation']
      },
      {
        name: 'Robotics and automation',
        explanation: 'Kinematic design, sensor integration, and control algorithms for industrial and service robots.',
        keywords: ['Kinematics', 'Actuators', 'Robot Control']
      },
      {
        name: 'Thermal and fluid engineering',
        explanation: 'Heat transfer enhancement, fluid mechanics, aerodynamics, and thermal system design.',
        keywords: ['Heat Exchangers', 'Fluid Dynamics', 'Thermodynamics']
      },
      {
        name: 'Automobile engineering',
        explanation: 'Vehicle dynamics, powertrain design, safety mechanisms, and fuel efficiency improvements.',
        keywords: ['Vehicle Dynamics', 'Powertrain', 'Crashworthiness']
      },
      {
        name: 'Mechanical design and computational mechanics',
        explanation: 'Finite element analysis (FEA), stress simulation, and computer-aided engineering design.',
        keywords: ['FEA Simulation', 'Stress Analysis', 'CAD Design']
      }
    ],
    relatedTracks: [
      { code: 't2', title: 'Civil Engineering and Infrastructure' },
      { code: 't3', title: 'Electrical Engineering' }
    ]
  },
  t5: {
    code: 't5',
    trackId: 'T5',
    title: 'Electronics and Communication Engineering',
    department: 'Department of Electrical and Electronics Engineering',
    image: SHARED_TRACK_IMAGES.T5.image,
    accent: '#1D4ED8',
    description: 'Next-generation 5G/6G wireless networks, IoT, embedded systems, VLSI circuits, microwaves, and optical communication.',
    topics: [
      {
        name: 'Wireless and 5G/6G communication',
        explanation: 'High-speed cellular architectures, spectral efficiency, massive MIMO, and propagation modeling.',
        keywords: ['Massive MIMO', 'Cellular Networks', 'Spectral Efficiency']
      },
      {
        name: 'IoT and embedded systems',
        explanation: 'Microcontroller programming, low-power sensor nodes, and connected edge devices.',
        keywords: ['Microcontrollers', 'Sensor Nodes', 'Edge Computing']
      },
      {
        name: 'VLSI',
        explanation: 'Very-large-scale integration circuit design, semiconductor device physics, and low-power chip architecture.',
        keywords: ['CMOS Design', 'Semiconductors', 'Low-power ICs']
      },
      {
        name: 'Signal and image processing',
        explanation: 'Digital filtering, feature extraction, computer vision, and biomedical signal enhancement.',
        keywords: ['Digital Filters', 'Feature Extraction', 'Image Enhancement']
      },
      {
        name: 'Antennas and microwave engineering',
        explanation: 'RF patch antennas, metamaterials, waveguides, and radar communication systems.',
        keywords: ['RF Antennas', 'Waveguides', 'Radar Systems']
      },
      {
        name: 'Sensors',
        explanation: 'Design and calibration of transducers for chemical, physical, and biological measurements.',
        keywords: ['Transducers', 'Biosensors', 'Calibration']
      },
      {
        name: 'Optical communication',
        explanation: 'Fiber-optic transmission, photonic integrated circuits, and laser communication.',
        keywords: ['Fiber Optics', 'Photonics', 'Laser Communication']
      }
    ],
    relatedTracks: [
      { code: 't1', title: 'Computer Science and Artificial Intelligence' },
      { code: 't3', title: 'Electrical Engineering' }
    ]
  },
  t6: {
    code: 't6',
    trackId: 'T6',
    title: 'Applied Science',
    department: 'Department of Applied Sciences',
    image: SHARED_TRACK_IMAGES.T6.image,
    accent: '#0D9488',
    description: 'Condensed matter physics, photonics, nanomaterials, green chemistry, polymers, optimization, statistics, and cryptography.',
    topics: [
      {
        name: 'Applied and condensed-matter physics',
        explanation: 'Study of solid-state electronic properties, semiconductor physics, and quantum structures.',
        keywords: ['Solid-state Physics', 'Semiconductors', 'Quantum Mechanics']
      },
      {
        name: 'Photonics and thin films',
        explanation: 'Light-matter interaction, optical coatings, and semiconductor thin-film deposition.',
        keywords: ['Optical Coatings', 'Thin-film Deposition', 'Laser Physics']
      },
      {
        name: 'Nanomaterials and functional materials',
        explanation: 'Synthesis and characterization of nanoparticles, carbon nanotubes, and smart responsive materials.',
        keywords: ['Nanoparticles', 'Carbon Nanotubes', 'Characterization']
      },
      {
        name: 'Electrochemistry and energy-storage materials',
        explanation: 'Electrochemical cells, fuel cells, supercapacitor electrodes, and corrosion science.',
        keywords: ['Fuel Cells', 'Corrosion Science', 'Electrode Kinetics']
      },
      {
        name: 'Catalysis, polymers and green chemistry',
        explanation: 'Eco-friendly chemical synthesis, biodegradable polymers, and catalytic reaction pathways.',
        keywords: ['Green Synthesis', 'Biopolymers', 'Catalysis']
      },
      {
        name: 'Environmental and analytical chemistry',
        explanation: 'Trace pollutant detection, spectroscopic analysis, and environmental monitoring.',
        keywords: ['Spectroscopy', 'Pollutant Detection', 'Analytical Chemistry']
      },
      {
        name: 'Mathematical modelling and numerical methods',
        explanation: 'Differential equations, numerical simulation, and mathematical formulations for physical systems.',
        keywords: ['Numerical Simulation', 'Differential Equations', 'Mathematical Modeling']
      },
      {
        name: 'Optimization, statistics and cryptography',
        explanation: 'Operations research, probabilistic modelling, and mathematical cryptography.',
        keywords: ['Operations Research', 'Probability', 'Mathematical Cryptography']
      }
    ],
    relatedTracks: [
      { code: 't1', title: 'Computer Science and Artificial Intelligence' },
      { code: 't2', title: 'Civil Engineering and Infrastructure' }
    ]
  },
  t7: {
    code: 't7',
    trackId: 'T7',
    title: 'Management',
    department: 'Department of Management',
    image: SHARED_TRACK_IMAGES.T7.image,
    accent: '#B45309',
    description: 'Technology and innovation strategy, supply chain resilience, entrepreneurship ecosystems, FinTech, and sustainable ESG practices.',
    topics: [
      {
        name: 'Technology and innovation management',
        explanation: 'R&D strategy, technology adoption lifecycles, and managing disruptive digital innovations.',
        keywords: ['R&D Strategy', 'Innovation Lifecycles', 'Disruptive Tech']
      },
      {
        name: 'Operations and supply-chain management',
        explanation: 'Logistics optimization, inventory control, resilient supply networks, and lean manufacturing.',
        keywords: ['Logistics', 'Inventory Control', 'Lean Operations']
      },
      {
        name: 'Project and construction management',
        explanation: 'Resource allocation, risk assessment, earned value management, and timeline execution.',
        keywords: ['Risk Assessment', 'Resource Allocation', 'Project Planning']
      },
      {
        name: 'Entrepreneurship and start-up ecosystems',
        explanation: 'Venture creation, incubation models, funding strategies, and business model canvas design.',
        keywords: ['Venture Creation', 'Incubation', 'Business Models']
      },
      {
        name: 'Business analytics and decision sciences',
        explanation: 'Data-driven decision making, predictive business intelligence, and market trend analysis.',
        keywords: ['Business Intelligence', 'Predictive Analytics', 'Market Research']
      },
      {
        name: 'Human resource and organisational management',
        explanation: 'Talent acquisition, organizational behaviour, leadership development, and workplace psychology.',
        keywords: ['Organizational Behavior', 'Talent Management', 'Leadership']
      },
      {
        name: 'Financial management and FinTech',
        explanation: 'Corporate finance, digital banking, algorithmic trading, and blockchain financial systems.',
        keywords: ['Corporate Finance', 'Digital Banking', 'FinTech']
      },
      {
        name: 'Sustainable business and ESG practices',
        explanation: 'Environmental, Social, and Governance (ESG) criteria, circular economy models, and green corporate strategy.',
        keywords: ['ESG Standards', 'Circular Economy', 'Green Strategy']
      }
    ],
    relatedTracks: [
      { code: 't1', title: 'Computer Science and Artificial Intelligence' },
      { code: 't8', title: 'Humanities and Library Science' }
    ]
  },
  t8: {
    code: 't8',
    trackId: 'T8',
    title: 'Humanities and Library Science',
    department: 'Department of English and Humanities',
    image: SHARED_TRACK_IMAGES.T8.image,
    accent: '#BE185D',
    description: 'Technical communication, linguistics, ethics and culture, digital humanities, knowledge systems, and research metrics.',
    topics: [
      {
        name: 'English language, literature and linguistics',
        explanation: 'Phonetics, sociolinguistics, comparative literature, and discourse analysis.',
        keywords: ['Sociolinguistics', 'Comparative Literature', 'Discourse Analysis']
      },
      {
        name: 'Professional and technical communication',
        explanation: 'Effective scientific writing, technical documentation, and cross-cultural communication.',
        keywords: ['Scientific Writing', 'Technical Documentation', 'Communication']
      },
      {
        name: 'Ethics, society and culture',
        explanation: 'Technological ethics, social responsibility, cultural heritage preservation, and philosophical inquiry.',
        keywords: ['Tech Ethics', 'Social Responsibility', 'Cultural Heritage']
      },
      {
        name: 'Digital humanities',
        explanation: 'Intersection of computing and humanities disciplines, digital archiving, and text encoding.',
        keywords: ['Digital Archiving', 'Text Encoding', 'Computational Humanities']
      },
      {
        name: 'Library and information science',
        explanation: 'Information organization, cataloging standards, library administration, and user services.',
        keywords: ['Cataloging', 'Library Administration', 'Information Retrieval']
      },
      {
        name: 'Digital libraries and knowledge management',
        explanation: 'Institutional repositories, metadata schemas, and enterprise knowledge sharing.',
        keywords: ['Repositories', 'Metadata Schemas', 'Knowledge Management']
      },
      {
        name: 'Scholarly communication and research metrics',
        explanation: 'Bibliometrics, citation analysis, open-access publishing models, and research impact evaluation.',
        keywords: ['Bibliometrics', 'Citation Analysis', 'Open Access']
      },
      {
        name: 'Information literacy',
        explanation: 'Evaluating digital sources, critical thinking in information consumption, and lifelong learning.',
        keywords: ['Critical Thinking', 'Information Evaluation', 'Digital Literacy']
      }
    ],
    relatedTracks: [
      { code: 't7', title: 'Management' },
      { code: 't1', title: 'Computer Science and Artificial Intelligence' }
    ]
  }
};
