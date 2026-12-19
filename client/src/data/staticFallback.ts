/**
 * Static Fallback Dataset & Offline/Static-Host API Handler
 *
 * Used automatically when MeritSphere is deployed as a static frontend
 * (e.g., Vercel or GitHub Pages) without a live Express/MongoDB backend.
 */

const now = Date.now();
const daysFromNowIso = (days: number) => new Date(now + days * 24 * 60 * 60 * 1000).toISOString();

const defaultProvider = {
  id: 'provider-daad',
  organizationName: 'German Academic Exchange Service (DAAD)',
  type: 'Government',
  email: 'contact@daad.de',
  website: 'https://www.daad.de',
  isVerified: true
};

export const staticCountries = [
  { id: 'c-ca', code: 'CA', name: 'Canada', continent: 'North America', description: 'World-class universities, welcoming international study pathways, and premier graduate endowments.' },
  { id: 'c-us', code: 'US', name: 'United States', continent: 'North America', description: 'Global benchmark for academic research, fellowship endowments, and cutting-edge labs.' },
  { id: 'c-uk', code: 'UK', name: 'United Kingdom', continent: 'Europe', description: 'Centuries of prestigious scholarship tradition with Chevening, Commonwealth, and Clarendon awards.' },
  { id: 'c-de', code: 'DE', name: 'Germany', continent: 'Europe', description: 'Tuition-free higher education at top technological institutes with generous DAAD stipends.' },
  { id: 'c-jp', code: 'JP', name: 'Japan', continent: 'Asia', description: 'Advanced scientific innovation hubs backed by full Japanese Government MEXT funding.' },
  { id: 'c-kr', code: 'KR', name: 'South Korea', continent: 'Asia', description: 'Dynamic technological research leadership supported by the Global Korea Scholarship (GKS).' },
  { id: 'c-au', code: 'AU', name: 'Australia', continent: 'Oceania', description: 'Internationally recognized research universities supported by Australia Awards and regional fellowships.' },
  { id: 'c-ch', code: 'CH', name: 'Switzerland', continent: 'Europe', description: 'Global pinnacle of science and engineering with Swiss Government Excellence awards at ETH and EPFL.' },
  { id: 'c-fr', code: 'FR', name: 'France', continent: 'Europe', description: 'Distinguished academies of engineering and policy under the French Government Eiffel Excellence scheme.' },
  { id: 'c-se', code: 'SE', name: 'Sweden', continent: 'Europe', description: 'World leaders in sustainability and research funded by the Swedish Institute Global Professionals programme.' },
  { id: 'c-sg', code: 'SG', name: 'Singapore', continent: 'Asia', description: 'Premier Asian research ecosystem offering fully funded PhD research through SINGA at A*STAR and NUS.' },
  { id: 'c-sa', code: 'SA', name: 'Saudi Arabia', continent: 'Middle East', description: 'Endowed postgraduate STEM research at KAUST with comprehensive global stipends.' },
  { id: 'c-cn', code: 'CN', name: 'China', continent: 'Asia', description: 'Global public affairs and multidisciplinary leadership hubs at Tsinghua Schwarzman Scholars.' },
  { id: 'c-tr', code: 'TR', name: 'Turkey', continent: 'Europe/Asia', description: 'Full government scholarship umbrella covering tuition, accommodation, and stipends through Turkiye Burslari.' }
];

const countryByCode = Object.fromEntries(staticCountries.map(c => [c.code, c]));

export const staticUniversities = [
  { id: 'u-utoronto', countryId: 'c-ca', country: countryByCode['CA'], name: 'University of Toronto', city: 'Toronto', worldRanking: 21, website: 'https://www.utoronto.ca' },
  { id: 'u-mcgill', countryId: 'c-ca', country: countryByCode['CA'], name: 'McGill University', city: 'Montreal', worldRanking: 30, website: 'https://www.mcgill.ca' },
  { id: 'u-ubc', countryId: 'c-ca', country: countryByCode['CA'], name: 'University of British Columbia (UBC)', city: 'Vancouver', worldRanking: 34, website: 'https://www.ubc.ca' },
  { id: 'u-stanford', countryId: 'c-us', country: countryByCode['US'], name: 'Stanford University', city: 'Stanford, CA', worldRanking: 3, website: 'https://www.stanford.edu' },
  { id: 'u-harvard', countryId: 'c-us', country: countryByCode['US'], name: 'Harvard University', city: 'Cambridge, MA', worldRanking: 4, website: 'https://www.harvard.edu' },
  { id: 'u-mit', countryId: 'c-us', country: countryByCode['US'], name: 'Massachusetts Institute of Technology (MIT)', city: 'Cambridge, MA', worldRanking: 1, website: 'https://www.mit.edu' },
  { id: 'u-oxford', countryId: 'c-uk', country: countryByCode['UK'], name: 'University of Oxford', city: 'Oxford', worldRanking: 1, website: 'https://www.ox.ac.uk' },
  { id: 'u-cambridge', countryId: 'c-uk', country: countryByCode['UK'], name: 'University of Cambridge', city: 'Cambridge', worldRanking: 2, website: 'https://www.cam.ac.uk' },
  { id: 'u-imperial', countryId: 'c-uk', country: countryByCode['UK'], name: 'Imperial College London', city: 'London', worldRanking: 6, website: 'https://www.imperial.ac.uk' },
  { id: 'u-tum', countryId: 'c-de', country: countryByCode['DE'], name: 'Technical University of Munich (TUM)', city: 'Munich', worldRanking: 28, website: 'https://www.tum.de' },
  { id: 'u-heidelberg', countryId: 'c-de', country: countryByCode['DE'], name: 'Heidelberg University', city: 'Heidelberg', worldRanking: 47, website: 'https://www.uni-heidelberg.de' },
  { id: 'u-tokyo', countryId: 'c-jp', country: countryByCode['JP'], name: 'University of Tokyo', city: 'Tokyo', worldRanking: 23, website: 'https://www.u-tokyo.ac.jp' },
  { id: 'u-snu', countryId: 'c-kr', country: countryByCode['KR'], name: 'Seoul National University', city: 'Seoul', worldRanking: 41, website: 'https://en.snu.ac.kr' },
  { id: 'u-melbourne', countryId: 'c-au', country: countryByCode['AU'], name: 'University of Melbourne', city: 'Melbourne', worldRanking: 14, website: 'https://www.unimelb.edu.au' },
  { id: 'u-anu', countryId: 'c-au', country: countryByCode['AU'], name: 'Australian National University (ANU)', city: 'Canberra', worldRanking: 30, website: 'https://www.anu.edu.au' },
  { id: 'u-eth', countryId: 'c-ch', country: countryByCode['CH'], name: 'ETH Zurich (Swiss Federal Institute of Technology)', city: 'Zurich', worldRanking: 7, website: 'https://ethz.ch' },
  { id: 'u-epfl', countryId: 'c-ch', country: countryByCode['CH'], name: 'EPFL (École polytechnique fédérale de Lausanne)', city: 'Lausanne', worldRanking: 36, website: 'https://www.epfl.ch' },
  { id: 'u-sorbonne', countryId: 'c-fr', country: countryByCode['FR'], name: 'Sorbonne University / École Polytechnique', city: 'Paris', worldRanking: 59, website: 'https://www.sorbonne-universite.fr' },
  { id: 'u-kth', countryId: 'c-se', country: countryByCode['SE'], name: 'KTH Royal Institute of Technology', city: 'Stockholm', worldRanking: 73, website: 'https://www.kth.se' },
  { id: 'u-nus', countryId: 'c-sg', country: countryByCode['SG'], name: 'National University of Singapore (NUS)', city: 'Singapore', worldRanking: 8, website: 'https://nus.edu.sg' },
  { id: 'u-kaust', countryId: 'c-sa', country: countryByCode['SA'], name: 'King Abdullah University of Science and Technology (KAUST)', city: 'Thuwal', worldRanking: 180, website: 'https://www.kaust.edu.sa' },
  { id: 'u-tsinghua', countryId: 'c-cn', country: countryByCode['CN'], name: 'Tsinghua University', city: 'Beijing', worldRanking: 12, website: 'https://www.tsinghua.edu.cn' }
];

const uniByName = Object.fromEntries(staticUniversities.map(u => [u.name, u]));

export const staticScholarships: any[] = [
  {
    id: 'sch-pearson',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Toronto'].id,
    university: uniByName['University of Toronto'],
    title: 'Lester B. Pearson International Scholarship',
    description: "Canada's most prestigious undergraduate award recognizes international secondary students who demonstrate exceptional academic achievement and creativity. Covers full tuition, books, incidental fees, and 4-year full residence.",
    amount: 'CAD $65,000/yr (Full 4-Year Ride)',
    fundingType: 'Full',
    degreeLevel: 'Bachelors',
    fieldOfStudy: 'All Fields',
    minGpa: 3.70,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All Countries (International Applicants)',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(45),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://future.utoronto.ca/pearson'
  },
  {
    id: 'sch-gks',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Seoul National University'].id,
    university: uniByName['Seoul National University'],
    title: 'Global Korea Scholarship (GKS - Korean Government Award)',
    description: 'Supported by the Korean Ministry of Education, the Global Korea Scholarship covers complete undergraduate and graduate studies including airfare, 1-year language immersion, 100% tuition, and generous monthly stipends.',
    amount: 'KRW 20,000,000/yr + Full Tuition & Flight',
    fundingType: 'Full',
    degreeLevel: 'Bachelors, Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 3.20,
    minIelts: 6.5,
    minToefl: 80,
    eligibleCountries: 'Designated 150+ Partner Countries',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,HEALTH_CERTIFICATE',
    applicationDeadline: daysFromNowIso(6),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.studyinkorea.go.kr'
  },
  {
    id: 'sch-mext',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Tokyo'].id,
    university: uniByName['University of Tokyo'],
    title: 'MEXT Japanese Government Research & Undergraduate Scholarship',
    description: 'The Japanese Government Ministry of Education (MEXT) scholarship provides full tuition waiver, return international air tickets, and a monthly stipend of JPY 144,000 for top international students.',
    amount: 'JPY 1,800,000/yr + Full Tuition & Airfare',
    fundingType: 'Full',
    degreeLevel: 'Bachelors, Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 3.30,
    minIelts: 6.5,
    minToefl: 85,
    eligibleCountries: 'All Countries with Japanese Diplomatic Ties',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(75),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.mext.go.jp'
  },
  {
    id: 'sch-chevening',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Oxford'].id,
    university: uniByName['University of Oxford'],
    title: 'Chevening Scholarships UK (Foreign & Commonwealth Office)',
    description: "The UK Government's global leadership awards program enables outstanding emerging leaders to pursue a one-year Master's degree in any field. Fully funded including tuition, monthly living allowance, return economy flights, and essential grants.",
    amount: 'GBP 38,000 (Full Award Package)',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Public Policy, Technology, Economics, All Fields',
    minGpa: 3.20,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: '160+ Chevening-Eligible Countries',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(4),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.chevening.org'
  },
  {
    id: 'sch-daad',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Technical University of Munich (TUM)'].id,
    university: uniByName['Technical University of Munich (TUM)'],
    title: "DAAD Helmut-Schmidt Programme (Master's in Public Policy & Good Governance)",
    description: 'Designed for future leaders in politics, law, economics, and administration. Features full monthly allowance of EUR 934, comprehensive health insurance, travel subsidies, and complete tuition-free university education in Germany.',
    amount: 'EUR 14,000/yr + Full Living Allowance & Insurance',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Public Policy, Governance, Law, Economics',
    minGpa: 3.00,
    minIelts: 6.5,
    minToefl: 85,
    eligibleCountries: 'Developing & Emerging Economies',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(60),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.daad.de'
  },
  {
    id: 'sch-fulbright',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Harvard University'].id,
    university: uniByName['Harvard University'],
    title: 'Fulbright Foreign Student Program (United States)',
    description: 'The flagship international educational exchange program sponsored by the U.S. government. Operates in over 160 countries, granting full graduate tuition, living stipends, international travel, and comprehensive health insurance.',
    amount: 'USD $55,000/yr (Full Graduate Support)',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 3.50,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: '160+ Fulbright Participating Countries',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,LANGUAGE_TEST',
    applicationDeadline: daysFromNowIso(90),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://foreign.fulbrightonline.org'
  },
  {
    id: 'sch-gates-cambridge',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Cambridge'].id,
    university: uniByName['University of Cambridge'],
    title: 'Gates Cambridge Scholarship',
    description: "Established through a $210 million endowment from the Bill & Melinda Gates Foundation. Awarded to exceptional candidates outside the UK to pursue a full-time Master's or PhD degree at the University of Cambridge.",
    amount: 'GBP 45,000/yr (Tuition + £21,000 Living Stipend)',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 3.80,
    minIelts: 7.5,
    minToefl: 110,
    eligibleCountries: 'All Countries Outside the UK',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,RESEARCH_PROPOSAL',
    applicationDeadline: daysFromNowIso(120),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.gatescambridge.org'
  },
  {
    id: 'sch-rhodes',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Oxford'].id,
    university: uniByName['University of Oxford'],
    title: 'Rhodes Scholarship (University of Oxford)',
    description: 'The oldest and most prestigious international scholarship programme in the world. Covers all Oxford university and college fees, £19,092 per annum living stipend, health insurance, and round-trip economy flights.',
    amount: 'GBP 50,000/yr (Full Fees + Living Allowance)',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 3.75,
    minIelts: 7.5,
    minToefl: 110,
    eligibleCountries: 'Over 64 Worldwide Rhodes Jurisdictions',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,ESSAYS',
    applicationDeadline: daysFromNowIso(110),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.rhodeshouse.ox.ac.uk'
  },
  {
    id: 'sch-knight-hennessy',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Stanford University'].id,
    university: uniByName['Stanford University'],
    title: 'Knight-Hennessy Scholars Program',
    description: 'Multidisciplinary graduate scholarship at Stanford University for visionary, independent leaders. Covers full Stanford tuition, generous living and academic stipends, room and board, and leadership training.',
    amount: 'USD $70,000/yr (Full Tuition + Stipends)',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'All Graduate Degrees (Engineering, Law, Medicine, Humanities)',
    minGpa: 3.70,
    minIelts: 7.5,
    minToefl: 105,
    eligibleCountries: 'All Nationalities Worldwide',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,VIDEO_STATEMENT',
    applicationDeadline: daysFromNowIso(130),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://knight-hennessy.stanford.edu'
  },
  {
    id: 'sch-erasmus',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['KTH Royal Institute of Technology'].id,
    university: uniByName['KTH Royal Institute of Technology'],
    title: 'Erasmus Mundus Joint Masters in Computer Science & AI (EMJM)',
    description: 'Funded by the European Union, this prestigious joint program allows scholars to study across 3 European countries. Covers complete tuition, €1,400 monthly living allowance for 24 months, and travel support.',
    amount: 'EUR 38,000 (Full 2-Year Program)',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Computer Science, Artificial Intelligence, Data Science',
    minGpa: 3.25,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: 'Worldwide (EU & Non-EU Partner Countries)',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(50),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://erasmus-plus.ec.europa.eu'
  },
  {
    id: 'sch-vanier',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['McGill University'].id,
    university: uniByName['McGill University'],
    title: 'Vanier Canada Graduate Scholarships (Doctoral Excellence)',
    description: "The Government of Canada's premier doctoral award. Targets world-class researchers with $50,000 per year for 3 years across health, natural sciences, engineering, social sciences, and humanities.",
    amount: 'CAD $150,000 ($50,000/yr for 3 Years)',
    fundingType: 'Full',
    degreeLevel: 'PhD',
    fieldOfStudy: 'Engineering, Natural Sciences, Health, Social Sciences',
    minGpa: 3.70,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'Canadian Citizens, Permanent Residents & International Students',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,RESEARCH_PROPOSAL',
    applicationDeadline: daysFromNowIso(140),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://vanier.gc.ca'
  },
  {
    id: 'sch-australia-awards',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Melbourne'].id,
    university: uniByName['University of Melbourne'],
    title: 'Australia Awards Scholarships',
    description: 'Long-term development awards administered by the Australian Department of Foreign Affairs and Trade. Covers full tuition, return airfare, establishment allowance, contribution to living expenses, and overseas student health cover.',
    amount: 'AUD $45,000/yr + Full Tuition & Travel',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Public Administration, Environmental Science, Health, STEM',
    minGpa: 3.00,
    minIelts: 6.5,
    minToefl: 84,
    eligibleCountries: 'Indo-Pacific & Eligible Developing Nations',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(80),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.dfat.gov.au/people-to-people/australia-awards'
  },
  {
    id: 'sch-singa',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['National University of Singapore (NUS)'].id,
    university: uniByName['National University of Singapore (NUS)'],
    title: 'SINGA - Singapore International Graduate Award',
    description: 'A collaboration between A*STAR, NUS, NTU, and SUTD. Offers international students full PhD tuition support, monthly living stipends of S$2,700 - S$3,200, airfare grants, and settling-in allowances.',
    amount: 'SGD $40,000/yr + Full PhD Tuition',
    fundingType: 'Full',
    degreeLevel: 'PhD',
    fieldOfStudy: 'Biomedical Sciences, Physical Sciences, Engineering, Computing',
    minGpa: 3.50,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: 'All International Graduates Worldwide',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,RESEARCH_PROPOSAL',
    applicationDeadline: daysFromNowIso(95),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.a-star.edu.sg/singa-award'
  },
  {
    id: 'sch-swiss-gov',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['ETH Zurich (Swiss Federal Institute of Technology)'].id,
    university: uniByName['ETH Zurich (Swiss Federal Institute of Technology)'],
    title: 'Swiss Government Excellence Research Scholarships (ETH Zurich)',
    description: 'Awarded by the Swiss Confederation through the Federal Commission for Scholarships (FCS). Provides CHF 1,920 monthly allowance, tuition fee waiver, mandatory Swiss health insurance, and flight subsidies for postgraduate researchers.',
    amount: 'CHF 25,000/yr + Tuition Exemption & Insurance',
    fundingType: 'Full',
    degreeLevel: 'PhD',
    fieldOfStudy: 'Natural Sciences, Engineering, Mathematics, Computer Science',
    minGpa: 3.50,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'Over 180 Countries with Bilateral Agreements',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,RESEARCH_PROPOSAL',
    applicationDeadline: daysFromNowIso(105),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.sbfi.admin.ch'
  },
  {
    id: 'sch-eiffel',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Sorbonne University / École Polytechnique'].id,
    university: uniByName['Sorbonne University / École Polytechnique'],
    title: 'Eiffel Excellence Scholarship Programme (Campus France)',
    description: 'Established by the French Ministry for Europe and Foreign Affairs to enable French higher education institutions to attract top foreign students. Provides monthly allowance of €1,181 for Masters, international airfare, and social security.',
    amount: 'EUR 18,000/yr + Travel & Insurance',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'Science & Technology, Law, Management & Economics',
    minGpa: 3.40,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: 'Developing Countries for Masters, All Emerging for PhD',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(5),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence'
  },
  {
    id: 'sch-si',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['KTH Royal Institute of Technology'].id,
    university: uniByName['KTH Royal Institute of Technology'],
    title: 'Swedish Institute (SI) Scholarship for Global Professionals',
    description: 'Funded by the Swedish Ministry for Foreign Affairs. Covers 100% of university tuition fees, SEK 12,000 monthly living allowance, a travel grant of SEK 15,000, and comprehensive insurance.',
    amount: 'SEK 160,000/yr + 100% Tuition Paid Directly',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Sustainable Development, Engineering, Digital Innovation',
    minGpa: 3.20,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: '41 Eligible Partner Countries',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,WORK_EXPERIENCE_PROOF',
    applicationDeadline: daysFromNowIso(85),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/'
  },
  {
    id: 'sch-kaust',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['King Abdullah University of Science and Technology (KAUST)'].id,
    university: uniByName['King Abdullah University of Science and Technology (KAUST)'],
    title: 'KAUST Graduate Discovery & Research Fellowship',
    description: 'All admitted graduate students at KAUST receive the prestigious Fellowship: 100% full tuition support, monthly living stipend of $20,000 to $30,000 annually, free private on-campus housing, medical and dental coverage, and relocation allowances.',
    amount: 'USD $50,000/yr (Full Tuition + $25,000 Stipend + Housing)',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'Computer Science, AI, Mechanical Engineering, Bioscience, Energy',
    minGpa: 3.50,
    minIelts: 6.5,
    minToefl: 79,
    eligibleCountries: 'All Nationalities Worldwide',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(70),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://admissions.kaust.edu.sa'
  },
  {
    id: 'sch-schwarzman',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Tsinghua University'].id,
    university: uniByName['Tsinghua University'],
    title: 'Schwarzman Scholars at Tsinghua University',
    description: "Designed to prepare future global leaders for the geopolitical landscape of the 21st century. Fully funded one-year Master's in Global Affairs covering tuition, fees, room and board, travel to/from Beijing, in-country study tours, and a $4,000 personal stipend.",
    amount: 'USD $65,000 (Complete 1-Year Fellowship)',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Public Policy, International Relations, Business & Economics',
    minGpa: 3.50,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All Nationalities Worldwide',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,VIDEO_STATEMENT',
    applicationDeadline: daysFromNowIso(115),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.schwarzmanscholars.org'
  },
  {
    id: 'sch-turkiye',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Technical University of Munich (TUM)'].id,
    university: uniByName['Technical University of Munich (TUM)'],
    title: 'Turkiye Burslari Higher Education Government Scholarships',
    description: 'The official government scholarship of Turkey. Covers full university tuition, free dormitory accommodation, monthly cash stipend, return flight ticket, general health insurance, and a full 1-year Turkish language immersion program.',
    amount: 'USD $12,000/yr (Full Tuition, Dormitory & Stipend)',
    fundingType: 'Full',
    degreeLevel: 'Bachelors, Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 2.80,
    minIelts: 6.0,
    minToefl: 75,
    eligibleCountries: 'Citizens of All Countries (Except Turkey)',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
    applicationDeadline: daysFromNowIso(65),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.turkiyeburslari.gov.tr'
  },
  {
    id: 'sch-rotary',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Oxford'].id,
    university: uniByName['University of Oxford'],
    title: "Rotary Peace Fellowships (Global Master's in Peace & Conflict)",
    description: 'Each year, Rotary awards up to 130 fully funded fellowships for dedicated leaders to study at premier peace centers worldwide. Covers tuition, room and board, round-trip transportation, and all internship and field-study expenses.',
    amount: 'USD $40,000/yr (Full Academic & Field Support)',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'International Relations, Conflict Resolution, Human Rights',
    minGpa: 3.00,
    minIelts: 6.5,
    minToefl: 85,
    eligibleCountries: 'All Nationalities Worldwide',
    requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,ESSAYS',
    applicationDeadline: daysFromNowIso(90),
    isVerified: true,
    isUniversitySpecific: false,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.rotary.org/en/our-programs/peace-fellowships'
  },
  // University-specific offers
  {
    id: 'sch-clarendon',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Oxford'].id,
    university: uniByName['University of Oxford'],
    title: 'Clarendon Fund Graduate Scholarship',
    description: "Oxford's flagship university endowment granting over 200 fully-funded graduate awards annually across all degree subjects. Covers all course tuition fees and generous living allowance with no separate application needed.",
    amount: 'Full Tuition + GBP 18,622/yr Living Stipend',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'All Fields',
    minGpa: 3.70,
    minIelts: 7.5,
    minToefl: 110,
    eligibleCountries: 'All International Applicants',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(45),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.ox.ac.uk/clarendon'
  },
  {
    id: 'sch-imperial',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Imperial College London'].id,
    university: uniByName['Imperial College London'],
    title: "Imperial College President's PhD Scholarships",
    description: "Imperial College London's most prestigious doctoral award providing 50 outstanding research scholars per year with full tuition waivers, a living stipend of GBP 25,150 per annum, and an annual consumables fund.",
    amount: 'Full Tuition + GBP 25,150/yr Stipend + Consumables Grant',
    fundingType: 'Full',
    degreeLevel: 'PhD',
    fieldOfStudy: 'Science, Engineering, Medicine, Business',
    minGpa: 3.85,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All International & Domestic Candidates',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(60),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.imperial.ac.uk/study/fees-and-funding/postgraduate-doctoral/grants-and-fellowships/presidents-phd/'
  },
  {
    id: 'sch-harvard-pres',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Harvard University'].id,
    university: uniByName['Harvard University'],
    title: 'Harvard University Presidential Fellowship',
    description: "Harvard's flagship institutional research award granting full tuition relief and stipend packages for exceptional doctoral candidates entering the Graduate School of Arts and Sciences.",
    amount: 'Full Tuition + USD 45,000/yr Living Stipend + Health Coverage',
    fundingType: 'Full',
    degreeLevel: 'PhD, Masters',
    fieldOfStudy: 'All Fields',
    minGpa: 3.80,
    minIelts: 7.5,
    minToefl: 105,
    eligibleCountries: 'All Nationalities',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(50),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://gsas.harvard.edu/financial-support'
  },
  {
    id: 'sch-mit-pres',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Massachusetts Institute of Technology (MIT)'].id,
    university: uniByName['Massachusetts Institute of Technology (MIT)'],
    title: 'MIT Presidential Graduate Fellowship',
    description: "Endowed by MIT's Office of the President, this fellowship is awarded to the most outstanding incoming graduate students across engineering, science, and computing disciplines.",
    amount: '100% Tuition + USD 44,000/yr Stipend + Health Insurance',
    fundingType: 'Full',
    degreeLevel: 'PhD, Masters',
    fieldOfStudy: 'Engineering, Computing, Natural Sciences',
    minGpa: 3.85,
    minIelts: 7.5,
    minToefl: 100,
    eligibleCountries: 'All International & Domestic Applicants',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(65),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://odge.mit.edu/finances/fellowships/presidential/'
  },
  {
    id: 'sch-mccall-macbain',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['McGill University'].id,
    university: uniByName['McGill University'],
    title: 'McCall MacBain Scholarships at McGill',
    description: "Canada's premier comprehensive leadership-driven scholarship for Master's and professional degrees across 150+ programs at McGill University in Montreal.",
    amount: 'Full Tuition & Fees + CAD $2,000/mo Living Stipend',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'All Fields',
    minGpa: 3.50,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All International & Canadian Applicants',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(50),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://mccallmacbainscholars.org'
  },
  {
    id: 'sch-ubc-imes',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of British Columbia (UBC)'].id,
    university: uniByName['University of British Columbia (UBC)'],
    title: 'UBC International Major Entrance Scholarship (IMES)',
    description: "UBC's flagship entrance award recognizing high-achieving international scholars entering undergraduate programs in Vancouver and Okanagan campuses.",
    amount: 'Up to CAD $25,000/yr (Renewable for 4 Years)',
    fundingType: 'Partial',
    degreeLevel: 'Bachelors',
    fieldOfStudy: 'All Fields',
    minGpa: 3.60,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: 'International Students (Study Permit Holders)',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(45),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://you.ubc.ca/financial-planning/scholarships-awards-international-students/'
  },
  {
    id: 'sch-eth-esop',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['ETH Zurich (Swiss Federal Institute of Technology)'].id,
    university: uniByName['ETH Zurich (Swiss Federal Institute of Technology)'],
    title: 'ETH Zurich Excellence Scholarship & Opportunity Programme (ESOP)',
    description: "ETH Zurich directly funds outstanding Master's students with complete study and living cost stipends alongside direct faculty mentorship and lab placement.",
    amount: 'CHF 12,000/semester + Full Tuition Waiver (CHF 24,000/yr)',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Engineering, Natural Sciences, Mathematics, Architecture',
    minGpa: 3.80,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All International & Swiss Students',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(35),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://ethz.ch/students/en/studies/financial/scholarships/excellence-scholarships.html'
  },
  {
    id: 'sch-epfl-excellence',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['EPFL (École polytechnique fédérale de Lausanne)'].id,
    university: uniByName['EPFL (École polytechnique fédérale de Lausanne)'],
    title: "EPFL Excellence Fellowships for Master's Studies",
    description: "Awarded directly by EPFL to candidates possessing remarkable academic records entering specialized engineering, computer science, and life sciences Master's programs.",
    amount: 'CHF 10,000/semester (CHF 32,000 to CHF 40,000 Total Award)',
    fundingType: 'Full',
    degreeLevel: 'Masters',
    fieldOfStudy: 'Computer Science, Engineering, Basic Sciences',
    minGpa: 3.70,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All International Applicants',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(40),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.epfl.ch/education/master/excellence-fellowships/'
  },
  {
    id: 'sch-melbourne-grad',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Melbourne'].id,
    university: uniByName['University of Melbourne'],
    title: 'Melbourne Graduate Research Scholarship',
    description: "University of Melbourne's premier institutional research grant awarding full fee offsets and bi-weekly living allowances for Masters by Research and PhD scholars.",
    amount: '100% Tuition Fee Remission + AUD $37,000/yr Living Allowance',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'All Research Disciplines',
    minGpa: 3.60,
    minIelts: 7.0,
    minToefl: 94,
    eligibleCountries: 'Domestic & International Students',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(55),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://scholarships.unimelb.edu.au/awards/graduate-research-scholarships'
  },
  {
    id: 'sch-anu-chancellor',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Australian National University (ANU)'].id,
    university: uniByName['Australian National University (ANU)'],
    title: "ANU Chancellor's International Scholarship",
    description: 'Direct institutional scholarship from ANU honoring high-achieving international applicants across undergraduate and postgraduate coursework programs in Canberra.',
    amount: '25% to 50% Tuition Fee Reduction for Entire Program Duration',
    fundingType: 'Partial',
    degreeLevel: 'Bachelors, Masters',
    fieldOfStudy: 'All Disciplines',
    minGpa: 3.50,
    minIelts: 6.5,
    minToefl: 80,
    eligibleCountries: 'All International Applicants',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(60),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.anu.edu.au/study/scholarships/find-a-scholarship/anu-chancellors-international-scholarship'
  },
  {
    id: 'sch-tum-merit',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Technical University of Munich (TUM)'].id,
    university: uniByName['Technical University of Munich (TUM)'],
    title: 'TUM International Student Merit Scholarship',
    description: "Direct financial support from Technical University of Munich's foundation for enrolled international students demonstrating academic distinction and financial need.",
    amount: 'EUR 1,500/semester Institutional Grant',
    fundingType: 'Partial',
    degreeLevel: 'Bachelors, Masters',
    fieldOfStudy: 'Engineering, Informatics, Natural Sciences, Life Sciences',
    minGpa: 3.40,
    minIelts: 6.5,
    minToefl: 88,
    eligibleCountries: 'All Non-EU/EEA International Students',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(70),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.tum.de/en/studies/fees-and-financial-aid/scholarships/tum-scholarships'
  },
  {
    id: 'sch-heidelberg-amirana',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['Heidelberg University'].id,
    university: uniByName['Heidelberg University'],
    title: 'Heidelberg University Amirana Scholarship',
    description: 'Institutional scholarship directly funded by Heidelberg University supporting promising international students in medicine, dentistry, and natural sciences.',
    amount: 'Full Study Fees + EUR 800/mo Living Support',
    fundingType: 'Full',
    degreeLevel: 'Masters, PhD',
    fieldOfStudy: 'Medicine, Biology, Physics, Chemistry',
    minGpa: 3.50,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: 'International Candidates from Developing Nations',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(80),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.uni-heidelberg.de/en/study/financial-support/scholarships'
  },
  {
    id: 'sch-nus-pres',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['National University of Singapore (NUS)'].id,
    university: uniByName['National University of Singapore (NUS)'],
    title: "NUS President's Graduate Fellowship",
    description: 'The most prestigious research fellowship at NUS, awarded to doctoral candidates showing exceptional academic ability and research potential.',
    amount: 'Full Tuition + SGD 4,000/mo Stipend + Airfare + Settling Allowance',
    fundingType: 'Full',
    degreeLevel: 'PhD',
    fieldOfStudy: 'All Research Disciplines',
    minGpa: 3.80,
    minIelts: 7.0,
    minToefl: 100,
    eligibleCountries: 'All Nationalities',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(50),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://nusgs.nus.edu.sg/scholarships/presidents-graduate-fellowship/'
  },
  {
    id: 'sch-todai',
    providerId: defaultProvider.id,
    provider: defaultProvider,
    universityId: uniByName['University of Tokyo'].id,
    university: uniByName['University of Tokyo'],
    title: 'UTokyo Special Scholarship for International Students (Todai Fellowship)',
    description: 'Awarded by the University of Tokyo to outstanding international students admitted to doctoral courses in science, engineering, and information studies.',
    amount: 'JPY 200,000/mo Research Grant for Up to 3 Years',
    fundingType: 'Full',
    degreeLevel: 'PhD',
    fieldOfStudy: 'Science, Engineering, Interdisciplinary Information',
    minGpa: 3.60,
    minIelts: 6.5,
    minToefl: 90,
    eligibleCountries: 'International Students',
    requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
    applicationDeadline: daysFromNowIso(65),
    isVerified: true,
    isUniversitySpecific: true,
    approvalStatus: 'APPROVED',
    officialLink: 'https://www.u-tokyo.ac.jp/en/prospective-students/fellowship.html'
  }
];

export const staticStories = [
  {
    id: 'story-1',
    title: 'From Undergraduate Profiling to Full DAAD Award in Germany',
    story: 'MeritSphere automated my eligibility checking and prevented me from applying to programs where my IELTS was below cutoff. The Document Vault let me reuse my verified SOP and transcripts seamlessly.',
    winnerYear: 2024,
    destinationCountry: 'Germany',
    student: { name: 'Usmaan Abdul Jaleel Shisha' },
    scholarship: { title: 'DAAD Helmut-Schmidt Programme' }
  },
  {
    id: 'story-2',
    title: 'Secured Chevening Scholarship with Verified Readiness Tracker',
    story: "Tracking my readiness score from 40% to 100% gave me the clarity I needed to finalize my references and essays before the critical UK deadline. I am now pursuing my Master's at Oxford.",
    winnerYear: 2023,
    destinationCountry: 'United Kingdom',
    student: { name: 'Usmaan Abdul Jaleel Shisha' },
    scholarship: { title: 'Chevening Scholarships UK' }
  }
];

export const staticReviews = [
  {
    id: 'rev-1',
    reviewerName: 'Usmaan Abdul Jaleel Shisha',
    reviewerRole: 'STUDENT',
    rating: 5,
    comment: 'The Scholarship Match Simulator and Document Vault saved me weeks of manual spreadsheet tracking.',
    createdAt: daysFromNowIso(-10)
  },
  {
    id: 'rev-2',
    reviewerName: 'DAAD International Office',
    reviewerRole: 'PROVIDER',
    rating: 5,
    comment: 'Applicant dossiers arrive pre-verified with structured academic metrics and complete documentation.',
    createdAt: daysFromNowIso(-5)
  }
];

export const staticDocumentTypes = [
  { id: 'dt-1', name: 'Official Academic Transcript', code: 'TRANSCRIPT', description: 'Certified grade sheet from your degree-granting university.', isMandatory: true },
  { id: 'dt-2', name: 'Curriculum Vitae / Resume', code: 'CV', description: 'Up-to-date professional and academic CV.', isMandatory: true },
  { id: 'dt-3', name: 'Statement of Purpose / Essay', code: 'SOP', description: 'Academic motivation and future goals statement.', isMandatory: true },
  { id: 'dt-4', name: 'Letter of Recommendation', code: 'LOR', description: 'Confidential academic reference from professor or supervisor.', isMandatory: true },
  { id: 'dt-5', name: 'Language Proficiency Certificate', code: 'LANGUAGE_TEST', description: 'Official IELTS or TOEFL score report certificate.', isMandatory: false },
  { id: 'dt-6', name: 'Valid International Passport', code: 'PASSPORT', description: 'Government-issued biometric passport identification page.', isMandatory: false }
];

function computeStaticEligibility(sch: any) {
  // Default demo student baseline (3.85 GPA, 7.5 IELTS)
  const gpa = 3.85;
  const ielts = 7.5;
  const gpaMet = gpa >= sch.minGpa;
  const ieltsMet = ielts >= sch.minIelts;
  const status = gpaMet && ieltsMet ? 'ELIGIBLE' : gpaMet || ieltsMet ? 'PARTIALLY_ELIGIBLE' : 'NOT_ELIGIBLE';
  return {
    status,
    matchScore: status === 'ELIGIBLE' ? 92 : status === 'PARTIALLY_ELIGIBLE' ? 74 : 45,
    reasons: [
      gpaMet ? `GPA ${gpa.toFixed(2)} meets minimum ${sch.minGpa.toFixed(2)}` : `GPA ${gpa.toFixed(2)} is below ${sch.minGpa.toFixed(2)}`,
      ieltsMet ? `IELTS ${ielts.toFixed(1)} meets minimum ${sch.minIelts.toFixed(1)}` : `IELTS ${ielts.toFixed(1)} is below ${sch.minIelts.toFixed(1)}`
    ]
  };
}

export function handleStaticFallback(endpoint: string, options: RequestInit = {}): any | null {
  const [rawPath, queryStr = ''] = endpoint.split('?');
  const params = new URLSearchParams(queryStr);
  const method = (options.method || 'GET').toUpperCase();

  // /scholarships/university-offers
  if (rawPath === '/scholarships/university-offers' && method === 'GET') {
    const country = params.get('country');
    let offers = staticScholarships.filter(s => s.isUniversitySpecific);
    if (country && country !== 'all') {
      const q = country.toLowerCase();
      offers = offers.filter(s =>
        s.university?.country?.name?.toLowerCase() === q ||
        s.university?.country?.code?.toLowerCase() === q
      );
    }
    return { total: offers.length, offers };
  }

  // /scholarships/compare
  if (rawPath === '/scholarships/compare' && method === 'POST') {
    const body = options.body ? JSON.parse(options.body as string) : {};
    const ids: string[] = body.ids || [];
    const items = staticScholarships.filter(s => ids.includes(s.id));
    return { items };
  }

  // /scholarships/:id
  if (rawPath.startsWith('/scholarships/') && method === 'GET') {
    const id = rawPath.replace('/scholarships/', '');
    const sch = staticScholarships.find(s => s.id === id);
    if (!sch) return null;
    const reqDocs = (sch.requiredDocuments || '').split(',').filter(Boolean);
    return {
      ...sch,
      eligibility: computeStaticEligibility(sch),
      readiness: {
        score: 75,
        missingDocuments: reqDocs.slice(2),
        checklist: reqDocs.map((doc: string, idx: number) => ({
          item: doc,
          completed: idx < 2
        }))
      }
    };
  }

  // /scholarships
  if (rawPath === '/scholarships' && method === 'GET') {
    let list = [...staticScholarships];
    const search = params.get('search')?.toLowerCase();
    const country = params.get('country');
    const degreeLevel = params.get('degreeLevel');
    const fundingType = params.get('fundingType');
    const fieldOfStudy = params.get('fieldOfStudy');
    const urgentOnly = params.get('urgentOnly') === 'true';
    const isUniversitySpecific = params.get('isUniversitySpecific') === 'true';
    const sort = params.get('sort') || 'deadline';
    const limit = parseInt(params.get('limit') || '0', 10);

    if (search) {
      list = list.filter(s =>
        s.title.toLowerCase().includes(search) ||
        s.description.toLowerCase().includes(search) ||
        s.university?.name?.toLowerCase().includes(search) ||
        s.university?.country?.name?.toLowerCase().includes(search) ||
        s.fieldOfStudy.toLowerCase().includes(search)
      );
    }
    if (country && country !== 'all') {
      const q = country.toLowerCase();
      list = list.filter(s =>
        s.university?.country?.name?.toLowerCase() === q ||
        s.university?.country?.code?.toLowerCase() === q
      );
    }
    if (degreeLevel && degreeLevel !== 'all') {
      const d = degreeLevel.toLowerCase();
      list = list.filter(s => s.degreeLevel.toLowerCase().includes(d));
    }
    if (fundingType && fundingType !== 'all') {
      const f = fundingType.toLowerCase();
      list = list.filter(s => s.fundingType.toLowerCase() === f);
    }
    if (fieldOfStudy && fieldOfStudy !== 'all') {
      const fos = fieldOfStudy.toLowerCase();
      list = list.filter(s =>
        s.fieldOfStudy.toLowerCase().includes(fos) ||
        s.fieldOfStudy.toLowerCase().includes('all')
      );
    }
    if (urgentOnly) {
      const fourteenDays = now + 14 * 24 * 60 * 60 * 1000;
      list = list.filter(s => new Date(s.applicationDeadline).getTime() <= fourteenDays);
    }
    if (isUniversitySpecific) {
      list = list.filter(s => s.isUniversitySpecific);
    }

    if (sort === 'deadline') {
      list.sort((a, b) => new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime());
    } else if (sort === 'gpa') {
      list.sort((a, b) => a.minGpa - b.minGpa);
    }

    if (limit > 0) {
      list = list.slice(0, limit);
    }

    return { total: list.length, scholarships: list };
  }

  // /meta/*
  if (rawPath === '/meta/countries') return staticCountries;
  if (rawPath === '/meta/universities') return staticUniversities;
  if (rawPath === '/meta/stories') return staticStories;
  if (rawPath === '/meta/reviews' && method === 'GET') return staticReviews;
  if (rawPath === '/meta/document-types') return staticDocumentTypes;
  if (rawPath === '/meta/notifications') return [];

  // /auth/me when no token or static host
  if (rawPath === '/auth/me') {
    return null;
  }

  // /student/saved
  if (rawPath === '/student/saved') return [];

  return null;
}
