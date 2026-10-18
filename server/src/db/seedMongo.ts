import bcrypt from 'bcryptjs';
import {
  User,
  StudentProfile,
  ProviderProfile,
  Country,
  University,
  Scholarship,
  DocumentType,
  DocumentModel,
  Notification,
  Achievement,
  StudentAchievement,
  SuccessStory,
  AuditLog
} from '../models/index.js';

export async function seedMongoDB() {
  const existingCount = await Scholarship.countDocuments();
  if (existingCount > 0) {
    console.log(`[MongoDB] Database already seeded with ${existingCount} scholarships. Skipping full reseed.`);
    return;
  }

  console.log('[MongoDB] Seeding database with clean, enterprise global scholarship taxonomy...');

  // Hash demo passwords
  const studentHash = await bcrypt.hash('alex123', 10);
  const providerHash = await bcrypt.hash('provider123', 10);
  const adminHash = await bcrypt.hash('admin123', 10);

  // 1. Create Default Users
  const studentUser = await User.create({
    name: 'Alex Rivera',
    email: 'alex@meritsphere.edu',
    passwordHash: studentHash,
    role: 'STUDENT',
    phone: '+1 (555) 234-5678',
    dateOfBirth: '2001-08-14'
  });

  const providerUser = await User.create({
    name: 'DAAD International Office',
    email: 'daad@provider.de',
    passwordHash: providerHash,
    role: 'PROVIDER',
    phone: '+49 228 882-0'
  });

  const adminUser = await User.create({
    name: 'System Administrator',
    email: 'admin@meritsphere.edu',
    passwordHash: adminHash,
    role: 'ADMIN',
    phone: '+1 (555) 019-9999'
  });

  // 2. Student Profile
  await StudentProfile.create({
    userId: studentUser._id,
    educationLevel: 'Undergraduate',
    fieldOfStudy: 'Computer Science',
    gpa: 3.85,
    toeflScore: 105,
    ieltsScore: 7.5,
    greScore: 322,
    skills: 'Distributed Systems, Machine Learning, Python, TypeScript, Algorithms',
    achievements: 'Dean\'s Honor List (2022-2024), 1st Place National Coding Olympiad',
    preferredCountry: 'Germany, United Kingdom, Canada, United States',
    preferredDegree: 'Masters',
    fundingPreference: 'Full',
    completionPercentage: 88
  });

  // 3. Provider Profile
  const providerProfile = await ProviderProfile.create({
    userId: providerUser._id,
    organizationName: 'German Academic Exchange Service (DAAD)',
    type: 'Government',
    email: 'contact@daad.de',
    phone: '+49 228 882-0',
    address: 'Kennedyallee 50, 53175 Bonn, Germany',
    website: 'https://www.daad.de',
    isVerified: true
  });

  // 4. Countries (Zero emojis - clean country codes and names)
  const countriesData = [
    { code: 'CA', name: 'Canada', continent: 'North America', description: 'World-class universities, welcoming international study pathways, and premier graduate endowments.' },
    { code: 'US', name: 'United States', continent: 'North America', description: 'Global benchmark for academic research, fellowship endowments, and cutting-edge labs.' },
    { code: 'UK', name: 'United Kingdom', continent: 'Europe', description: 'Centuries of prestigious scholarship tradition with Chevening, Commonwealth, and Clarendon awards.' },
    { code: 'DE', name: 'Germany', continent: 'Europe', description: 'Tuition-free higher education at top technological institutes with generous DAAD stipends.' },
    { code: 'JP', name: 'Japan', continent: 'Asia', description: 'Advanced scientific innovation hubs backed by full Japanese Government MEXT funding.' },
    { code: 'KR', name: 'South Korea', continent: 'Asia', description: 'Dynamic technological research leadership supported by the Global Korea Scholarship (GKS).' },
    { code: 'AU', name: 'Australia', continent: 'Oceania', description: 'Internationally recognized research universities supported by Australia Awards and regional fellowships.' },
    { code: 'CH', name: 'Switzerland', continent: 'Europe', description: 'Global pinnacle of science and engineering with Swiss Government Excellence awards at ETH and EPFL.' },
    { code: 'FR', name: 'France', continent: 'Europe', description: 'Distinguished academies of engineering and policy under the French Government Eiffel Excellence scheme.' },
    { code: 'SE', name: 'Sweden', continent: 'Europe', description: 'World leaders in sustainability and research funded by the Swedish Institute Global Professionals programme.' },
    { code: 'SG', name: 'Singapore', continent: 'Asia', description: 'Premier Asian research ecosystem offering fully funded PhD research through SINGA at A*STAR and NUS.' },
    { code: 'SA', name: 'Saudi Arabia', continent: 'Middle East', description: 'Endowed postgraduate STEM research at KAUST with comprehensive global stipends.' },
    { code: 'CN', name: 'China', continent: 'Asia', description: 'Global public affairs and multidisciplinary leadership hubs at Tsinghua Schwarzman Scholars.' },
    { code: 'TR', name: 'Turkey', continent: 'Europe/Asia', description: 'Full government scholarship umbrella covering tuition, accommodation, and stipends through Turkiye Burslari.' }
  ];

  const countries = await Country.insertMany(countriesData);
  const countryMap: Record<string, any> = {};
  countries.forEach(c => (countryMap[c.code] = c));

  // 5. Universities
  const universitiesData = [
    { countryId: countryMap['CA']._id, name: 'University of Toronto', city: 'Toronto', worldRanking: 21, website: 'https://www.utoronto.ca' },
    { countryId: countryMap['CA']._id, name: 'McGill University', city: 'Montreal', worldRanking: 30, website: 'https://www.mcgill.ca' },
    { countryId: countryMap['US']._id, name: 'Stanford University', city: 'Stanford, CA', worldRanking: 3, website: 'https://www.stanford.edu' },
    { countryId: countryMap['US']._id, name: 'Harvard University', city: 'Cambridge, MA', worldRanking: 4, website: 'https://www.harvard.edu' },
    { countryId: countryMap['UK']._id, name: 'University of Oxford', city: 'Oxford', worldRanking: 1, website: 'https://www.ox.ac.uk' },
    { countryId: countryMap['UK']._id, name: 'University of Cambridge', city: 'Cambridge', worldRanking: 2, website: 'https://www.cam.ac.uk' },
    { countryId: countryMap['DE']._id, name: 'Technical University of Munich (TUM)', city: 'Munich', worldRanking: 28, website: 'https://www.tum.de' },
    { countryId: countryMap['DE']._id, name: 'Heidelberg University', city: 'Heidelberg', worldRanking: 47, website: 'https://www.uni-heidelberg.de' },
    { countryId: countryMap['JP']._id, name: 'University of Tokyo', city: 'Tokyo', worldRanking: 23, website: 'https://www.u-tokyo.ac.jp' },
    { countryId: countryMap['KR']._id, name: 'Seoul National University', city: 'Seoul', worldRanking: 41, website: 'https://en.snu.ac.kr' },
    { countryId: countryMap['AU']._id, name: 'University of Melbourne', city: 'Melbourne', worldRanking: 14, website: 'https://www.unimelb.edu.au' },
    { countryId: countryMap['CH']._id, name: 'ETH Zurich (Swiss Federal Institute of Technology)', city: 'Zurich', worldRanking: 7, website: 'https://ethz.ch' },
    { countryId: countryMap['FR']._id, name: 'Sorbonne University / École Polytechnique', city: 'Paris', worldRanking: 59, website: 'https://www.sorbonne-universite.fr' },
    { countryId: countryMap['SE']._id, name: 'KTH Royal Institute of Technology', city: 'Stockholm', worldRanking: 73, website: 'https://www.kth.se' },
    { countryId: countryMap['SG']._id, name: 'National University of Singapore (NUS)', city: 'Singapore', worldRanking: 8, website: 'https://nus.edu.sg' },
    { countryId: countryMap['SA']._id, name: 'King Abdullah University of Science and Technology (KAUST)', city: 'Thuwal', worldRanking: 180, website: 'https://www.kaust.edu.sa' },
    { countryId: countryMap['CN']._id, name: 'Tsinghua University', city: 'Beijing', worldRanking: 12, website: 'https://www.tsinghua.edu.cn' }
  ];

  const universities = await University.insertMany(universitiesData);
  const uniMap: Record<string, any> = {};
  universities.forEach(u => (uniMap[u.name] = u));

  // 6. Comprehensive World Scholarships (20 Top Global Opportunities)
  const now = new Date();
  const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const scholarshipsData = [
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Toronto']._id,
      title: 'Lester B. Pearson International Scholarship',
      description: 'Canada\'s most prestigious undergraduate award recognizes international secondary students who demonstrate exceptional academic achievement and creativity. Covers full tuition, books, incidental fees, and 4-year full residence.',
      amount: 'CAD $65,000/yr (Full 4-Year Ride)',
      fundingType: 'Full',
      degreeLevel: 'Bachelors',
      fieldOfStudy: 'All Fields',
      minGpa: 3.70,
      minIelts: 7.0,
      minToefl: 100,
      eligibleCountries: 'All Countries (International Applicants)',
      requiredDocuments: 'TRANSCRIPT,LOR,SOP,CV',
      applicationDeadline: daysFromNow(45),
      isVerified: true,
      officialLink: 'https://future.utoronto.ca/pearson'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Seoul National University']._id,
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
      applicationDeadline: daysFromNow(6), // Urgent deadline demo
      isVerified: true,
      officialLink: 'https://www.studyinkorea.go.kr'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Tokyo']._id,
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
      applicationDeadline: daysFromNow(75),
      isVerified: true,
      officialLink: 'https://www.mext.go.jp'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Oxford']._id,
      title: 'Chevening Scholarships UK (Foreign & Commonwealth Office)',
      description: 'The UK Government\'s global leadership awards program enables outstanding emerging leaders to pursue a one-year Master\'s degree in any field. Fully funded including tuition, monthly living allowance, return economy flights, and essential grants.',
      amount: 'GBP 38,000 (Full Award Package)',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'Public Policy, Technology, Economics, All Fields',
      minGpa: 3.20,
      minIelts: 6.5,
      minToefl: 90,
      eligibleCountries: '160+ Chevening-Eligible Countries',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
      applicationDeadline: daysFromNow(4), // Urgent deadline demo
      isVerified: true,
      officialLink: 'https://www.chevening.org'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Technical University of Munich (TUM)']._id,
      title: 'DAAD Helmut-Schmidt Programme (Master\'s in Public Policy & Good Governance)',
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
      applicationDeadline: daysFromNow(60),
      isVerified: true,
      officialLink: 'https://www.daad.de'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Harvard University']._id,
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
      applicationDeadline: daysFromNow(90),
      isVerified: true,
      officialLink: 'https://foreign.fulbrightonline.org'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Cambridge']._id,
      title: 'Gates Cambridge Scholarship',
      description: 'Established through a $210 million endowment from the Bill & Melinda Gates Foundation. Awarded to exceptional candidates outside the UK to pursue a full-time Master\'s or PhD degree at the University of Cambridge.',
      amount: 'GBP 45,000/yr (Tuition + £21,000 Living Stipend)',
      fundingType: 'Full',
      degreeLevel: 'Masters, PhD',
      fieldOfStudy: 'All Fields',
      minGpa: 3.80,
      minIelts: 7.5,
      minToefl: 110,
      eligibleCountries: 'All Countries Outside the UK',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,RESEARCH_PROPOSAL',
      applicationDeadline: daysFromNow(120),
      isVerified: true,
      officialLink: 'https://www.gatescambridge.org'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Oxford']._id,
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
      applicationDeadline: daysFromNow(110),
      isVerified: true,
      officialLink: 'https://www.rhodeshouse.ox.ac.uk'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Stanford University']._id,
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
      applicationDeadline: daysFromNow(130),
      isVerified: true,
      officialLink: 'https://knight-hennessy.stanford.edu'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['KTH Royal Institute of Technology']._id,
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
      applicationDeadline: daysFromNow(50),
      isVerified: true,
      officialLink: 'https://erasmus-plus.ec.europa.eu'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['McGill University']._id,
      title: 'Vanier Canada Graduate Scholarships (Doctoral Excellence)',
      description: 'The Government of Canada\'s premier doctoral award. Targets world-class researchers with $50,000 per year for 3 years across health, natural sciences, engineering, social sciences, and humanities.',
      amount: 'CAD $150,000 ($50,000/yr for 3 Years)',
      fundingType: 'Full',
      degreeLevel: 'PhD',
      fieldOfStudy: 'Engineering, Natural Sciences, Health, Social Sciences',
      minGpa: 3.70,
      minIelts: 7.0,
      minToefl: 100,
      eligibleCountries: 'Canadian Citizens, Permanent Residents & International Students',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,RESEARCH_PROPOSAL',
      applicationDeadline: daysFromNow(140),
      isVerified: true,
      officialLink: 'https://vanier.gc.ca'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Melbourne']._id,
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
      applicationDeadline: daysFromNow(80),
      isVerified: true,
      officialLink: 'https://www.dfat.gov.au/people-to-people/australia-awards'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['National University of Singapore (NUS)']._id,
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
      applicationDeadline: daysFromNow(95),
      isVerified: true,
      officialLink: 'https://www.a-star.edu.sg/singa-award'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['ETH Zurich (Swiss Federal Institute of Technology)']._id,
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
      applicationDeadline: daysFromNow(105),
      isVerified: true,
      officialLink: 'https://www.sbfi.admin.ch'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Sorbonne University / École Polytechnique']._id,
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
      applicationDeadline: daysFromNow(5), // Urgent deadline demo
      isVerified: true,
      officialLink: 'https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['KTH Royal Institute of Technology']._id,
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
      applicationDeadline: daysFromNow(85),
      isVerified: true,
      officialLink: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['King Abdullah University of Science and Technology (KAUST)']._id,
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
      applicationDeadline: daysFromNow(70),
      isVerified: true,
      officialLink: 'https://admissions.kaust.edu.sa'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Tsinghua University']._id,
      title: 'Schwarzman Scholars at Tsinghua University',
      description: 'Designed to prepare future global leaders for the geopolitical landscape of the 21st century. Fully funded one-year Master\'s in Global Affairs covering tuition, fees, room and board, travel to/from Beijing, in-country study tours, and a $4,000 personal stipend.',
      amount: 'USD $65,000 (Complete 1-Year Fellowship)',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'Public Policy, International Relations, Business & Economics',
      minGpa: 3.50,
      minIelts: 7.0,
      minToefl: 100,
      eligibleCountries: 'All Nationalities Worldwide',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,VIDEO_STATEMENT',
      applicationDeadline: daysFromNow(115),
      isVerified: true,
      officialLink: 'https://www.schwarzmanscholars.org'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['Technical University of Munich (TUM)']._id,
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
      applicationDeadline: daysFromNow(65),
      isVerified: true,
      officialLink: 'https://www.turkiyeburslari.gov.tr'
    },
    {
      providerId: providerProfile._id,
      universityId: uniMap['University of Oxford']._id,
      title: 'Rotary Peace Fellowships (Global Master\'s in Peace & Conflict)',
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
      applicationDeadline: daysFromNow(90),
      isVerified: true,
      officialLink: 'https://www.rotary.org/en/our-programs/peace-fellowships'
    }
  ];

  await Scholarship.insertMany(scholarshipsData);
  console.log(`[MongoDB] Seeded ${scholarshipsData.length} comprehensive global scholarships successfully.`);

  // 7. Document Types
  const docTypesData = [
    { name: 'Official Academic Transcript', code: 'TRANSCRIPT', description: 'Certified grade sheet from your degree-granting university.', isMandatory: true },
    { name: 'Curriculum Vitae / Resume', code: 'CV', description: 'Up-to-date professional and academic CV.', isMandatory: true },
    { name: 'Statement of Purpose / Essay', code: 'SOP', description: 'Academic motivation and future goals statement.', isMandatory: true },
    { name: 'Letter of Recommendation', code: 'LOR', description: 'Confidential academic reference from professor or supervisor.', isMandatory: true },
    { name: 'Language Proficiency Certificate', code: 'LANGUAGE_TEST', description: 'Official IELTS or TOEFL score report certificate.', isMandatory: false },
    { name: 'Valid International Passport', code: 'PASSPORT', description: 'Government-issued biometric passport identification page.', isMandatory: false }
  ];

  await DocumentType.insertMany(docTypesData);

  // 8. Achievements
  const achievementsData = [
    { code: 'EXPLORER', title: 'Global Scout', description: 'Compared at least 3 international scholarship opportunities.', icon: 'Compass', requirementType: 'COMPARE_3' },
    { code: 'PROFILE_READY', title: 'Profile Complete', description: 'Completed academic GPA, target degrees, and test scores.', icon: 'UserCheck', requirementType: 'PROFILE_100' },
    { code: 'DOCUMENT_READY', title: 'Credential Master', description: 'Uploaded certified Transcript, CV, and Statement of Purpose into the Vault.', icon: 'FolderCheck', requirementType: 'DOCS_3' },
    { code: 'FIRST_APP', title: 'Candidate', description: 'Submitted first verified scholarship application.', icon: 'Send', requirementType: 'APP_1' },
    { code: 'WINNER', title: 'Scholar Alumni', description: 'Achieved an official scholarship award selection.', icon: 'Award', requirementType: 'SELECTED' }
  ];

  await Achievement.insertMany(achievementsData);

  // 9. Success Stories (Zero emojis - clean verified scholar testimonies)
  const allSch = await Scholarship.find();
  if (allSch.length >= 2) {
    await SuccessStory.create([
      {
        studentId: studentUser._id,
        scholarshipId: allSch[0]._id,
        title: 'From Undergraduate Profiling to Full DAAD Award in Germany',
        story: 'MeritSphere automated my eligibility checking and prevented me from applying to programs where my IELTS was below cutoff. The Document Vault let me reuse my verified SOP and transcripts seamlessly.',
        winnerYear: 2024,
        destinationCountry: 'Germany',
        isFeatured: true
      },
      {
        studentId: studentUser._id,
        scholarshipId: allSch[1]._id,
        title: 'Secured Chevening Scholarship with Verified Readiness Tracker',
        story: 'Tracking my readiness score from 40% to 100% gave me the clarity I needed to finalize my references and essays before the critical UK deadline. I am now pursuing my Master\'s at Oxford.',
        winnerYear: 2023,
        destinationCountry: 'United Kingdom',
        isFeatured: true
      }
    ]);
  }

  // 10. Initial Notification
  await Notification.create({
    userId: studentUser._id,
    title: 'Welcome to MeritSphere Global Scholarship System',
    message: 'Your profile has been calibrated with 20 world-class scholarships. Explore programs matching your academic criteria and upload your documents to the vault.',
    type: 'SYSTEM',
    isRead: false,
    link: '/scholarships'
  });

  console.log('[MongoDB] Completed full enterprise seed successfully.');
}
