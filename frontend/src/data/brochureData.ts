/**
 * ETIMS 2027 Brochure Data (Single Source of Truth)
 * Notice Reference: NSIT/DO/NOT/128/26
 * All information strictly verified from official brochure and approved institutional guidelines.
 */

export interface TrackTopic {
  id: string;
  name: string;
}

export interface TechnicalTrack {
  id: string;
  code: string; // T1, T2, ...
  title: string;
  department: string;
  description: string;
  topics: string[];
  icon: string;
}

export interface CommitteeMember {
  role: string;
  name: string;
  designation: string;
  affiliation: string;
  initials: string;
  category: 'patron' | 'convenor' | 'advisory' | 'volunteer';
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  dateFormatted: string;
  isoDate: string; // For countdown and ICS export
  type: 'TENTATIVE' | 'PROVISIONAL';
  description: string;
  isConference?: boolean;
}

export interface FeeStructure {
  category: string;
  code: string;
  earlyInr: number;
  regularInr: number;
  description: string;
}

export const SHARED_TRACK_IMAGES: Record<string, { image: string; alt: string }> = {
  T1: { image: '/track/t1-cs-ai.png?v=2', alt: 'T1 Computer Science and AI: circuit chip image' },
  T2: { image: '/track/t2-civil.png?v=2', alt: 'T2 Civil Engineering and Infrastructure: bridge and city image' },
  T3: { image: '/track/t3-electrical.png?v=2', alt: 'T3 Electrical Engineering: power pylons, transmission lines, and wind turbines' },
  T4: { image: '/track/t4-mechanical.png?v=2', alt: 'T4 Mechanical and Manufacturing: robot arm and 3D printer image' },
  T5: { image: '/track/t5-ece.png?v=2', alt: 'T5 Electronics and Communication: satellite dish, fibre optics, and antenna image' },
  T6: { image: '/track/t6-applied-science.png?v=2', alt: 'T6 Applied Science: atoms, molecules and laser lab image' },
  T7: { image: '/track/t7-management.png?v=2', alt: 'T7 Management: people at a meeting table image' },
  T8: { image: '/track/t8-humanities.png?v=2', alt: 'T8 Humanities and Library Science: books and scrolls image' },
};

export const BROCHURE_DATA = {
  conference: {
    name: "1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies",
    shortName: "ETIMS 2027",
    noticeRef: "NSIT/DO/NOT/128/26",
    themes: ["Science", "Engineering", "Management", "Humanities"],
    dates: "23–24 July 2027 (Tentative)",
    startDateIso: "2027-07-23T09:00:00+05:30",
    endDateIso: "2027-07-24T18:00:00+05:30",
    mode: "Physical Mode",
    venueName: "Netaji Subhas Institute of Technology (NSIT)",
    venueAddress: "Amhara, Bihta, Patna – 801106, Bihar, India",
    venueDistance: "~30 km west of Patna",
    scale: "8 Technical Tracks · 200–300 Expected Participants",
    expectedDelegates: "200–300",
    tagline: "ONE PLATFORM. EVERY CONFERENCE DETAIL. SMARTER RESEARCH. INSTANT ANSWERS.",
    programmeFormat: [
      "Keynote and invited lectures",
      "Parallel technical sessions (oral and poster presentations)",
      "Industry interactions and panel discussions"
    ],
    whoShouldAttend: [
      "Faculty and academicians",
      "Scientists and R&D researchers",
      "Research scholars and PG students",
      "UG students",
      "Industry professionals and entrepreneurs",
      "Government and PSU representatives",
      "Librarians and information professionals"
    ],
    awards: [
      {
        title: "Best Paper Award",
        description: "Recognizing outstanding technical quality, methodology, and scientific rigor."
      },
      {
        title: "Best Student Paper Award",
        description: "Conferred to exceptional original research authored and presented by students."
      },
      {
        title: "Best Poster Award",
        description: "Awarded for clarity, visual communication, and depth of technical discussion."
      }
    ],
    reviewPolicyStatement:
      "All submissions undergo preliminary screening for relevance, originality, and similarity, followed by independent peer review. Publication arrangements with an academic publisher are currently being explored; proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.",
    authorSubmissionRules: [
      "Original and unpublished full-length papers only.",
      "Abstract strictly 250–300 words, subject to final publisher template.",
      "Accepted file formats: PDF or DOCX (maximum file size: 10 MB).",
      "At least one author of each accepted paper must register and present in person at NSIT Bihta."
    ],
    accommodationNote:
      "Limited accommodation may be available on prior request, subject to availability. Travel details will be shared through the conference website.",
    sponsorshipInvitation:
      "Industries, PSUs, research organisations, and professional bodies are invited to partner with ETIMS 2027. Opportunities include institutional visibility, exhibition stalls, and souvenir advertisements. Specific categories and benefit packages will be communicated separately.",
    coordinates: {
      lat: 25.537341987736482,
      lng: 84.85350938846008,
      label: "Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106"
    }
  },

  institution: {
    name: "Netaji Subhas Institute of Technology (NSIT)",
    established: 2007,
    location: "Amhara, Bihta, Patna – 801106, Bihar",
    campusArea: "~9.2-acre campus",
    approvals: [
      "All India Council for Technical Education (AICTE), New Delhi",
      "Government of Bihar (Department of Science and Technology)"
    ],
    affiliations: [
      "B.Tech programmes affiliated with Bihar Engineering University (BEU)",
      "Diploma programmes affiliated with State Board of Technical Education (SBTE)",
      "Management programmes affiliated with Aryabhatta Knowledge University (AKU)"
    ],
    campusHighlights: [
      "Modern Laboratories",
      "Engineering Workshops",
      "Digital Library",
      "Auditorium",
      "Hostels",
      "Sports Facilities"
    ],
    departments: [
      "Department of Civil Engineering",
      "Department of Mechanical Engineering",
      "Department of Electrical and Electronics Engineering",
      "Department of Computer Science and Engineering",
      "Department of Applied Sciences",
      "Department of Management",
      "Department of English and Humanities"
    ]
  },

  contact: {
    convenor: "Dr. Atif Hussain",
    convenorDesignation: "Assistant Professor, Department of Civil Engineering, NSIT",
    email: "etims2027@nsiterp.in",
    phone: "+91 83402 58426",
    address: "Netaji Subhas Institute of Technology, Amhara, Bihta, Patna – 801106, Bihar, India"
  },

  tracks: [
    {
      id: "T1",
      code: "TRACK T1",
      title: "Computer Science and Artificial Intelligence",
      department: "Department of Computer Science and Engineering",
      description: "Artificial intelligence, high-performance computing, data science, vision, NLP, software engineering, cybersecurity, and blockchain technologies.",
      icon: "Cpu",
      topics: [
        "AI, machine learning and deep learning",
        "Data science",
        "Cloud and high-performance computing",
        "Cybersecurity and blockchain",
        "Computer vision and NLP",
        "Software engineering"
      ]
    },
    {
      id: "T2",
      code: "TRACK T2",
      title: "Civil Engineering and Infrastructure",
      department: "Department of Civil Engineering",
      description: "Structural and geotechnical engineering, sustainable infrastructure, transportation, hydrology, and advanced construction materials.",
      icon: "Building2",
      topics: [
        "Structural, geotechnical, transportation and railway engineering",
        "Pavements",
        "Water resources and environmental engineering",
        "Construction management",
        "Advanced construction materials",
        "Geospatial technologies"
      ]
    },
    {
      id: "T3",
      code: "TRACK T3",
      title: "Electrical Engineering",
      department: "Department of Electrical and Electronics Engineering",
      description: "Renewable energy, smart grids, power electronics, drives, electric mobility, and modern energy management systems.",
      icon: "Zap",
      topics: [
        "Renewable energy",
        "Power systems and smart grids",
        "Power electronics and drives",
        "Electrical machines",
        "Energy storage",
        "Electric vehicles",
        "Energy management"
      ]
    },
    {
      id: "T4",
      code: "TRACK T4",
      title: "Mechanical and Manufacturing Engineering",
      department: "Department of Mechanical Engineering",
      description: "Additive manufacturing, smart Industry 4.0 systems, robotics, thermal-fluid dynamics, automotive, and computational mechanics.",
      icon: "Cog",
      topics: [
        "Advanced and additive manufacturing",
        "Industry 4.0 and smart manufacturing",
        "Robotics and automation",
        "Thermal and fluid engineering",
        "Automobile engineering",
        "Mechanical design and computational mechanics"
      ]
    },
    {
      id: "T5",
      code: "TRACK T5",
      title: "Electronics and Communication Engineering",
      department: "Department of Electrical and Electronics Engineering",
      description: "Next-generation 5G/6G wireless networks, IoT, embedded systems, VLSI circuits, microwaves, and optical communication.",
      icon: "Radio",
      topics: [
        "Wireless and 5G/6G communication",
        "IoT and embedded systems",
        "VLSI",
        "Signal and image processing",
        "Antennas and microwave engineering",
        "Sensors",
        "Optical communication"
      ]
    },
    {
      id: "T6",
      code: "TRACK T6",
      title: "Applied Science",
      department: "Department of Applied Sciences",
      description: "Condensed matter physics, photonics, nanomaterials, green chemistry, polymers, optimization, statistics, and cryptography.",
      icon: "Atom",
      topics: [
        "Applied and condensed-matter physics",
        "Photonics and thin films",
        "Nanomaterials and functional materials",
        "Electrochemistry and energy-storage materials",
        "Catalysis, polymers and green chemistry",
        "Environmental and analytical chemistry",
        "Mathematical modelling and numerical methods",
        "Optimization, statistics and cryptography"
      ]
    },
    {
      id: "T7",
      code: "TRACK T7",
      title: "Management",
      department: "Department of Management",
      description: "Technology and innovation strategy, supply chain resilience, entrepreneurship ecosystems, FinTech, and sustainable ESG practices.",
      icon: "BarChart3",
      topics: [
        "Technology and innovation management",
        "Operations and supply-chain management",
        "Project and construction management",
        "Entrepreneurship and start-up ecosystems",
        "Business analytics and decision sciences",
        "Human resource and organisational management",
        "Financial management and FinTech",
        "Sustainable business and ESG practices"
      ]
    },
    {
      id: "T8",
      code: "TRACK T8",
      title: "Humanities and Library Science",
      department: "Department of English and Humanities",
      description: "Technical communication, linguistics, ethics and culture, digital humanities, knowledge systems, and research metrics.",
      icon: "BookOpen",
      topics: [
        "English language, literature and linguistics",
        "Professional and technical communication",
        "Ethics, society and culture",
        "Digital humanities",
        "Library and information science",
        "Digital libraries and knowledge management",
        "Sch scholarly communication and research metrics",
        "Information literacy"
      ]
    }
  ] as TechnicalTrack[],

  milestones: [
    {
      id: "cfp",
      title: "Call for Papers",
      date: "January 2027",
      dateFormatted: "January 2027",
      isoDate: "2027-01-15T00:00:00+05:30",
      type: "PROVISIONAL",
      description: "Official release of call for research submissions across all 8 technical tracks."
    },
    {
      id: "full-paper",
      title: "Full Paper Submission Deadline",
      date: "30 March 2027",
      dateFormatted: "30 March 2027",
      isoDate: "2027-03-30T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Last date to submit complete manuscripts (250–300 words abstract, PDF/DOCX) for review."
    },
    {
      id: "acceptance",
      title: "Acceptance Notification",
      date: "31 May 2027",
      dateFormatted: "31 May 2027",
      isoDate: "2027-05-31T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Communication of screening and peer review results to corresponding authors."
    },
    {
      id: "camera-ready",
      title: "Camera-Ready Submission",
      date: "20 June 2027",
      dateFormatted: "20 June 2027",
      isoDate: "2027-06-20T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Final revised paper submission incorporating reviewer recommendations."
    },
    {
      id: "early-reg",
      title: "Early Registration Deadline",
      date: "20 June 2027",
      dateFormatted: "20 June 2027",
      isoDate: "2027-06-20T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Concessional early-bird fee deadline for all participant categories."
    },
    {
      id: "final-reg",
      title: "Final Registration Deadline",
      date: "10 July 2027",
      dateFormatted: "10 July 2027",
      isoDate: "2027-07-10T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Final deadline for authors and attendees to complete registration."
    },
    {
      id: "conf-opening",
      title: "Conference Dates",
      date: "23–24 July 2027",
      dateFormatted: "23–24 July 2027",
      isoDate: "2027-07-23T09:00:00+05:30",
      type: "TENTATIVE",
      description: "Inaugural ceremony, keynote addresses, parallel technical sessions, and awards at NSIT Bihta.",
      isConference: true
    }
  ] as Milestone[],

  feeStructure: [
    {
      category: "Faculty / academicians",
      code: "FACULTY",
      earlyInr: 2500,
      regularInr: 3000,
      description: "Faculty and academicians from colleges, institutes, and universities."
    },
    {
      category: "Industry professionals",
      code: "INDUSTRY",
      earlyInr: 3500,
      regularInr: 4000,
      description: "Participants and researchers representing corporate and industrial organisations."
    },
    {
      category: "Research scholars / PG",
      code: "SCHOLAR_PG",
      earlyInr: 1500,
      regularInr: 2000,
      description: "Registered Ph.D. scholars, M.Tech, MBA, and other post-graduate scholars."
    },
    {
      category: "UG students",
      code: "UG_STUDENT",
      earlyInr: 800,
      regularInr: 1000,
      description: "Undergraduate degree and diploma students (ID card verification required)."
    },
    {
      category: "Non-presenting co-author / attendee",
      code: "ATTENDEE",
      earlyInr: 500,
      regularInr: 500,
      description: "Non-presenting co-authors or general attendees participating in conference sessions."
    }
  ] as FeeStructure[],

  committees: {
    patrons: [
      {
        role: "Chief Patron",
        name: "Mr. M. M. Singh",
        designation: "Chairman",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "MS",
        category: "patron"
      },
      {
        role: "Patron",
        name: "Mrs. Nitu Singh",
        designation: "Managing Director",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "NS",
        category: "patron"
      },
      {
        role: "Co-Patron",
        name: "Dr. Jyotirmayee Dalei",
        designation: "Director",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "JD",
        category: "patron"
      }
    ] as CommitteeMember[],

    convenors: [
      {
        role: "Convenor",
        name: "Dr. Atif Hussain",
        designation: "Assistant Professor, Department of Civil Engineering",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "AH",
        category: "convenor"
      },
      {
        role: "Co-Convenor",
        name: "Dr. Rajan Kumar",
        designation: "Co-Convenor",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "RK",
        category: "convenor"
      },
      {
        role: "Co-Convenor",
        name: "Dr. Gautam",
        designation: "Co-Convenor",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "G",
        category: "convenor"
      },
      {
        role: "Co-Convenor",
        name: "Mr. Deepansh Yadav",
        designation: "Co-Convenor",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "DY",
        category: "convenor"
      },
      {
        role: "Co-Convenor",
        name: "Md. Farrukh",
        designation: "Co-Convenor",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "MF",
        category: "convenor"
      },
      {
        role: "Co-Convenor",
        name: "Mr. Nilanjan Manna",
        designation: "Co-Convenor",
        affiliation: "Netaji Subhas Institute of Technology (NSIT)",
        initials: "NM",
        category: "convenor"
      }
    ] as CommitteeMember[],

    advisory: [
      {
        role: "Advisory Committee",
        name: "Dr. Kailash Chandra Ray",
        designation: "Associate Professor, Department of Electrical Engineering",
        affiliation: "IIT Patna",
        initials: "KR",
        category: "advisory"
      },
      {
        role: "Advisory Committee",
        name: "Dr. Raju Halder",
        designation: "Associate Professor, Department of Computer Science & Engineering",
        affiliation: "IIT Patna",
        initials: "RH",
        category: "advisory"
      },
      {
        role: "Advisory Committee",
        name: "Dr. Akhilendra Singh",
        designation: "Associate Professor, Department of Mechanical Engineering",
        affiliation: "IIT Patna",
        initials: "AS",
        category: "advisory"
      },
      {
        role: "Advisory Committee",
        name: "Dr. Debashisha Jena",
        designation: "Professor, Department of Electrical and Electronics Engineering",
        affiliation: "NIT Surathkal",
        initials: "DJ",
        category: "advisory"
      },
      {
        role: "Advisory Committee",
        name: "Dr. Yatendra Kumar Singh",
        designation: "Associate Professor, Department of Electrical Engineering",
        affiliation: "IIT Patna",
        initials: "YS",
        category: "advisory"
      },
      {
        role: "Advisory Committee",
        name: "Mr. Gopal Krishna",
        designation: "Assistant Professor, CSE (AI & Data Science)",
        affiliation: "Government Engineering College (GEC), Munger",
        initials: "GK",
        category: "advisory"
      },
      {
        role: "Advisory Committee",
        name: "Mr. Chandan Kumar Sharma",
        designation: "Assistant Professor, Department of Civil Engineering",
        affiliation: "Government Engineering College (GEC), Bhojpur",
        initials: "CS",
        category: "advisory"
      }
    ] as CommitteeMember[],

    volunteerTeams: [
      { team: "Registration and Help Desk", department: "All Departments" },
      { team: "Hall Management and Session Assistance", department: "All Departments" },
      { team: "Guest Reception and Hospitality", department: "All Departments" },
      { team: "Publicity and Outreach", department: "All Departments" },
      { team: "Photography and Documentation", department: "All Departments" },
      { team: "Audio-Visual and IT Support", department: "All Departments" }
    ]
  },

  announcementsDefault: [
    {
      id: "ann-1",
      title: "Call for Papers opens January 2027 (Tentative)",
      category: "Milestone",
      date: "2026-11-20",
      content: "Official call for submissions will open in January 2027. Manuscripts across all 8 technical tracks are invited.",
      isTicker: true,
      isEmergency: false
    },
    {
      id: "ann-2",
      title: "Physical Mode at NSIT Bihta, Patna",
      category: "Venue",
      date: "2026-11-18",
      content: "ETIMS 2027 will be hosted in physical in-person mode at the 9.2-acre campus of NSIT in Amhara, Bihta.",
      isTicker: true,
      isEmergency: false
    },
    {
      id: "ann-3",
      title: "Abstract Word Limit: Strictly 250–300 words",
      category: "Submissions",
      date: "2026-11-15",
      content: "Authors are reminded that abstracts must adhere strictly to 250 to 300 words per brochure guidelines.",
      isTicker: true,
      isEmergency: false
    },
    {
      id: "ann-4",
      title: "Early bird registration ends 20 June 2027",
      category: "Registration",
      date: "2026-11-10",
      content: "Early bird registration slab offers concessional rates until 20 June 2027. Regular rates apply thereafter.",
      isTicker: true,
      isEmergency: false
    },
    {
      id: "ann-5",
      title: "Conference Dates: 23–24 July 2027 (Tentative)",
      category: "Schedule",
      date: "2026-11-01",
      content: "The conference dates are tentatively scheduled for 23–24 July 2027 at NSIT Bihta, Patna.",
      isTicker: true,
      isEmergency: false
    }
  ],

  faqs: [
    {
      question: "What is the conference mode for ETIMS 2027?",
      answer: "ETIMS 2027 will be conducted strictly in physical (in-person) mode at Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna, Bihar."
    },
    {
      question: "What are the four primary themes of the conference?",
      answer: "The conference covers four multidisciplinary themes: Science, Engineering, Management, and Humanities, spanned across eight technical tracks (T1 to T8)."
    },
    {
      question: "What is the word limit for paper abstracts?",
      answer: "The abstract word limit is strictly 250 to 300 words. Abstracts falling outside this word count will be flagged during screening."
    },
    {
      question: "Will all accepted papers be published in indexed journals or proceedings?",
      answer: "Per the official brochure statement: Publication arrangements with an academic publisher are currently being explored; proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made."
    },
    {
      question: "Is accommodation provided at NSIT Bihta?",
      answer: "Limited accommodation may be available on prior request, subject to availability. Travel and transit details will be shared through the conference website."
    },
    {
      question: "Can undergraduate students submit papers?",
      answer: "Yes, undergraduate students are warmly invited to submit papers under any of the 8 technical tracks and benefit from the concessional UG student registration fee."
    },
    {
      question: "Who can I contact for queries regarding submissions and registration?",
      answer: "You may contact Conference Convenor Dr. Atif Hussain (Assistant Professor, Civil Engineering, NSIT) via email at etims2027@nsiterp.in or phone at +91 83402 58426."
    }
  ]
};
