import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing records...');
  await prisma.auditLog.deleteMany();
  await prisma.studentAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.savedScholarship.deleteMany();
  await prisma.applicationDocumentLink.deleteMany();
  await prisma.document.deleteMany();
  await prisma.documentType.deleteMany();
  await prisma.application.deleteMany();
  await prisma.successStory.deleteMany();
  await prisma.scholarship.deleteMany();
  await prisma.university.deleteMany();
  await prisma.country.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding countries...');
  const countries = await Promise.all([
    prisma.country.create({
      data: {
        code: 'DE',
        name: 'Germany',
        continent: 'Europe',
        flagEmoji: '🇩🇪',
        description: 'Renowned for tuition-free top engineering, research universities, and generous DAAD stipends.'
      }
    }),
    prisma.country.create({
      data: {
        code: 'US',
        name: 'United States',
        continent: 'North America',
        flagEmoji: '🇺🇸',
        description: 'World-leading research institutions, prominent fellowship endowments, and global programs.'
      }
    }),
    prisma.country.create({
      data: {
        code: 'UK',
        name: 'United Kingdom',
        continent: 'Europe',
        flagEmoji: '🇬🇧',
        description: 'Historic prestigious academies with world-renowned Chevening, Commonwealth, and Clarendon awards.'
      }
    }),
    prisma.country.create({
      data: {
        code: 'JP',
        name: 'Japan',
        continent: 'Asia',
        flagEmoji: '🇯🇵',
        description: 'State-of-the-art technological hubs with generous government-funded MEXT scholarship quotas.'
      }
    }),
    prisma.country.create({
      data: {
        code: 'CH',
        name: 'Switzerland',
        continent: 'Europe',
        flagEmoji: '🇨🇭',
        description: 'Global benchmark in science and innovation with Swiss Government Excellence awards.'
      }
    }),
    prisma.country.create({
      data: {
        code: 'SE',
        name: 'Sweden',
        continent: 'Europe',
        flagEmoji: '🇸🇪',
        description: 'Pioneers in sustainability, progressive society, and Swedish Institute Global Professional funds.'
      }
    })
  ]);

  const countryMap = Object.fromEntries(countries.map(c => [c.code, c.id]));

  console.log('Seeding universities...');
  const universities = await Promise.all([
    prisma.university.create({
      data: {
        countryId: countryMap['DE'],
        name: 'Technical University of Munich (TUM)',
        city: 'Munich',
        worldRanking: 28,
        website: 'https://www.tum.de'
      }
    }),
    prisma.university.create({
      data: {
        countryId: countryMap['DE'],
        name: 'Heidelberg University',
        city: 'Heidelberg',
        worldRanking: 47,
        website: 'https://www.uni-heidelberg.de'
      }
    }),
    prisma.university.create({
      data: {
        countryId: countryMap['US'],
        name: 'Massachusetts Institute of Technology (MIT)',
        city: 'Cambridge, MA',
        worldRanking: 1,
        website: 'https://www.mit.edu'
      }
    }),
    prisma.university.create({
      data: {
        countryId: countryMap['UK'],
        name: 'University of Oxford',
        city: 'Oxford',
        worldRanking: 2,
        website: 'https://www.ox.ac.uk'
      }
    }),
    prisma.university.create({
      data: {
        countryId: countryMap['JP'],
        name: 'University of Tokyo',
        city: 'Tokyo',
        worldRanking: 29,
        website: 'https://www.u-tokyo.ac.jp'
      }
    }),
    prisma.university.create({
      data: {
        countryId: countryMap['CH'],
        name: 'ETH Zurich',
        city: 'Zurich',
        worldRanking: 7,
        website: 'https://ethz.ch'
      }
    })
  ]);

  const uniMap = Object.fromEntries(universities.map(u => [u.name, u.id]));

  console.log('Seeding document types...');
  const docTypes = await Promise.all([
    prisma.documentType.create({
      data: {
        code: 'TRANSCRIPT',
        name: 'Academic Transcript',
        description: 'Certified official academic grades and records from your degree-granting institution.',
        isMandatory: true
      }
    }),
    prisma.documentType.create({
      data: {
        code: 'CV',
        name: 'Curriculum Vitae (CV / Resume)',
        description: 'Europass or standard academic CV highlighting research, education, and technical skills.',
        isMandatory: true
      }
    }),
    prisma.documentType.create({
      data: {
        code: 'SOP',
        name: 'Statement of Purpose (SOP)',
        description: 'Personal essay detailing your academic ambitions, research interest, and career roadmap.',
        isMandatory: true
      }
    }),
    prisma.documentType.create({
      data: {
        code: 'LOR',
        name: 'Letters of Recommendation',
        description: 'Confidential reference letters from professors or research advisors.',
        isMandatory: true
      }
    }),
    prisma.documentType.create({
      data: {
        code: 'LANGUAGE_TEST',
        name: 'English Proficiency (IELTS / TOEFL)',
        description: 'Standardized test scorecard verified within valid 2-year testing window.',
        isMandatory: false
      }
    }),
    prisma.documentType.create({
      data: {
        code: 'PASSPORT',
        name: 'Passport / National Identity Document',
        description: 'Valid international passport data page with at least 6 months remaining validity.',
        isMandatory: false
      }
    })
  ]);

  const docTypeMap = Object.fromEntries(docTypes.map(d => [d.code, d.id]));

  console.log('Seeding achievements...');
  const achievements = await Promise.all([
    prisma.achievement.create({
      data: {
        code: 'EXPLORER',
        title: 'Scholarship Explorer',
        description: 'Explored and reviewed over 10 global scholarship listings on MeritSphere.',
        icon: 'Compass',
        requirementType: 'EXPLORE_10'
      }
    }),
    prisma.achievement.create({
      data: {
        code: 'PROFILE_READY',
        title: 'Profile Ready',
        description: 'Achieved 80% or greater academic profile completion.',
        icon: 'CheckCircle',
        requirementType: 'PROFILE_80'
      }
    }),
    prisma.achievement.create({
      data: {
        code: 'DOCUMENT_READY',
        title: 'Document Ready',
        description: 'Uploaded key academic documents (Transcript, CV, and SOP) to the Document Vault.',
        icon: 'FolderCheck',
        requirementType: 'DOCS_UPLOADED'
      }
    }),
    prisma.achievement.create({
      data: {
        code: 'FIRST_APP',
        title: 'Pioneer Applicant',
        description: 'Submitted your first official scholarship application.',
        icon: 'Send',
        requirementType: 'FIRST_APPLICATION'
      }
    }),
    prisma.achievement.create({
      data: {
        code: 'GLOBAL_EXPLORER',
        title: 'Global Explorer',
        description: 'Applied or saved opportunities across 3 different countries.',
        icon: 'Globe',
        requirementType: 'MULTI_COUNTRY'
      }
    }),
    prisma.achievement.create({
      data: {
        code: 'WINNER',
        title: 'Scholarship Winner',
        description: 'Awarded an official scholarship selection through MeritSphere.',
        icon: 'Award',
        requirementType: 'SELECTED_STATUS'
      }
    })
  ]);

  const achievementMap = Object.fromEntries(achievements.map(a => [a.code, a.id]));

  console.log('Seeding users and accounts...');
  const salt = await bcrypt.genSalt(10);
  const defaultPasswordHash = await bcrypt.hash('password123', salt);

  // 1. Admin
  const adminUser = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: 'admin@meritsphere.edu',
      passwordHash: defaultPasswordHash,
      role: 'ADMIN',
      phone: '+1 (555) 019-2834'
    }
  });

  // 2. Providers
  const daadUser = await prisma.user.create({
    data: {
      name: 'Dr. Klaus Becker',
      email: 'provider@daad.de',
      passwordHash: defaultPasswordHash,
      role: 'PROVIDER',
      phone: '+49 228 8820'
    }
  });

  const daadProvider = await prisma.providerProfile.create({
    data: {
      userId: daadUser.id,
      organizationName: 'German Academic Exchange Service (DAAD)',
      type: 'Government',
      email: 'scholarships@daad.de',
      website: 'https://www.daad.de',
      address: 'Kennedyallee 50, 53175 Bonn, Germany',
      isVerified: true
    }
  });

  const fulbrightUser = await prisma.user.create({
    data: {
      name: 'Eleanor Vance',
      email: 'fulbright@state.gov',
      passwordHash: defaultPasswordHash,
      role: 'PROVIDER',
      phone: '+1 (202) 632-3238'
    }
  });

  const fulbrightProvider = await prisma.providerProfile.create({
    data: {
      userId: fulbrightUser.id,
      organizationName: 'Fulbright Foreign Scholarship Board',
      type: 'Government',
      email: 'foreignscholarships@state.gov',
      website: 'https://foreign.fulbrightonline.org',
      address: 'Bureau of Educational Affairs, Washington, D.C.',
      isVerified: true
    }
  });

  const cheveningUser = await prisma.user.create({
    data: {
      name: 'Alistair Campbell',
      email: 'chevening@fcdo.gov.uk',
      passwordHash: defaultPasswordHash,
      role: 'PROVIDER',
      phone: '+44 20 7008 1500'
    }
  });

  const cheveningProvider = await prisma.providerProfile.create({
    data: {
      userId: cheveningUser.id,
      organizationName: 'Chevening Secretariat (UK FCDO)',
      type: 'Government',
      email: 'apply@chevening.org',
      website: 'https://www.chevening.org',
      address: 'King Charles Street, London, UK',
      isVerified: true
    }
  });

  // 3. Demo Student: Alex Rivera
  const studentUser = await prisma.user.create({
    data: {
      name: 'Alex Rivera',
      email: 'student@meritsphere.edu',
      passwordHash: defaultPasswordHash,
      role: 'STUDENT',
      phone: '+1 (555) 438-9201',
      dateOfBirth: '2002-05-14'
    }
  });

  const studentProfile = await prisma.studentProfile.create({
    data: {
      userId: studentUser.id,
      educationLevel: 'Undergraduate',
      fieldOfStudy: 'Computer Science',
      gpa: 3.82,
      ieltsScore: 7.5,
      toeflScore: 105,
      greScore: 322,
      skills: 'Python, Machine Learning, React, Algorithms, Research Writing',
      achievements: "Dean's List (2022-2024), Outstanding Undergraduate Research Award, 1st Place National Hackathon",
      preferredCountry: 'Germany, United States, United Kingdom',
      preferredUniversity: 'Technical University of Munich (TUM)',
      preferredDegree: 'Masters',
      fundingPreference: 'Full',
      completionPercentage: 92
    }
  });

  console.log('Seeding scholarships with real-world criteria...');
  const now = new Date();
  
  // Urgent: 6 days from now
  const deadlineChevening = new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000);
  // Medium: 14 days from now
  const deadlineDAAD = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  // Medium: 25 days from now
  const deadlineSwiss = new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000);
  // Further: 45 days from now
  const deadlineFulbright = new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000);
  // Further: 60 days from now
  const deadlineMIT = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  // 75 days from now
  const deadlineOxford = new Date(now.getTime() + 75 * 24 * 60 * 60 * 1000);
  // 38 days from now
  const deadlineMEXT = new Date(now.getTime() + 38 * 24 * 60 * 60 * 1000);

  const schChevening = await prisma.scholarship.create({
    data: {
      providerId: cheveningProvider.id,
      universityId: uniMap['University of Oxford'],
      title: 'Chevening International Master’s Fellowship',
      description: 'Chevening is the UK government’s international awards programme aimed at developing global leaders. Offers full financial support to study for any eligible master’s degree at any UK university.',
      amount: 'Full Tuition + £1,450/mo Stipend + Airfare',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'All Fields',
      minGpa: 3.30,
      minIelts: 7.0,
      minToefl: 100,
      eligibleCountries: 'All Developing & Partner Nations (160+ countries)',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,LANGUAGE_TEST,PASSPORT',
      applicationDeadline: deadlineChevening,
      isVerified: true,
      officialLink: 'https://www.chevening.org/scholarships'
    }
  });

  const schDAAD = await prisma.scholarship.create({
    data: {
      providerId: daadProvider.id,
      universityId: uniMap['Technical University of Munich (TUM)'],
      title: 'DAAD Helmut-Schmidt Excellence in Technology & Public Policy',
      description: 'Supports future leaders who strive to promote democracy and social justice. Covers complete tuition, monthly living allowance, health insurance, and German language training in Munich.',
      amount: 'Full Tuition + 934 €/mo Allowance + Travel Subsidy',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'Computer Science, Engineering, Public Policy',
      minGpa: 3.40,
      minIelts: 6.5,
      minToefl: 90,
      eligibleCountries: 'International / Global Applicants',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
      applicationDeadline: deadlineDAAD,
      isVerified: true,
      officialLink: 'https://www.daad.de/en'
    }
  });

  const schFulbright = await prisma.scholarship.create({
    data: {
      providerId: fulbrightProvider.id,
      universityId: uniMap['Massachusetts Institute of Technology (MIT)'],
      title: 'Fulbright Foreign Student Program (STEM & Computing)',
      description: 'The flagship international educational exchange program sponsored by the U.S. government, providing binational educational partnerships for graduate study and research.',
      amount: '$52,000/yr (Full Tuition, Health, Stipend & J-1 Visa)',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'Computer Science, Engineering, Physical Sciences',
      minGpa: 3.50,
      minIelts: 7.5,
      minToefl: 102,
      eligibleCountries: 'Worldwide (Over 155 countries)',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,LANGUAGE_TEST,PASSPORT',
      applicationDeadline: deadlineFulbright,
      isVerified: true,
      officialLink: 'https://foreign.fulbrightonline.org'
    }
  });

  const schSwiss = await prisma.scholarship.create({
    data: {
      providerId: daadProvider.id,
      universityId: uniMap['ETH Zurich'],
      title: 'Swiss Government Excellence Research Scholarship',
      description: 'Awarded by the Federal Commission for Scholarships for Foreign Students (FCS) to promote international exchange and research collaboration between Switzerland and over 180 countries.',
      amount: 'CHF 1,920/mo + Full Tuition Waiver + Housing Allowance',
      fundingType: 'Full',
      degreeLevel: 'PhD',
      fieldOfStudy: 'Engineering, Computer Science, Natural Sciences',
      minGpa: 3.60,
      minIelts: 7.0,
      minToefl: 100,
      eligibleCountries: 'All Countries',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
      applicationDeadline: deadlineSwiss,
      isVerified: true,
      officialLink: 'https://www.sbfi.admin.ch'
    }
  });

  const schMIT = await prisma.scholarship.create({
    data: {
      providerId: fulbrightProvider.id,
      universityId: uniMap['Massachusetts Institute of Technology (MIT)'],
      title: 'MIT Presidential Graduate Fellowship in Artificial Intelligence',
      description: 'Prestigious merit fellowship recruiting the most outstanding scholars admitted to MIT graduate programs. Covers entire academic tuition, subsidized health insurance, and generous living stipends.',
      amount: '$65,000/yr Full Award Package',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'Computer Science, Data Science, AI',
      minGpa: 3.75,
      minIelts: 7.5,
      minToefl: 105,
      eligibleCountries: 'All Countries',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,PASSPORT',
      applicationDeadline: deadlineMIT,
      isVerified: true,
      officialLink: 'https://oge.mit.edu'
    }
  });

  const schOxford = await prisma.scholarship.create({
    data: {
      providerId: cheveningProvider.id,
      universityId: uniMap['University of Oxford'],
      title: 'Oxford Clarendon Fund Graduate Scholarship',
      description: 'Clarendon offers fully funded scholarships each year covering course fees in full and providing a generous grant for living expenses to outstanding graduate scholars.',
      amount: 'Full Fees + £18,622 Annual Living Grant',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'All Fields',
      minGpa: 3.70,
      minIelts: 7.5,
      minToefl: 108,
      eligibleCountries: 'All Nationalities',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR',
      applicationDeadline: deadlineOxford,
      isVerified: true,
      officialLink: 'https://www.ox.ac.uk/clarendon'
    }
  });

  const schMEXT = await prisma.scholarship.create({
    data: {
      providerId: daadProvider.id,
      universityId: uniMap['University of Tokyo'],
      title: 'MEXT Japanese Government Research Scholarship',
      description: 'Offered by the Ministry of Education, Culture, Sports, Science and Technology to international students who wish to study at Japanese graduate schools.',
      amount: 'Full Tuition + 144,000 JPY/mo + Round-trip Airfare',
      fundingType: 'Full',
      degreeLevel: 'Masters',
      fieldOfStudy: 'Engineering, Computer Science, Technology',
      minGpa: 3.20,
      minIelts: 6.5,
      minToefl: 85,
      eligibleCountries: 'Countries having diplomatic relations with Japan',
      requiredDocuments: 'TRANSCRIPT,CV,SOP,LOR,PASSPORT',
      applicationDeadline: deadlineMEXT,
      isVerified: true,
      officialLink: 'https://www.studyinjapan.go.jp'
    }
  });

  console.log('Seeding student documents in Document Vault...');
  const docTranscript = await prisma.document.create({
    data: {
      userId: studentUser.id,
      docTypeId: docTypeMap['TRANSCRIPT'],
      title: 'Official Academic Transcript (Undergraduate)',
      filePath: '/uploads/documents/alex_transcript.pdf',
      fileName: 'alex_transcript.pdf',
      fileSize: 1245000,
      isVerified: true
    }
  });

  const docCV = await prisma.document.create({
    data: {
      userId: studentUser.id,
      docTypeId: docTypeMap['CV'],
      title: 'Curriculum Vitae - Alex Rivera (Academic 2026)',
      filePath: '/uploads/documents/alex_cv.pdf',
      fileName: 'alex_cv.pdf',
      fileSize: 524000,
      isVerified: true
    }
  });

  const docSOP = await prisma.document.create({
    data: {
      userId: studentUser.id,
      docTypeId: docTypeMap['SOP'],
      title: 'Statement of Purpose - AI and Scalable Systems',
      filePath: '/uploads/documents/alex_sop.pdf',
      fileName: 'alex_sop.pdf',
      fileSize: 312000,
      isVerified: true
    }
  });

  const docLanguage = await prisma.document.create({
    data: {
      userId: studentUser.id,
      docTypeId: docTypeMap['LANGUAGE_TEST'],
      title: 'IELTS Academic TRF (Band 7.5)',
      filePath: '/uploads/documents/alex_ielts.pdf',
      fileName: 'alex_ielts.pdf',
      fileSize: 840000,
      isVerified: true,
      expiryDate: new Date('2027-08-20')
    }
  });

  console.log('Seeding applications for student across lifecycle stages...');
  // Application 1: Chevening - in Interview stage
  const appChevening = await prisma.application.create({
    data: {
      studentId: studentUser.id,
      scholarshipId: schChevening.id,
      status: 'Interview',
      readinessScore: 95,
      remarks: 'Interview invitation sent by British High Commission. Technical and leadership interview scheduled.'
    }
  });

  // Link documents to Chevening application
  await prisma.applicationDocumentLink.createMany({
    data: [
      { applicationId: appChevening.id, documentId: docTranscript.id },
      { applicationId: appChevening.id, documentId: docCV.id },
      { applicationId: appChevening.id, documentId: docSOP.id },
      { applicationId: appChevening.id, documentId: docLanguage.id }
    ]
  });

  // Application 2: DAAD - Under Review
  const appDAAD = await prisma.application.create({
    data: {
      studentId: studentUser.id,
      scholarshipId: schDAAD.id,
      status: 'Under Review',
      readinessScore: 88,
      remarks: 'Dossier complete. Evaluation committee currently reviewing academic standing and motivation letter.'
    }
  });

  await prisma.applicationDocumentLink.createMany({
    data: [
      { applicationId: appDAAD.id, documentId: docTranscript.id },
      { applicationId: appDAAD.id, documentId: docCV.id },
      { applicationId: appDAAD.id, documentId: docSOP.id }
    ]
  });

  // Application 3: Fulbright - Documents Ready
  const appFulbright = await prisma.application.create({
    data: {
      studentId: studentUser.id,
      scholarshipId: schFulbright.id,
      status: 'Documents Ready',
      readinessScore: 78,
      remarks: 'Documents organized. Preparing final submission before priority deadline.'
    }
  });

  // Application 4: Saved / Preparing
  const appMIT = await prisma.application.create({
    data: {
      studentId: studentUser.id,
      scholarshipId: schMIT.id,
      status: 'Preparing',
      readinessScore: 60,
      remarks: 'Gathering secondary letters of recommendation.'
    }
  });

  console.log('Seeding saved bookmarks...');
  await prisma.savedScholarship.createMany({
    data: [
      { studentId: studentUser.id, scholarshipId: schSwiss.id, category: 'Top Priority' },
      { studentId: studentUser.id, scholarshipId: schOxford.id, category: 'Dream' }
    ]
  });

  console.log('Seeding student badges & achievements...');
  await prisma.studentAchievement.createMany({
    data: [
      { studentId: studentUser.id, achievementId: achievementMap['EXPLORER'] },
      { studentId: studentUser.id, achievementId: achievementMap['PROFILE_READY'] },
      { studentId: studentUser.id, achievementId: achievementMap['DOCUMENT_READY'] },
      { studentId: studentUser.id, achievementId: achievementMap['FIRST_APP'] }
    ]
  });

  console.log('Seeding notifications...');
  await prisma.notification.createMany({
    data: [
      {
        userId: studentUser.id,
        title: 'Interview Stage Reached! 🎉',
        message: 'Congratulations! Your application for Chevening International Master’s Fellowship was shortlisted for interview.',
        type: 'STATUS',
        link: '/dashboard',
        isRead: false
      },
      {
        userId: studentUser.id,
        title: 'Urgent Deadline Warning ⚠️',
        message: 'The deadline for Chevening International Master’s Fellowship is in 6 days! Confirm your interview slot.',
        type: 'DEADLINE',
        link: '/dashboard',
        isRead: false
      },
      {
        userId: studentUser.id,
        title: 'New High Match Found (95%) 🎯',
        message: 'A new scholarship "MIT Presidential Graduate Fellowship" closely matches your Computer Science profile.',
        type: 'MATCH',
        link: `/scholarships/${schMIT.id}`,
        isRead: true
      },
      {
        userId: studentUser.id,
        title: 'Welcome to MeritSphere!',
        message: 'Explore matched scholarships, check your eligibility score, and build your application readiness checklist.',
        type: 'SYSTEM',
        link: '/dashboard',
        isRead: true
      }
    ]
  });

  console.log('Seeding success stories...');
  await prisma.successStory.createMany({
    data: [
      {
        studentId: studentUser.id,
        scholarshipId: schChevening.id,
        title: 'How I Won the Chevening Fellowship with Guided Preparation',
        story: 'Navigating scholarships was previously chaotic across tabs and spreadsheets. MeritSphere gave me a 95% readiness checklist, deadline timeline alerts, and document vault reuse that kept my application sharp.',
        winnerYear: 2025,
        destinationCountry: 'United Kingdom',
        isFeatured: true
      },
      {
        studentId: studentUser.id,
        scholarshipId: schDAAD.id,
        title: 'From Bangladesh to TU Munich via DAAD Helmut-Schmidt',
        story: 'The eligibility checker saved me months of applying to mismatched programs. Once I saw my 90% profile match for Germany, I followed the roadmap step-by-step and secured full funding!',
        winnerYear: 2024,
        destinationCountry: 'Germany',
        isFeatured: true
      }
    ]
  });

  console.log('Seeding audit logs...');
  await prisma.auditLog.createMany({
    data: [
      {
        userId: adminUser.id,
        action: 'PLATFORM_INIT',
        entity: 'SYSTEM',
        details: 'MeritSphere database initialized and core taxonomies seeded.',
        ipAddress: '127.0.0.1'
      },
      {
        userId: daadUser.id,
        action: 'SCHOLARSHIP_CREATE',
        entity: 'SCHOLARSHIP',
        entityId: schDAAD.id,
        details: 'DAAD Helmut-Schmidt Excellence posted with 934€/month stipend criteria.',
        ipAddress: '194.95.244.1'
      },
      {
        userId: studentUser.id,
        action: 'APPLICATION_SUBMIT',
        entity: 'APPLICATION',
        entityId: appChevening.id,
        details: 'Alex Rivera submitted application with 4 verified documents.',
        ipAddress: '127.0.0.1'
      }
    ]
  });

  console.log('✅ MeritSphere database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
