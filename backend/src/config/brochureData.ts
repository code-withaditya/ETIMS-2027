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
    scale: "8 Technical Tracks · 200–300 Expected Delegates",
    expectedDelegates: "200–300",
    tagline: "ONE PLATFORM. EVERY CONFERENCE DETAIL. SMARTER RESEARCH. INSTANT ANSWERS.",
    reviewPolicyStatement:
      "All submissions undergo preliminary screening for relevance, originality, and similarity, followed by independent peer review. Publication arrangements with an academic publisher are currently being explored; proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.",
    authorSubmissionRules: [
      "Original and unpublished full-length papers only.",
      "Abstract strictly 250–300 words, subject to final publisher template.",
      "Accepted file formats: PDF or DOCX (maximum file size: 10 MB).",
      "At least one author of each accepted paper must register and present in person at NSIT Bihta."
    ],
    contact: {
      convenor: "Dr. Atif Hussain",
      convenorDesignation: "Assistant Professor, Department of Civil Engineering, NSIT",
      email: "etims2027@nsiterp.in",
      phone: "+91 83402 58426",
      address: "Netaji Subhas Institute of Technology, Amhara, Bihta, Patna – 801106, Bihar, India"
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

  tracks: [
    {
      id: "T1",
      code: "TRACK T1",
      title: "Computer Science and Artificial Intelligence",
      department: "Department of Computer Science and Engineering",
      description: "Artificial intelligence, high-performance computing, data science, vision, NLP, software engineering, cybersecurity, and blockchain technologies.",
      topics: [
        "Artificial intelligence and machine learning",
        "Deep learning and neural architectures",
        "Data science and big data analytics",
        "Natural language processing and computer vision",
        "Internet of Things (IoT) and edge computing",
        "Cybersecurity, cryptography and privacy",
        "Cloud, distributed and high-performance computing",
        "Software engineering and agile methodologies",
        "Blockchain and decentralised systems",
        "Human-computer interaction"
      ]
    },
    {
      id: "T2",
      code: "TRACK T2",
      title: "Electronics, Communication and Smart Systems",
      department: "Department of Electrical and Electronics Engineering",
      description: "VLSI, embedded computing, wireless sensors, 5G/6G communication, signal processing, and robotics.",
      topics: [
        "VLSI design and embedded systems",
        "Wireless communications and 5G/6G technologies",
        "Signal, image and video processing",
        "Sensors, actuators and smart instrumentation",
        "Robotics, automation and control systems",
        "Optical communication and photonics",
        "RF, microwave and antenna design",
        "Wearable and biomedical electronics"
      ]
    },
    {
      id: "T3",
      code: "TRACK T3",
      title: "Electrical Engineering and Green Energy",
      department: "Department of Electrical and Electronics Engineering",
      description: "Renewable energy, smart grids, electric vehicles, power electronics, and sustainable energy storage.",
      topics: [
        "Renewable energy systems (solar, wind, biomass, hydro)",
        "Smart grid technologies and microgrids",
        "Power electronics, drives and electric machines",
        "Power system operation, control and protection",
        "Electric vehicles and charging infrastructure",
        "Energy storage, batteries and fuel cells",
        "Energy efficiency, auditing and policy",
        "High voltage engineering"
      ]
    },
    {
      id: "T4",
      code: "TRACK T4",
      title: "Mechanical Systems, Materials and Manufacturing",
      department: "Department of Mechanical Engineering",
      description: "Advanced manufacturing, Industry 4.0, composites, thermal sciences, tribology, and CAD/CAM.",
      topics: [
        "Advanced manufacturing processes and Industry 4.0",
        "Additive manufacturing and 3D printing",
        "Materials science, composites and nanomaterials",
        "Thermal engineering, heat transfer and CFD",
        "Fluid mechanics and turbomachinery",
        "Design, CAD/CAM/CAE and digital twins",
        "Robotics, mechatronics and MEMS",
        "Tribology, surface engineering and maintenance",
        "Sustainable and green manufacturing"
      ]
    },
    {
      id: "T5",
      code: "TRACK T5",
      title: "Civil, Infrastructure and Environmental Engineering",
      department: "Department of Civil Engineering",
      description: "Structural engineering, green concrete, geotechnical mechanics, water resources, GIS, and smart cities.",
      topics: [
        "Structural engineering, earthquake analysis and resilient design",
        "Concrete technology and sustainable building materials",
        "Geotechnical and geo-environmental engineering",
        "Transportation, pavement and traffic engineering",
        "Water resources, hydrology and hydraulic engineering",
        "Environmental engineering and pollution abatement",
        "Waste management and circular construction",
        "Remote sensing, GIS and smart city infrastructure",
        "Construction technology and project management"
      ]
    },
    {
      id: "T6",
      code: "TRACK T6",
      title: "Applied Sciences and Interdisciplinary Technologies",
      department: "Department of Applied Sciences",
      description: "Applied physics, green chemistry, mathematical modeling, biophysics, and nanobiotechnology.",
      topics: [
        "Applied physics, optoelectronics and device physics",
        "Materials chemistry, polymers and green chemical processes",
        "Mathematical modelling, numerical methods and optimization",
        "Statistics, probability and stochastic processes",
        "Biophysics, biochemistry and biotechnology applications",
        "Environmental sciences, climate studies and ecology",
        "Nanotechnology and advanced materials",
        "Computational sciences and simulation"
      ]
    },
    {
      id: "T7",
      code: "TRACK T7",
      title: "Management, Innovation, Entrepreneurship and Circular Economy",
      department: "Department of Management",
      description: "Digital business models, supply chain optimization, fintech, sustainable marketing, and circular economy.",
      topics: [
        "Strategic management, innovation and entrepreneurship",
        "Digital transformation and technology management",
        "Financial management, fintech and investment analytics",
        "Marketing management, consumer behaviour and digital marketing",
        "Human resource management and organisational behaviour",
        "Operations, logistics and supply chain management",
        "Sustainability, ESG and circular economy in business",
        "Business analytics and data-driven decision making",
        "Public policy and institutional governance"
      ]
    },
    {
      id: "T8",
      code: "TRACK T8",
      title: "Humanities, Language, Ethics, Society and Library Science",
      department: "Department of English and Humanities",
      description: "Digital humanities, technical communication, AI ethics, knowledge management, and library science.",
      topics: [
        "English language, literature and linguistics",
        "Professional and technical communication",
        "Ethics, society and culture in the age of emerging technology",
        "Digital humanities and cultural informatics",
        "Library and information science in the digital era",
        "Digital libraries, institutional repositories and knowledge management",
        "Scholarly communication and research metrics",
        "Information literacy and copyright issues in academic publishing"
      ]
    }
  ],

  milestones: [
    {
      id: "cfp",
      title: "Call for Papers",
      date: "January 2027",
      dateFormatted: "January 2027",
      isoDate: "2027-01-15T00:00:00+05:30",
      type: "PROVISIONAL",
      description: "Official release of call for research submissions across all 8 technical tracks.",
      sortOrder: 1
    },
    {
      id: "full-paper",
      title: "Full Paper Submission Deadline",
      date: "30 March 2027",
      dateFormatted: "30 March 2027",
      isoDate: "2027-03-30T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Last date to submit complete manuscripts (250–300 words abstract, PDF/DOCX) for review.",
      sortOrder: 2
    },
    {
      id: "acceptance",
      title: "Acceptance Notification",
      date: "31 May 2027",
      dateFormatted: "31 May 2027",
      isoDate: "2027-05-31T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Communication of screening and peer review results to corresponding authors.",
      sortOrder: 3
    },
    {
      id: "camera-ready",
      title: "Camera-Ready Submission",
      date: "20 June 2027",
      dateFormatted: "20 June 2027",
      isoDate: "2027-06-20T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Final revised paper submission incorporating reviewer recommendations.",
      sortOrder: 4
    },
    {
      id: "early-reg",
      title: "Early Registration Deadline",
      date: "20 June 2027",
      dateFormatted: "20 June 2027",
      isoDate: "2027-06-20T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Concessional early-bird fee deadline for all delegate categories.",
      sortOrder: 5
    },
    {
      id: "final-reg",
      title: "Final Registration Deadline",
      date: "10 July 2027",
      dateFormatted: "10 July 2027",
      isoDate: "2027-07-10T23:59:59+05:30",
      type: "PROVISIONAL",
      description: "Final deadline for authors and attendees to complete registration.",
      sortOrder: 6
    },
    {
      id: "conf-opening",
      title: "Conference Dates",
      date: "23–24 July 2027",
      dateFormatted: "23–24 July 2027",
      isoDate: "2027-07-23T09:00:00+05:30",
      type: "TENTATIVE",
      description: "Inaugural ceremony, keynote addresses, parallel technical sessions, and awards at NSIT Bihta.",
      isConference: true,
      sortOrder: 7
    }
  ],

  feeStructure: [
    {
      category: "Faculty / academicians",
      code: "FACULTY",
      earlyInr: 2500,
      regularInr: 3000,
      description: "Faculty and academicians from colleges, institutes, and universities.",
      sortOrder: 1
    },
    {
      category: "Industry professionals",
      code: "INDUSTRY",
      earlyInr: 3500,
      regularInr: 4000,
      description: "Delegates and researchers representing corporate and industrial organisations.",
      sortOrder: 2
    },
    {
      category: "Research scholars / PG",
      code: "SCHOLAR_PG",
      earlyInr: 1500,
      regularInr: 2000,
      description: "Registered Ph.D. scholars, M.Tech, MBA, and other post-graduate scholars.",
      sortOrder: 3
    },
    {
      category: "UG students",
      code: "UG_STUDENT",
      earlyInr: 800,
      regularInr: 1000,
      description: "Undergraduate degree and diploma students (ID card verification required).",
      sortOrder: 4
    },
    {
      category: "Non-presenting co-author / attendee",
      code: "ATTENDEE",
      earlyInr: 500,
      regularInr: 500,
      description: "Non-presenting co-authors or general attendees participating in conference sessions.",
      sortOrder: 5
    }
  ],

  announcementsDefault: [
    {
      id: "ann-1",
      title: "Call for Papers opens January 2027 (Tentative)",
      category: "Milestone",
      date: "2026-11-20",
      content: "Official call for submissions will open in January 2027. Manuscripts across all 8 technical tracks are invited.",
      isTicker: 1,
      isEmergency: 0
    },
    {
      id: "ann-2",
      title: "Physical Mode at NSIT Bihta, Patna",
      category: "Venue",
      date: "2026-11-18",
      content: "ETIMS 2027 will be hosted in physical in-person mode at the 9.2-acre campus of NSIT in Amhara, Bihta.",
      isTicker: 1,
      isEmergency: 0
    },
    {
      id: "ann-3",
      title: "Abstract Word Limit: Strictly 250–300 words",
      category: "Submissions",
      date: "2026-11-15",
      content: "Authors are reminded that abstracts must adhere strictly to 250 to 300 words per brochure guidelines.",
      isTicker: 1,
      isEmergency: 0
    },
    {
      id: "ann-4",
      title: "Early bird registration ends 20 June 2027",
      category: "Registration",
      date: "2026-11-10",
      content: "Early bird registration slab offers concessional rates until 20 June 2027. Regular rates apply thereafter.",
      isTicker: 1,
      isEmergency: 0
    },
    {
      id: "ann-5",
      title: "Conference Dates: 23–24 July 2027 (Tentative)",
      category: "Schedule",
      date: "2026-11-01",
      content: "The conference dates are tentatively scheduled for 23–24 July 2027 at NSIT Bihta, Patna.",
      isTicker: 1,
      isEmergency: 0
    }
  ]
};
