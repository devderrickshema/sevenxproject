/**
 * Database Seed Script
 * Run: npm run seed
 * Creates sample admin, candidates, and jobs
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' });

const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sevenx-recruit';

const seedUsers = [
  {
    name: 'Super Admin',
    email: 'admin@sevenx.com',
    password: 'Admin@123',
    role: 'admin',
    isActive: true,
  },
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'Password@123',
    role: 'candidate',
    profile: {
      headline: 'Full-Stack Developer',
      bio: 'Passionate developer with 3 years of experience in React and Node.js.',
      location: 'San Francisco, CA',
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS'],
      preferredJobTitle: 'Senior Frontend Developer',
      preferredLocation: 'San Francisco',
      preferredJobType: 'full-time',
      experienceLevel: 'mid',
    },
  },
  {
    name: 'Bob Martinez',
    email: 'bob@example.com',
    password: 'Password@123',
    role: 'candidate',
    profile: {
      headline: 'DevOps Engineer',
      bio: 'Infrastructure expert with cloud experience.',
      location: 'New York, NY',
      skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform'],
      preferredJobTitle: 'DevOps Engineer',
      preferredLocation: 'New York',
      preferredJobType: 'full-time',
      experienceLevel: 'senior',
    },
  },
];

const seedJobs = [
  {
    title: 'Senior Frontend Developer',
    company: { name: 'TechFlow Inc.', website: 'https://techflow.io', description: 'Leading SaaS company' },
    description: 'We are looking for an experienced Frontend Developer to join our growing team. You will be responsible for building and maintaining high-performance web applications using React and TypeScript.\n\nYou will work closely with our design and backend teams to deliver exceptional user experiences.',
    requirements: ['5+ years of frontend development experience', 'Expert-level React and TypeScript', 'Experience with state management (Redux, Zustand)', 'Strong CSS/Tailwind skills', 'Experience with testing (Jest, RTL)'],
    responsibilities: ['Build reusable React components', 'Optimize app performance', 'Collaborate with design team', 'Write clean, testable code', 'Mentor junior developers'],
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux', 'Jest', 'HTML', 'CSS'],
    location: 'San Francisco, CA',
    isRemote: true,
    jobType: 'full-time',
    experienceLevel: 'senior',
    salary: { min: 130000, max: 170000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Engineering',
    benefits: ['Health Insurance', 'Remote Work', '401k', 'Equity', 'Annual Learning Budget'],
    status: 'active',
    isFeatured: true,
    applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Full-Stack Engineer',
    company: { name: 'StartupHub', website: 'https://startuphub.com', description: 'Fast-growing startup' },
    description: 'Join our dynamic startup as a Full-Stack Engineer. You will own features end-to-end, from database design to polished UI. We move fast and love engineers who can work across the stack.',
    requirements: ['3+ years full-stack experience', 'Proficiency in Node.js and React', 'SQL and NoSQL database experience', 'RESTful API design', 'Git version control'],
    responsibilities: ['Develop full-stack features', 'Design and optimize databases', 'Build RESTful APIs', 'Deploy and maintain services', 'Participate in code reviews'],
    skills: ['Node.js', 'React', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS'],
    location: 'Austin, TX',
    isRemote: false,
    jobType: 'full-time',
    experienceLevel: 'mid',
    salary: { min: 90000, max: 120000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Engineering',
    benefits: ['Health Insurance', 'Flexible Hours', 'Stock Options'],
    status: 'active',
    isFeatured: true,
    applicationDeadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'UX/UI Designer',
    company: { name: 'DesignCraft Studio', website: 'https://designcraft.io', description: 'Award-winning design agency' },
    description: 'We are seeking a talented UX/UI Designer to create stunning and intuitive digital experiences. You will work on diverse projects ranging from mobile apps to enterprise software.',
    requirements: ['Portfolio demonstrating strong design skills', '3+ years UX/UI design experience', 'Proficiency in Figma and Adobe XD', 'Understanding of design systems', 'User research experience'],
    responsibilities: ['Create wireframes and prototypes', 'Conduct user research', 'Design and maintain design system', 'Collaborate with developers', 'Present designs to stakeholders'],
    skills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping', 'Design Systems', 'CSS'],
    location: 'New York, NY',
    isRemote: true,
    jobType: 'full-time',
    experienceLevel: 'mid',
    salary: { min: 85000, max: 110000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Design',
    benefits: ['Remote Work', 'Health Insurance', 'Creative Budget'],
    status: 'active',
    isFeatured: false,
  },
  {
    title: 'DevOps Engineer',
    company: { name: 'CloudBase Systems', website: 'https://cloudbase.io', description: 'Cloud infrastructure company' },
    description: 'CloudBase is looking for a senior DevOps Engineer to lead our infrastructure efforts. You will design, implement, and maintain our cloud infrastructure on AWS and improve our CI/CD pipelines.',
    requirements: ['5+ years DevOps experience', 'Strong AWS/GCP knowledge', 'Kubernetes and Docker expertise', 'Infrastructure as Code (Terraform)', 'CI/CD pipeline experience'],
    responsibilities: ['Manage cloud infrastructure', 'Improve deployment pipelines', 'Monitor system performance', 'Ensure security compliance', 'Lead infrastructure projects'],
    skills: ['AWS', 'Kubernetes', 'Docker', 'Terraform', 'CI/CD', 'Linux', 'Python'],
    location: 'Seattle, WA',
    isRemote: false,
    jobType: 'full-time',
    experienceLevel: 'senior',
    salary: { min: 140000, max: 180000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'DevOps',
    benefits: ['Comprehensive Benefits', 'Remote Options', '401k Match'],
    status: 'active',
    isFeatured: true,
  },
  {
    title: 'Product Manager',
    company: { name: 'Growthly', website: 'https://growthly.com', description: 'Growth marketing platform' },
    description: 'We are looking for a strategic Product Manager to drive product vision and execution. You will work with engineering, design, and business teams to deliver features that delight our users.',
    requirements: ['4+ years product management experience', 'Strong analytical skills', 'Experience with Agile/Scrum', 'Data-driven decision making', 'Excellent communication skills'],
    responsibilities: ['Define product roadmap', 'Write detailed PRDs', 'Prioritize features backlog', 'Analyze user feedback', 'Coordinate cross-functional teams'],
    skills: ['Product Strategy', 'Roadmapping', 'Agile', 'JIRA', 'Analytics', 'User Research'],
    location: 'Chicago, IL',
    isRemote: true,
    jobType: 'full-time',
    experienceLevel: 'senior',
    salary: { min: 115000, max: 145000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Product',
    benefits: ['Health & Dental', 'Remote Work', 'Stock Options', 'Conference Budget'],
    status: 'active',
    isFeatured: false,
  },
  {
    title: 'Data Scientist',
    company: { name: 'DataMind AI', website: 'https://datamind.ai', description: 'AI and ML solutions company' },
    description: 'DataMind AI is searching for a Data Scientist to develop ML models and extract insights from complex datasets. You will work on cutting-edge projects in NLP and predictive analytics.',
    requirements: ['PhD or MS in Data Science, Statistics, or related field', '3+ years industry experience', 'Proficiency in Python and ML frameworks', 'Experience with large datasets', 'Statistical modeling expertise'],
    responsibilities: ['Build and deploy ML models', 'Analyze large datasets', 'Create data visualizations', 'Collaborate with engineers', 'Write technical documentation'],
    skills: ['Python', 'Machine Learning', 'TensorFlow', 'PyTorch', 'SQL', 'Spark', 'NLP'],
    location: 'Boston, MA',
    isRemote: false,
    jobType: 'full-time',
    experienceLevel: 'mid',
    salary: { min: 110000, max: 150000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Data',
    benefits: ['Research Budget', 'Conference Sponsorship', 'Health Insurance'],
    status: 'active',
    isFeatured: false,
  },
  {
    title: 'Junior React Developer',
    company: { name: 'WebWorks Agency', website: 'https://webworks.agency', description: 'Digital agency' },
    description: 'Great opportunity for a junior developer to grow their React skills in a supportive agency environment. You will work on client projects and receive mentorship from senior developers.',
    requirements: ['1+ years React experience', 'JavaScript/ES6+ knowledge', 'Basic CSS and HTML', 'Eagerness to learn', 'Good communication skills'],
    responsibilities: ['Build React components', 'Fix bugs and issues', 'Collaborate with designers', 'Learn from senior devs', 'Participate in code reviews'],
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
    location: 'Remote',
    isRemote: true,
    jobType: 'full-time',
    experienceLevel: 'entry',
    salary: { min: 55000, max: 75000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Engineering',
    benefits: ['Remote Work', 'Mentorship', 'Health Insurance'],
    status: 'active',
    isFeatured: false,
  },
  {
    title: 'Marketing Manager',
    company: { name: 'BrandBoost', website: 'https://brandboost.com', description: 'Digital marketing firm' },
    description: 'We need an experienced Marketing Manager to lead our digital marketing efforts. You will own the full marketing funnel from awareness to conversion.',
    requirements: ['5+ years digital marketing experience', 'Expertise in paid and organic channels', 'Strong analytical skills', 'Experience with marketing automation', 'Budget management experience'],
    responsibilities: ['Develop marketing strategies', 'Manage marketing campaigns', 'Analyze marketing performance', 'Lead marketing team', 'Manage marketing budget'],
    skills: ['Digital Marketing', 'SEO', 'SEM', 'Content Marketing', 'Analytics', 'HubSpot'],
    location: 'Los Angeles, CA',
    isRemote: false,
    jobType: 'full-time',
    experienceLevel: 'senior',
    salary: { min: 95000, max: 125000, currency: 'USD', period: 'yearly', isVisible: true },
    category: 'Marketing',
    benefits: ['Health Insurance', 'Performance Bonus', 'PTO'],
    status: 'active',
    isFeatured: false,
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = await User.create(seedUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    const adminUser = createdUsers.find((u) => u.role === 'admin');

    // Create jobs (assign to admin)
    const jobsWithAdmin = seedJobs.map((job) => ({ ...job, postedBy: adminUser._id }));
    const createdJobs = await Job.create(jobsWithAdmin);
    console.log(`✅ Created ${createdJobs.length} jobs`);

    // Create sample applications
    const candidates = createdUsers.filter((u) => u.role === 'candidate');
    const sampleApplications = [
      {
        job: createdJobs[0]._id,
        applicant: candidates[0]._id,
        personalInfo: { fullName: candidates[0].name, email: candidates[0].email, phone: '+1-555-0101', location: 'San Francisco, CA' },
        professionalInfo: { currentTitle: 'Frontend Developer', yearsOfExperience: 3, skills: ['React', 'TypeScript'] },
        coverLetter: 'I am excited to apply for this role. My 3 years of React experience makes me a great fit.',
        status: 'reviewing',
        statusHistory: [{ status: 'pending' }, { status: 'reviewing' }],
      },
      {
        job: createdJobs[3]._id,
        applicant: candidates[1]._id,
        personalInfo: { fullName: candidates[1].name, email: candidates[1].email, phone: '+1-555-0102', location: 'New York, NY' },
        professionalInfo: { currentTitle: 'DevOps Engineer', yearsOfExperience: 5, skills: ['AWS', 'Kubernetes', 'Docker'] },
        coverLetter: 'As a senior DevOps engineer with 5 years of experience, I would be a valuable addition to CloudBase Systems.',
        status: 'shortlisted',
        statusHistory: [{ status: 'pending' }, { status: 'reviewing' }, { status: 'shortlisted' }],
      },
    ];

    await Application.create(sampleApplications);
    console.log(`✅ Created ${sampleApplications.length} applications`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin:     admin@sevenx.com     / Admin@123');
    console.log('   Candidate: alice@example.com    / Password@123');
    console.log('   Candidate: bob@example.com      / Password@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
