# MeritSphere — Scholarship Discovery & Application Platform

**Discover Opportunities. Match Your Potential. Achieve Your Dreams.**

MeritSphere is a web-based scholarship discovery and application management platform designed to help students find suitable scholarship opportunities, evaluate their eligibility, organize application documents, and track their application progress in one centralized place.

The project aims to simplify the scholarship application journey by combining scholarship search, personalized recommendations, eligibility checking, deadline tracking, and application preparation tools.

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Objectives](#objectives)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Project Scope](#project-scope)
- [Future Enhancements](#future-enhancements)
- [Contributors](#contributors)
- [Project Status](#project-status)
- [License](#license)

## Overview

Finding a suitable scholarship often requires students to visit multiple websites, compare eligibility criteria, prepare documents, monitor deadlines, and manage applications separately.

MeritSphere aims to bring these activities together in a single, student-friendly platform.

The system is designed to help students identify relevant opportunities based on their academic background, CGPA/GPA, preferred countries, universities, degree levels, fields of study, skills, and funding preferences.

It also provides scholarship providers with tools to publish opportunities and manage applicants, while administrators can oversee users, verify scholarships, and maintain platform information.

## Problem Statement

Scholarship information is often scattered across different platforms, making it difficult for students to identify relevant opportunities and manage the application process efficiently.

Common challenges include:

- Finding scholarships that match academic qualifications.
- Understanding eligibility criteria and funding options.
- Keeping track of application deadlines.
- Preparing and organizing required documents.
- Monitoring application progress and status updates.
- Identifying missing requirements before applying.

**MeritSphere addresses these challenges** by providing a centralized system for scholarship discovery, personalized matching, application preparation, and progress tracking.

## Objectives

- Create a centralized scholarship discovery platform.
- Provide personalized scholarship recommendations.
- Help students evaluate eligibility requirements.
- Organize scholarship applications and their progress.
- Simplify document management and application readiness checks.
- Provide deadline reminders and preparation roadmaps.
- Enable providers to manage scholarships and applicants.
- Support administrators with verification, moderation, and analytics.

## Key Features

### 1. Scholarship Discovery

- Browse scholarships without registering.
- Search by keyword.
- Filter by country, university, degree level, and field of study.
- Filter by scholarship type, funding type, and eligibility.
- View scholarship details, requirements, and deadlines.
- Compare multiple scholarship opportunities.

### 2. Student Profile & Personalization

- Student registration and login.
- Academic profile and education history.
- CGPA/GPA, skills, achievements, and language-test scores.
- Preferred countries, universities, degrees, and fields of study.
- Profile completion tracking.

### 3. Personalized Scholarship Matching

- Recommendations based on student profiles.
- Scholarship match percentages.
- Matching based on academic qualifications and preferences.
- Explanations of why a scholarship is recommended.

### 4. Eligibility Checker

- Compare student profiles with scholarship requirements.
- Identify matched and missing requirements.
- Display eligibility percentages.
- Categorize results as Eligible, Partially Eligible, or Not Eligible.

### 5. Application Tracking

- Save and bookmark scholarships.
- Organize scholarship lists.
- Track application progress.
- Maintain application history.

Supported application stages are designed to include:

`Saved → Preparing → Documents Ready → Applied → Under Review → Shortlisted → Interview → Selected / Rejected`

### 6. Document Vault & Application Readiness

- Organize transcripts, certificates, CVs, statements of purpose, and recommendation letters.
- Reuse documents across applications.
- Track document completion and expiry.
- Identify missing documents.
- Generate personalized application preparation checklists.

### 7. Deadline Management & Notifications

- Scholarship deadline countdowns.
- Upcoming deadline alerts.
- Calendar-based deadline tracking.
- Notifications for application updates and missing documents.
- Interview and scholarship-result notifications.

### 8. Preparation Roadmap & Achievements

- Step-by-step scholarship preparation guidance.
- Personalized application checklists.
- Progress tracking.
- Achievement badges for completing important milestones.

### 9. Provider & Administrator Management

- Publish and update scholarships.
- Define eligibility criteria and deadlines.
- Manage applicants and application statuses.
- Verify scholarships and providers.
- Manage users and platform content.
- Access administrative reports and analytics.

## User Roles

| Role | Main Responsibilities |
|---|---|
| Visitor | Browse, search, filter, and compare scholarships. |
| Student | Manage profiles, receive recommendations, check eligibility, organize documents, and track applications. |
| Scholarship Provider | Publish scholarships, define requirements, and manage applicants. |
| Administrator | Manage users, verify scholarships, oversee platform information, and access analytics. |

## Technology Stack

The following is the **proposed technology stack for the complete platform**, as outlined in the project proposal. The exact stack used by the current frontend prototype may differ.

| Component | Proposed Technology |
|---|---|
| Frontend | React.js, HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| API | RESTful API |
| Authentication | JWT-based or secure session-based authentication |
| File Storage | Protected server or object storage |
| Version Control | Git and GitHub |
| Testing | Jest, React Testing Library, API testing |
| Deployment | Cloud-hosted web application |

## System Architecture

MeritSphere is designed around four main layers:

1. **Client Layer:** Interfaces for visitors, students, scholarship providers, and administrators.
2. **Application Layer:** Authentication, scholarship search, matching, eligibility checking, application management, notifications, and analytics.
3. **Data Layer:** Structured storage for users, profiles, scholarships, applications, documents, and related information.
4. **External Services Layer:** Email notifications, official scholarship sources, and protected file storage.

The modular architecture is intended to make the platform easier to maintain and extend.

## Project Structure

The repository may contain the frontend prototype and its supporting assets. A typical static frontend structure looks like this:

```text
MeritSphere/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   └── icons/
├── README.md
└── package.json
```

*Note: This is an illustrative structure. Actual filenames and folders may differ from the repository.*

## Getting Started

### Prerequisites

- A modern web browser.
- Git.
- Node.js and npm, if the project uses npm-based scripts.

### Installation

**1. Clone the repository**

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

**2. Navigate to the project directory**

```bash
cd MeritSphere
```

**3. Install dependencies, if applicable**

```bash
npm install
```

**4. Run the project**

For a static HTML/CSS/JavaScript prototype, open `index.html` in your browser or use a local development server.

If the repository defines an npm start script, use the command specified in `package.json`, for example:

```bash
npm run dev
```

The available commands depend on the project's actual configuration.

## Project Scope

The initial project scope focuses on the core scholarship discovery and application management experience.

The following features are planned for the core platform:

- Scholarship discovery and comparison.
- Student profiles and personalized matching.
- Eligibility checking.
- Application and deadline tracking.
- Document management and application readiness.
- Provider and administrator dashboards.
- Verification and security features.

Optional features, such as the interactive 3D opportunity globe, community discussions, and mentorship system, are reserved for potential future development.

## Future Enhancements

Potential future improvements include:

- Interactive global scholarship opportunity visualization.
- Global scholarship statistics and destination insights.
- Scholarship discussion communities.
- Mentorship from scholarship recipients.
- Expanded analytics and reporting.
- Additional integrations with external scholarship information sources.

## Contributors

MeritSphere is an academic software project developed collaboratively.

- **Karimun Nahar Karima**
- **Didar Ibn Firoz**
- **Syeda Tasmia Zaman**

Contributions, feedback, and suggestions are welcome as the project evolves.

## Project Status

**Status: In Development**

MeritSphere is being developed iteratively, beginning with interface design and core system planning, followed by implementation of the platform's major modules.

Features described in this README represent the project vision and proposed scope; availability depends on the current implementation.

## License

No license has been specified yet. Unless a license is added to the repository, the project should not be assumed to be open-source or freely reusable.

---

**MeritSphere — Making Scholarship Discovery and Application Preparation Simpler.**
