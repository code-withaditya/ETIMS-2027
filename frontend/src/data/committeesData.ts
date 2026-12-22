export interface EditableCommitteeMember {
  id: string;
  role: string;
  name: string;
  designation: string;
  institution: string;
  initials: string;
  image: string;
}

export interface CommitteesConfig {
  structure: EditableCommitteeMember[];
  coConvenors: EditableCommitteeMember[];
  advisory: EditableCommitteeMember[];
  volunteerMembers: EditableCommitteeMember[];
}

export const DEFAULT_COMMITTEES_CONFIG: CommitteesConfig = {
  structure: [
    {
      id: 'str-1',
      role: 'CHIEF PATRON',
      name: 'Mr. M. M. Singh',
      designation: 'Chairman',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'MS',
      image: '/faculty/msi.png',
    },
    {
      id: 'str-2',
      role: 'PATRON',
      name: 'Mrs. Nitu Singh',
      designation: 'Managing Director',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'NS',
      image: '/faculty/managing_director.jpg',
    },
    {
      id: 'str-3',
      role: 'CO-PATRON',
      name: 'Dr. Jyotirmayee Dalei',
      designation: 'Director',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'JD',
      image: '/faculty/director_jyotirmayee_dalei.jpg',
    },
    {
      id: 'str-4',
      role: 'CONVENOR',
      name: 'Dr. Atif Hussain',
      designation: 'Assistant Professor, Department of Civil Engineering',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'AH',
      image: '/faculty/Dr. Atif Hussain.jpeg',
    },
  ],
  coConvenors: [
    {
      id: 'coco-1',
      role: 'Faculty Member',
      name: 'Mr. Nilanjan Manna',
      designation: 'Co-Convenor',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'NM',
      image: '/faculty/nilanjan_manna.jpg',
    },
    {
      id: 'coco-2',
      role: 'Faculty Member',
      name: 'Dr. Rajan Kumar',
      designation: 'Co-Convenor',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'RK',
      image: '/faculty/rajan_kumar.jpg',
    },
    {
      id: 'coco-3',
      role: 'Faculty Member',
      name: 'Mr. Deepansh Yadav',
      designation: 'Co-Convenor',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'DY',
      image: '/faculty/deepansh_yadav.jpg',
    },
    {
      id: 'coco-4',
      role: 'Faculty Member',
      name: 'Md. Farrukh',
      designation: 'Co-Convenor',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'MF',
      image: '/faculty/md_farrukh.jpg',
    },
    {
      id: 'coco-5',
      role: 'Faculty Member',
      name: 'Dr. Gautam',
      designation: 'Co-Convenor',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'DG',
      image: '/faculty/gautam.jpg',
    },
  ],
  advisory: [
    {
      id: 'adv-1',
      role: 'ADVISORY BOARD',
      name: 'Dr. Kailash Chandra Ray',
      designation: 'Associate Professor, Electrical Engineering',
      institution: 'IIT Patna',
      initials: 'KR',
      image: '',
    },
    {
      id: 'adv-2',
      role: 'ADVISORY BOARD',
      name: 'Dr. Raju Halder',
      designation: 'Associate Professor, Computer Science and Engineering',
      institution: 'IIT Patna',
      initials: 'RH',
      image: '',
    },
    {
      id: 'adv-3',
      role: 'ADVISORY BOARD',
      name: 'Dr. Akhilendra Singh',
      designation: 'Associate Professor, Mechanical Engineering',
      institution: 'IIT Patna',
      initials: 'AS',
      image: '',
    },
    {
      id: 'adv-4',
      role: 'ADVISORY BOARD',
      name: 'Dr. Debashisha Jena',
      designation: 'Professor, Electrical and Electronics Engineering',
      institution: 'NIT Surathkal',
      initials: 'DJ',
      image: '',
    },
    {
      id: 'adv-5',
      role: 'ADVISORY BOARD',
      name: 'Dr. Yatendra Kumar Singh',
      designation: 'Associate Professor, Electrical Engineering',
      institution: 'IIT Patna',
      initials: 'YS',
      image: '',
    },
    {
      id: 'adv-6',
      role: 'ADVISORY BOARD',
      name: 'Mr. Gopal Krishna',
      designation: 'Assistant Professor, Computer Science Engineering (AI & Data Science)',
      institution: 'GEC Munger',
      initials: 'GK',
      image: '',
    },
    {
      id: 'adv-7',
      role: 'ADVISORY BOARD',
      name: 'Mr. Chandan Kumar Sharma',
      designation: 'Assistant Professor, Civil Engineering',
      institution: 'GEC Bhojpur',
      initials: 'CS',
      image: '',
    },
  ],
  volunteerMembers: [],
};

export function mergeCommitteesConfig(remote?: Partial<CommitteesConfig> | null): CommitteesConfig {
  if (!remote || typeof remote !== 'object') {
    return DEFAULT_COMMITTEES_CONFIG;
  }
  return {
    structure:
      Array.isArray(remote.structure) && remote.structure.length > 0
        ? remote.structure
        : DEFAULT_COMMITTEES_CONFIG.structure,
    coConvenors:
      Array.isArray(remote.coConvenors) && remote.coConvenors.length > 0
        ? remote.coConvenors
        : DEFAULT_COMMITTEES_CONFIG.coConvenors,
    advisory:
      Array.isArray(remote.advisory) && remote.advisory.length > 0
        ? remote.advisory
        : DEFAULT_COMMITTEES_CONFIG.advisory,
    volunteerMembers: Array.isArray(remote.volunteerMembers) ? remote.volunteerMembers : [],
  };
}
