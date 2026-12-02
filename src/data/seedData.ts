import type {
  ActiveInterviewSession,
  InterviewReport,
  NotificationItem,
  PreparationResource,
  ResumeReport,
  RoadmapPhase,
  UserProfile,
  WeeklyActivityPoint,
} from '../types';

export const INITIAL_USER: UserProfile = {
  name: 'Alex Chen',
  email: 'alex.chen@university.edu',
  initials: 'AC',
  targetRole: 'Full Stack Software Engineer',
  skillLevel: 'Intermediate',
  university: 'B.S. Computer Science · Class of 2026',
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Evaluation Ready · Session #PP-104',
    detail: 'Your Full Stack Technical mock interview scored 88 / 100 (Top 14%).',
    time: '2h ago',
    read: false,
    targetRoute: 'interview-report',
  },
  {
    id: 'n2',
    title: 'Resume Audit Completed',
    detail: 'Alex_Chen_SWE_2026.pdf scored 82 / 100 ATS. 4 missing keywords flagged.',
    time: '1d ago',
    read: false,
    targetRoute: 'resume-report',
  },
  {
    id: 'n3',
    title: 'Phase 04 Milestone Reminder',
    detail: 'JWT refresh token rotation & rate limiting due in your Full Stack Roadmap.',
    time: '2d ago',
    read: false,
    targetRoute: 'career-roadmap',
  },
];

export const WEEKLY_ACTIVITY: WeeklyActivityPoint[] = [
  { day: 'Mon', hours: 2.1, type: 'study' },
  { day: 'Tue', hours: 2.9, type: 'study' },
  { day: 'Wed', hours: 1.5, type: 'study' },
  { day: 'Thu', hours: 3.6, type: 'interview' },
  { day: 'Fri', hours: 2.4, type: 'study' },
  { day: 'Sat', hours: 2.5, type: 'interview' },
  { day: 'Sun', hours: 1.5, type: 'study' },
];

export const INITIAL_INTERVIEW_REPORTS: InterviewReport[] = [
  {
    id: 'pp-104',
    sessionId: '#PP-104',
    role: 'Full Stack Software Engineer',
    category: 'Technical',
    difficulty: 'Intermediate',
    date: 'Nov 24, 2026',
    duration: '22m 18s',
    overallScore: 88,
    passed: true,
    percentileRank: 'Top 14%',
    summaryCritique:
      'Strong architectural reasoning on distributed webhooks and API design. Minor gaps in SQL composite index ordering.',
    competencies: {
      correctness: 92,
      relevance: 90,
      clarity: 86,
      communication: 85,
      technicalDepth: 89,
      problemSolving: 84,
    },
    strengths: [
      'Clear explanation of idempotency keys and database unique constraints.',
      'Accurate trade-off analysis between REST pagination and GraphQL resolvers.',
      'Well-structured breakdown of React reconciliation and memoization hooks.',
    ],
    improvements: [
      'Omitted leftmost-prefix rule when explaining composite B-Tree indexes.',
      'Did not quantify memory overhead in token-bucket rate limiting.',
      'Could state concrete SLA latency targets earlier in system answers.',
    ],
    nextSteps: [
      'Review PostgreSQL composite indexing in Preparation Hub.',
      'Practice 2 distributed rate-limiter problems under a 10-minute timer.',
      'Proceed to Phase 05 of your Full Stack Career Roadmap.',
    ],
    questionBreakdown: [
      {
        code: 'Q1',
        topic: 'REST vs GraphQL',
        feedback: 'Covered N+1 query mitigation with DataLoader clearly.',
        score: 92,
      },
      {
        code: 'Q2',
        topic: 'React Re-renders',
        feedback: 'Good distinction between state colocation and useMemo.',
        score: 88,
      },
      {
        code: 'Q3',
        topic: 'Webhook Idempotency',
        feedback: 'Strong transactional deduplication and monotonic versioning.',
        score: 94,
      },
      {
        code: 'Q4',
        topic: 'SQL Indexing',
        feedback: 'Missed composite index column selectivity order.',
        score: 78,
      },
      {
        code: 'Q5',
        topic: 'Rate Limiting',
        feedback: 'Solid Redis sliding-window design; add memory bounds.',
        score: 88,
      },
    ],
  },
  {
    id: 'pp-103',
    sessionId: '#PP-103',
    role: 'Backend Engineer',
    category: 'Technical',
    difficulty: 'Intermediate',
    date: 'Nov 21, 2026',
    duration: '24m 05s',
    overallScore: 82,
    passed: true,
    percentileRank: 'Top 22%',
    summaryCritique:
      'Solid grasp of service boundaries and connection pooling. Deepen understanding of distributed locking and saga compensation.',
    competencies: {
      correctness: 84,
      relevance: 85,
      clarity: 81,
      communication: 80,
      technicalDepth: 83,
      problemSolving: 79,
    },
    strengths: [
      'Clear PostgreSQL connection pool sizing formulas.',
      'Good articulation of synchronous vs asynchronous job queues.',
      'Effective error-budget framing for third-party API dependencies.',
    ],
    improvements: [
      'Explain fencing tokens when discussing Redis distributed locks.',
      'Include dead-letter queue replay strategies.',
      'Quantify tail-latency impact of synchronous retries.',
    ],
    nextSteps: [
      'Study Idempotent Webhook APIs guide in Preparation Hub.',
      'Implement a retry worker with exponential backoff + jitter.',
      'Complete Phase 04 backend project milestone.',
    ],
    questionBreakdown: [
      {
        code: 'Q1',
        topic: 'Connection Pooling',
        feedback: 'Accurate PgBouncer transaction pooling trade-offs.',
        score: 86,
      },
      {
        code: 'Q2',
        topic: 'Message Queues',
        feedback: 'Well-explained at-least-once delivery semantics.',
        score: 84,
      },
      {
        code: 'Q3',
        topic: 'Distributed Locks',
        feedback: 'Missed fencing token edge case on GC pause.',
        score: 75,
      },
    ],
  },
  {
    id: 'pp-102',
    sessionId: '#PP-102',
    role: 'Full Stack Software Engineer',
    category: 'Behavioral',
    difficulty: 'Intermediate',
    date: 'Nov 18, 2026',
    duration: '19m 42s',
    overallScore: 85,
    passed: true,
    percentileRank: 'Top 18%',
    summaryCritique:
      'Cohesive STAR narratives with clear ownership and measurable outcomes across capstone and internship projects.',
    competencies: {
      correctness: 86,
      relevance: 88,
      clarity: 87,
      communication: 89,
      technicalDepth: 80,
      problemSolving: 82,
    },
    strengths: [
      'Strong quantification of engineering outcomes (latency reduced by 38%).',
      'Balanced ownership of a production outage without blaming teammates.',
      'Concise 90-second framing before diving into technical specifics.',
    ],
    improvements: [
      'Tie conflict-resolution stories closer to architectural trade-offs.',
      'Mention post-mortem follow-ups explicitly in incident stories.',
    ],
    nextSteps: [
      'Prepare 2 additional STAR stories focused on cross-team ambiguity.',
      'Review Behavioral rubric in Preparation Hub.',
    ],
    questionBreakdown: [
      {
        code: 'Q1',
        topic: 'Technical Disagreement',
        feedback: 'Good data-driven benchmarking resolution.',
        score: 87,
      },
      {
        code: 'Q2',
        topic: 'Production Incident',
        feedback: 'Clear root-cause triage; mention preventive alerting earlier.',
        score: 83,
      },
      {
        code: 'Q3',
        topic: 'Tight Deadline Trade-off',
        feedback: 'Strong prioritization of core user path.',
        score: 85,
      },
    ],
  },
  {
    id: 'pp-101',
    sessionId: '#PP-101',
    role: 'Systems Engineer',
    category: 'Technical',
    difficulty: 'Advanced',
    date: 'Nov 14, 2026',
    duration: '26m 50s',
    overallScore: 64,
    passed: false,
    percentileRank: 'Top 54%',
    summaryCritique:
      'Good intuition on virtual memory paging, but lock-free concurrency and deadlock prevention explanations lacked rigor.',
    competencies: {
      correctness: 62,
      relevance: 70,
      clarity: 66,
      communication: 68,
      technicalDepth: 61,
      problemSolving: 59,
    },
    strengths: [
      'Accurate overview of page tables and TLB misses.',
      'Good intuition for CPU cache-line false sharing.',
    ],
    improvements: [
      'Review Coffman deadlock conditions and lock ordering.',
      'Clarify memory barriers and acquire/release semantics.',
      'Practice explaining mutex vs semaphore use cases cleanly.',
    ],
    nextSteps: [
      'Read OS Concurrency & Deadlocks PDF in Preparation Hub.',
      'Retake Systems Engineer session at Intermediate difficulty first.',
    ],
    questionBreakdown: [
      {
        code: 'Q1',
        topic: 'Virtual Memory & TLB',
        feedback: 'Accurate TLB shootdown overview.',
        score: 74,
      },
      {
        code: 'Q2',
        topic: 'Deadlock Prevention',
        feedback: 'Incomplete coverage of circular-wait prevention.',
        score: 56,
      },
      {
        code: 'Q3',
        topic: 'Lock-Free Queues',
        feedback: 'Missed ABA problem in compare-and-swap loops.',
        score: 62,
      },
    ],
  },
  {
    id: 'pp-100',
    sessionId: '#PP-100',
    role: 'Software Engineering Intern',
    category: 'HR',
    difficulty: 'Beginner',
    date: 'Nov 09, 2026',
    duration: '15m 12s',
    overallScore: 91,
    passed: true,
    percentileRank: 'Top 9%',
    summaryCritique:
      'Clear motivation, well-researched company alignment, and crisp communication of career goals and availability.',
    competencies: {
      correctness: 92,
      relevance: 94,
      clarity: 91,
      communication: 93,
      technicalDepth: 85,
      problemSolving: 88,
    },
    strengths: [
      'Authentic enthusiasm backed by specific product observations.',
      'Clear explanation of academic-to-industry learning velocity.',
    ],
    improvements: [
      'Keep answers under 2 minutes when summarizing past projects.',
    ],
    nextSteps: [
      'Move on to Technical Intermediate rounds for Full Stack roles.',
    ],
    questionBreakdown: [
      {
        code: 'Q1',
        topic: 'Role Motivation',
        feedback: 'Specific, well-researched reasoning.',
        score: 92,
      },
      {
        code: 'Q2',
        topic: 'Team Collaboration',
        feedback: 'Strong capstone code-review examples.',
        score: 90,
      },
    ],
  },
];

export const DEFAULT_ACTIVE_INTERVIEW: ActiveInterviewSession = {
  sessionId: '#PP-104',
  config: {
    role: 'Full Stack Software Engineer',
    category: 'Technical',
    difficulty: 'Intermediate',
    experienceLevel: 'New Grad / Junior (0–2 yrs)',
    questionCount: 5,
    mode: 'Written',
  },
  questions: [
    {
      id: 'q1',
      shortLabel: 'REST vs GraphQL',
      topic: 'API ARCHITECTURE',
      prompt: 'When would you choose GraphQL over REST for a client-heavy dashboard, and how do you mitigate the N+1 query problem?',
      guidance: 'Discuss payload shape, caching trade-offs, and server-side batching.',
      rubricFocus: 'Evaluating DataLoader batching, HTTP caching trade-offs, and schema versioning.',
      weight: 20,
    },
    {
      id: 'q2',
      shortLabel: 'React Re-renders',
      topic: 'FRONTEND PERFORMANCE',
      prompt: 'How do you diagnose and eliminate unnecessary re-renders in a complex React workspace without overusing useMemo?',
      guidance: 'Focus on state colocation, component composition, and profiler traces.',
      rubricFocus: 'Checking for state colocation, children-prop composition, and reference stability.',
      weight: 20,
    },
    {
      id: 'q3',
      shortLabel: 'Webhook Idempotency',
      topic: 'DISTRIBUTED SYSTEMS',
      prompt:
        'How would you design an idempotent payment webhook processor that handles out-of-order delivery and transient database failures?',
      guidance: 'Explain your schema design, deduplication strategy, and retry semantics.',
      rubricFocus: 'Checking for transactional atomicity, retry idempotency, and state-ordering edge cases.',
      weight: 20,
    },
    {
      id: 'q4',
      shortLabel: 'SQL Indexing',
      topic: 'DATABASE OPTIMIZATION',
      prompt: 'Given a high-traffic orders table queried by (tenant_id, status, created_at DESC), how do you design the optimal B-Tree index?',
      guidance: 'Explain column ordering, selectivity, and how EXPLAIN ANALYZE confirms index usage.',
      rubricFocus: 'Evaluating leftmost-prefix rule, equality-before-range ordering, and covering indexes.',
      weight: 20,
    },
    {
      id: 'q5',
      shortLabel: 'Rate Limiting',
      topic: 'BACKEND RESILIENCE',
      prompt: 'Design a distributed API rate limiter supporting per-tenant burst limits across multiple stateless Node.js instances.',
      guidance: 'Compare token bucket vs sliding window algorithms and describe atomic Redis updates.',
      rubricFocus: 'Checking for Redis Lua atomicity, clock skew handling, and memory bounds.',
      weight: 20,
    },
  ],
  answers: {
    q1: 'REST fits well for resource-oriented endpoints that benefit from HTTP CDN caching, while GraphQL shines when multiple views require deeply nested, varying projections in a single round-trip. To prevent N+1 database queries in GraphQL resolvers, I use a per-request DataLoader to batch and deduplicate child ID lookups into a single WHERE id IN (...) query.',
    q2: 'Before adding useMemo or React.memo, I inspect the React DevTools Profiler to identify which state change triggered the commit. Most excessive re-renders can be solved cleanly by colocating ephemeral state down into leaf components or lifting static JSX via the children prop so parent state updates do not invalidate child props.',
    q3: `To ensure idempotency, I would store an \`idempotency_key\` (or provider \`event_id\`) with a UNIQUE constraint in a \`webhook_events\` table. When a webhook arrives, we open a database transaction and attempt to insert the event ID first.

If a unique violation occurs, we return HTTP 200 immediately without re-executing side effects. For out-of-order events (e.g., \`payment.succeeded\` arriving before \`payment.created\`), we store a monotonic \`event_timestamp\` or state version on the order record and only apply transitions when \`incoming_version > current_version\`.

For transient database failures, we return HTTP 500 so the sender retries with exponential backoff, or enqueue the verified payload into a dead-letter-backed worker queue.`,
    q4: '',
    q5: '',
  },
  submittedIds: ['q1', 'q2'],
  currentIndex: 2,
  elapsedSeconds: 768,
};

export const INITIAL_RESUME_REPORT: ResumeReport = {
  fileName: 'Alex_Chen_SWE_2026.pdf',
  fileSizeLabel: '384 KB',
  targetRole: 'Full Stack Software Engineer',
  analyzedAt: 'Nov 23, 2026',
  atsScore: 82,
  summary:
    'Strong core stack coverage and clean single-column parsing. Adding 4 missing infrastructure keywords will push ATS match above 90.',
  keywordMatchPct: 78,
  keywordsMatchedCount: 14,
  keywordsTotalCount: 18,
  impactMetricsPct: 85,
  formattingPct: 94,
  actionVerbsPct: 72,
  weakBulletsCount: 3,
  matchedKeywords: [
    'TypeScript',
    'React',
    'Node.js',
    'PostgreSQL',
    'REST APIs',
    'Tailwind CSS',
    'Git',
    'Jest',
    'Express',
    'HTML5',
    'CSS Grid',
    'JavaScript ES6+',
    'SQL',
    'Agile',
  ],
  missingKeywords: ['Docker', 'Redis', 'CI/CD', 'GraphQL'],
  suggestions: [
    {
      label: 'PROJECT BULLET #2 · IMPACT',
      before: 'Built a backend API for student tasks',
      after: 'Engineered a Node.js & PostgreSQL REST API serving 1,200+ requests/min with 99.9% uptime.',
      advice: 'Quantify throughput, latency, or reliability so hiring managers immediately see production scale.',
    },
    {
      label: 'SKILLS SECTION · TAXONOMY',
      advice:
        'Group skills into explicit categories (Languages, Frameworks, Databases, DevOps) so ATS parsers map proficiency cleanly.',
    },
  ],
  formattingAudit: [
    {
      status: 'pass',
      message: 'Single-column layout with standard section headings parses cleanly.',
    },
    {
      status: 'pass',
      message: 'Document length is 1 page (412 words), ideal for new-grad roles.',
    },
    {
      status: 'warn',
      message: 'GitHub profile link uses raw URL text instead of a clean clickable anchor.',
    },
  ],
};

export const SAMPLE_RESUME_TEXT = `Alex Chen
San Francisco, CA | alex.chen@university.edu | https://github.com/alexchen-dev
EDUCATION
B.S. in Computer Science, State University (Expected May 2026) — GPA: 3.84/4.0
SKILLS
TypeScript, JavaScript ES6+, React, Node.js, Express, PostgreSQL, SQL, REST APIs, Tailwind CSS, HTML5, CSS Grid, Git, Jest, Agile
EXPERIENCE
Software Engineering Intern — CloudCampus Inc. (Summer 2025)
- Developed reusable React and TypeScript dashboard views reducing student onboarding drop-off by 22%.
- Built a backend API for student tasks using Node.js, Express, and PostgreSQL.
- Wrote Jest integration tests raising core API test coverage from 54% to 86%.
PROJECTS
PrepSync Issue Tracker — React, TypeScript, PostgreSQL
- Built a responsive single-page web app with optimistic updates and role-based filtering.`;


export const INITIAL_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'p1',
    number: 'Phase 01',
    title: 'Programming Fundamentals',
    duration: '2 Weeks',
    status: 'completed',
    progressPct: 100,
    topics: [
      { id: 'p1-t1', title: 'JavaScript ES6+', description: 'Learn modern JavaScript features and syntax.', completed: true },
      { id: 'p1-t2', title: 'TypeScript basics', description: 'Understand types, interfaces and type safety.', completed: true },
      { id: 'p1-t3', title: 'Git branching', description: 'Learn branching, merging and version control.', completed: true },
      { id: 'p1-t4', title: 'CLI tooling', description: 'Work with command-line development tools.', completed: true },
    ],
    skills: ['Type safety', 'async/await', 'version control'],
    project: 'CLI Task & Benchmark Runner',
    projectDescription: 'Build a typed Node CLI tool that benchmarks algorithm runtime and exports CSV summaries.',
    resourceCategory: 'Programming Languages',
    resources: [],
  },
  {
    id: 'p2',
    number: 'Phase 02',
    title: 'Frontend Development',
    duration: '2 Weeks',
    status: 'completed',
    progressPct: 100,
    topics: [
      { id: 'p2-t1', title: 'Semantic HTML5', description: 'Build accessible and semantic web structures.', completed: true },
      { id: 'p2-t2', title: 'CSS Grid & Flexbox', description: 'Create flexible and responsive layouts.', completed: true },
      { id: 'p2-t3', title: 'Responsive Breakpoints', description: 'Adapt interfaces to different screen sizes.', completed: true },
      { id: 'p2-t4', title: 'Accessibility', description: 'Understand keyboard navigation and accessible UI.', completed: true },
    ],
    skills: ['WCAG AA contrast', 'DOM events', 'Tailwind CSS'],
    project: 'Accessible Portfolio & Component Sheet',
    projectDescription: 'Responsive multi-breakpoint interface library verified with keyboard navigation.',
    resourceCategory: 'Frontend Development',
    resources: [],
  },
  {
    id: 'p3',
    number: 'Phase 03',
    title: 'React and TypeScript',
    duration: '3 Weeks',
    status: 'completed',
    progressPct: 100,
    topics: [
      { id: 'p3-t1', title: 'Hooks', description: 'Understand useState, useEffect and custom hooks.', completed: true },
      { id: 'p3-t2', title: 'State Management', description: 'Manage application and shared component state.', completed: true },
      { id: 'p3-t3', title: 'React Router', description: 'Understand client-side navigation and routing.', completed: true },
      { id: 'p3-t4', title: 'TanStack Query', description: 'Learn server state, caching and mutations.', completed: true },
    ],
    skills: ['Typed props', 'custom hooks', 'optimistic updates'],
    project: 'Issue Tracker Dashboard UI',
    projectDescription: 'Interactive workspace with optimistic mutations, filtering, and keyboard shortcuts.',
    resourceCategory: 'Frontend Development',
    resources: [],
  },
  {
    id: 'p4',
    number: 'Phase 04',
    title: 'Backend Development',
    duration: '3 Weeks',
    status: 'in_progress',
    progressPct: 65,
    topics: [
      { id: 'p4-t1', title: 'RESTful API design & validation', description: 'Design APIs with proper validation and error handling.', completed: true },
      { id: 'p4-t2', title: 'JWT authentication & refresh rotation', description: 'Understand authentication and token lifecycle.', completed: true },
      { id: 'p4-t3', title: 'Rate limiting & error middleware', description: 'Protect APIs and handle application errors.', completed: false },
    ],
    skills: ['Node.js + Express / Fastify', 'Zod schema validation', 'Webhook signature verification'],
    project: 'Multi-tenant URL shortener with Redis rate-limiting and analytics endpoints.',
    projectDescription: 'Multi-tenant URL shortener with Redis rate-limiting and analytics endpoints.',
    resourceCategory: 'Backend Development',
    resources: [],
  },
  {
    id: 'p5',
    number: 'Phase 05',
    title: 'Database Management',
    duration: '2 Weeks',
    status: 'upcoming',
    progressPct: 0,
    topics: [
      { id: 'p5-t1', title: 'PostgreSQL schemas', description: 'Learn relational database structure and schema design.', completed: false },
      { id: 'p5-t2', title: 'B-Tree indexing', description: 'Understand indexing and query optimization.', completed: false },
      { id: 'p5-t3', title: 'Transactions', description: 'Learn ACID properties and transaction management.', completed: false },
      { id: 'p5-t4', title: 'Redis caching', description: 'Understand caching strategies and Redis fundamentals.', completed: false },
    ],
    skills: ['Query plan analysis', 'Prisma/Drizzle migrations'],
    project: 'High-throughput Inventory Ledger',
    projectDescription: 'ACID-compliant transactional ledger with composite indexes and EXPLAIN verification.',
    resourceCategory: 'Databases',
    resources: [],
  },
  {
    id: 'p6',
    number: 'Phase 06',
    title: 'Projects and Deployment',
    duration: '2 Weeks',
    status: 'upcoming',
    progressPct: 0,
    topics: [
      { id: 'p6-t1', title: 'Docker containers', description: 'Containerize applications using Docker.', completed: false },
      { id: 'p6-t2', title: 'GitHub Actions CI/CD', description: 'Automate testing and deployment workflows.', completed: false },
      { id: 'p6-t3', title: 'Observability', description: 'Understand application logs and monitoring.', completed: false },
    ],
    skills: ['Multi-stage builds', 'Automated test pipelines'],
    project: 'Production Full-Stack Capstone',
    projectDescription: 'Containerized full-stack application deployed with automated CI checks and structured logs.',
    resourceCategory: 'Backend Development',
    resources: [],
  },
  {
    id: 'p7',
    number: 'Phase 07',
    title: 'Interview Preparation',
    duration: '2 Weeks',
    status: 'upcoming',
    progressPct: 0,
    topics: [
      { id: 'p7-t1', title: 'DSA patterns', description: 'Practice common data structure and algorithm patterns.', completed: false },
      { id: 'p7-t2', title: 'System design', description: 'Learn architecture fundamentals and design trade-offs.', completed: false },
      { id: 'p7-t3', title: 'Behavioral STAR stories', description: 'Prepare structured behavioral interview answers.', completed: false },
    ],
    skills: ['Timed problem solving', 'Trade-off articulation'],
    project: '5 Full Mock Interview Rounds',
    projectDescription: 'Complete 5 timed mock interviews across Technical, System Design, and Behavioral rounds.',
    resourceCategory: 'Interview Preparation',
    resources: [],
  },
];

export const INITIAL_RESOURCES: PreparationResource[] = [
  {
    id: 'r1',
    category: 'Databases',
    format: 'DOCUMENTATION',
    title: 'PostgreSQL Indexing & EXPLAIN',
    description: 'Understand B-Tree composite index ordering, partial indexes, and reading query execution plans.',
    durationLabel: '35 min read',
    phaseTag: 'Phase 05',
    keyTakeaways: [
      'Place equality columns before range/sort columns in composite B-Tree indexes.',
      'Use EXPLAIN (ANALYZE, BUFFERS) to compare sequential vs index-only scans.',
      'Partial indexes keep index footprints small for hot subsets like status = "pending".',
    ],
    studyOutline:
      'Focus on the leftmost-prefix rule: an index on (tenant_id, status, created_at DESC) serves queries filtering on tenant_id alone or (tenant_id, status), but cannot accelerate a standalone filter on created_at.',
    externalUrl: 'https://www.postgresql.org/docs/current/indexes-multicolumn.html',
  },
  {
    id: 'r2',
    category: 'Backend Development',
    format: 'PDF',
    title: 'Idempotent Webhook APIs',
    description: 'Reference guide covering idempotency keys, exponential backoff, and transactional outbox queues.',
    durationLabel: '20 min read',
    phaseTag: 'Phase 04',
    keyTakeaways: [
      'Verify HMAC signatures against raw request bodies before parsing JSON.',
      'Enforce deduplication at the database boundary using a UNIQUE event_id constraint.',
      'Handle out-of-order deliveries using monotonic state versions rather than blind overwrites.',
    ],
    studyOutline:
      'Walk through the transactional outbox pattern: record incoming webhook events atomically inside the same DB transaction as business state updates, then acknowledge with HTTP 200.',
    externalUrl: 'https://stripe.com/docs/webhooks',
  },
  {
    id: 'r3',
    category: 'Data Structures & Algorithms',
    format: 'WEBSITE',
    title: 'Sliding Window & Two Pointers',
    description: 'Interactive visual walkthroughs for fixed and variable-length subarray optimization problems.',
    durationLabel: '45 min',
    phaseTag: 'Phase 07',
    keyTakeaways: [
      'Recognize contiguous subarray/substring constraints as sliding window candidates.',
      'Shrink the left pointer only while the window invariant is violated to preserve O(n) time.',
      'Pair hash maps with variable windows for distinct-character counting.',
    ],
    studyOutline:
      'Practice 4 core patterns: Maximum Sum Subarray of Size K, Longest Substring Without Repeating Characters, Minimum Window Substring, and Container With Most Water.',
    externalUrl: 'https://neetcode.io/',
  },
  {
    id: 'r4',
    category: 'Interview Preparation',
    format: 'YOUTUBE',
    title: 'Distributed Rate Limiter Deep Dive',
    description: 'Token bucket vs sliding window log in Redis with Lua atomic scripts and memory analysis.',
    durationLabel: '28 min video',
    phaseTag: 'Phase 04',
    keyTakeaways: [
      'Token bucket allows controlled bursts while enforcing sustained average rate.',
      'Execute read-check-decrement inside a single Redis Lua script to eliminate race conditions.',
      'Calculate per-key memory overhead (~120 bytes/key) and set TTLs matching refill windows.',
    ],
    studyOutline:
      'Compare Fixed Window Counter, Sliding Window Log, Sliding Window Counter, and Token Bucket across accuracy at window boundaries, memory footprint, and distributed synchronization cost.',
    externalUrl: 'https://redis.io/glossary/rate-limiting/',
  },
  {
    id: 'r5',
    category: 'Frontend Development',
    format: 'DOCUMENTATION',
    title: 'React Rendering & Reconciliation',
    description: 'When to colocate state, avoid unnecessary memoization, and profile commit phases.',
    durationLabel: '25 min read',
    phaseTag: 'Phase 03',
    keyTakeaways: [
      'Push volatile state down into the lowest common component that needs it.',
      'Pass expensive static subtrees as children props to skip re-rendering on parent state changes.',
      'Use React Profiler Flamegraph before introducing useMemo or useCallback.',
    ],
    studyOutline:
      'Understand React fiber reconciliation: a component re-renders when its own state changes, its parent re-renders, or a subscribed context value updates.',
    externalUrl: 'https://react.dev/learn/render-and-commit',
  },
  {
    id: 'r6',
    category: 'CS Fundamentals',
    format: 'PDF',
    title: 'OS Concurrency & Deadlocks',
    description: 'Mutexes, semaphores, condition variables, and Coffman deadlock prevention strategies.',
    durationLabel: '40 min read',
    phaseTag: 'Phase 07',
    keyTakeaways: [
      'Deadlock requires all four Coffman conditions: mutual exclusion, hold & wait, no preemption, circular wait.',
      'Break circular wait deterministically by imposing a global lock acquisition order.',
      'Prefer condition variables over busy-waiting spinlocks in user-space services.',
    ],
    studyOutline:
      'Review producer-consumer bounded buffer implementations using mutexes + condition variables, and trace how lock ordering eliminates AB-BA deadlocks.',
    externalUrl: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
  },
  {
    id: 'r7',
    category: 'Programming Languages',
    format: 'DOCUMENTATION',
    title: 'TypeScript Generics & Type Narrowing',
    description: 'Discriminated unions, exhaustiveness checks with never, and type-safe API response wrappers.',
    durationLabel: '30 min read',
    phaseTag: 'Phase 01',
    keyTakeaways: [
      'Model state machines with discriminated unions instead of boolean flag combinations.',
      'Use exhaustive switch statements with a never helper to catch missing union variants at compile time.',
      'Constrain generic type parameters with extends to preserve autocomplete and safety.',
    ],
    studyOutline:
      'Practice refactoring loose optional-field interfaces into strict discriminated union types for loading, error, and success API states.',
    externalUrl: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
  },
];
