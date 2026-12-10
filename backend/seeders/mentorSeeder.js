/**
 * AI Mentor Matching - Sample Data Seeder
 * Seeds 10 realistic mentors + 3 startups to demo the AI matching algorithm
 * 
 * Run with: node seeders/mentorSeeder.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Mentor = require('../models/Mentor');
const Startup = require('../models/Startup');

// ─────────────────────────────────────────────────────────────
// SAMPLE MENTORS (10 diverse profiles)
// ─────────────────────────────────────────────────────────────
const SAMPLE_MENTORS = [
  {
    user: { name: 'Sarah Chen', email: 'sarah.chen@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Sarah Chen',
      expertise: ['Machine Learning', 'Data Science', 'Python', 'TensorFlow', 'Computer Vision'],
      domains: ['AI/ML', 'HealthTech'],
      bio: 'Former Google AI researcher with 12 years building ML products. Led the computer vision team at a Series B health-tech startup. Passionate about helping early-stage founders leverage AI responsibly.',
      experience: 12,
      company: 'Google (prev)',
      title: 'Senior ML Engineer',
      availability: 'Available',
      preferredTimes: [
        { day: 'Monday', startTime: '09:00', endTime: '12:00' },
        { day: 'Wednesday', startTime: '14:00', endTime: '17:00' },
        { day: 'Friday', startTime: '10:00', endTime: '13:00' },
      ],
      maxMentees: 4,
      rating: 4.8,
      totalRatings: 32,
      sessionsCompleted: 85,
      languages: ['English', 'Mandarin'],
      hourlyRate: { amount: 150, currency: 'USD' },
      featured: true,
    },
  },
  {
    user: { name: 'James Okafor', email: 'james.okafor@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'James Okafor',
      expertise: ['Growth Hacking', 'Digital Marketing', 'SEO', 'Content Strategy', 'Social Media'],
      domains: ['E-commerce', 'SaaS'],
      bio: 'Growth lead who scaled 3 startups from 0 to 1M users. Expert in organic acquisition channels and viral loops. Y Combinator mentor.',
      experience: 8,
      company: 'GrowthLab Ventures',
      title: 'Head of Growth',
      availability: 'Available',
      preferredTimes: [
        { day: 'Tuesday', startTime: '10:00', endTime: '14:00' },
        { day: 'Thursday', startTime: '10:00', endTime: '14:00' },
      ],
      maxMentees: 5,
      rating: 4.6,
      totalRatings: 24,
      sessionsCompleted: 62,
      languages: ['English'],
      hourlyRate: { amount: 100, currency: 'USD' },
      featured: false,
    },
  },
  {
    user: { name: 'Priya Sharma', email: 'priya.sharma@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Priya Sharma',
      expertise: ['FinTech Regulation', 'Payment Systems', 'Blockchain', 'Risk Management', 'Compliance'],
      domains: ['FinTech'],
      bio: 'Ex-Goldman Sachs VP turned fintech advisor. Built regulatory frameworks for 5 digital banking startups across MENA & South Asia. Deep expertise in licensing and compliance.',
      experience: 15,
      company: 'RegTech Advisory',
      title: 'Founder & Principal',
      availability: 'Available',
      preferredTimes: [
        { day: 'Monday', startTime: '08:00', endTime: '11:00' },
        { day: 'Wednesday', startTime: '08:00', endTime: '11:00' },
        { day: 'Friday', startTime: '08:00', endTime: '11:00' },
      ],
      maxMentees: 3,
      rating: 4.9,
      totalRatings: 41,
      sessionsCompleted: 120,
      languages: ['English', 'Hindi', 'Urdu'],
      hourlyRate: { amount: 200, currency: 'USD' },
      featured: true,
    },
  },
  {
    user: { name: 'Marcus Johnson', email: 'marcus.johnson@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Marcus Johnson',
      expertise: ['React', 'Node.js', 'System Design', 'DevOps', 'Cloud Architecture'],
      domains: ['SaaS', 'AI/ML'],
      bio: 'CTO who has built and scaled 2 SaaS platforms to $10M ARR. Expert in microservices architecture, CI/CD pipelines, and building engineering teams from scratch.',
      experience: 10,
      company: 'CloudScale (acquired)',
      title: 'CTO & Co-Founder',
      availability: 'Available',
      preferredTimes: [
        { day: 'Tuesday', startTime: '15:00', endTime: '18:00' },
        { day: 'Thursday', startTime: '15:00', endTime: '18:00' },
        { day: 'Saturday', startTime: '10:00', endTime: '13:00' },
      ],
      maxMentees: 5,
      rating: 4.7,
      totalRatings: 28,
      sessionsCompleted: 74,
      languages: ['English'],
      hourlyRate: { amount: 125, currency: 'USD' },
      featured: true,
    },
  },
  {
    user: { name: 'Fatima Al-Rashid', email: 'fatima.rashid@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Fatima Al-Rashid',
      expertise: ['Product Management', 'UX Design', 'Agile', 'User Research', 'Roadmapping'],
      domains: ['EdTech', 'HealthTech'],
      bio: 'Product leader who shipped apps used by 50M+ students. Former VP Product at a unicorn edtech company. Specializes in 0-to-1 product development and PMF discovery.',
      experience: 11,
      company: 'EduLeap (unicorn)',
      title: 'VP Product',
      availability: 'Available',
      preferredTimes: [
        { day: 'Monday', startTime: '13:00', endTime: '16:00' },
        { day: 'Wednesday', startTime: '13:00', endTime: '16:00' },
        { day: 'Friday', startTime: '13:00', endTime: '16:00' },
      ],
      maxMentees: 4,
      rating: 4.9,
      totalRatings: 37,
      sessionsCompleted: 98,
      languages: ['English', 'Arabic'],
      hourlyRate: { amount: 175, currency: 'USD' },
      featured: true,
    },
  },
  {
    user: { name: 'David Kim', email: 'david.kim@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'David Kim',
      expertise: ['Fundraising', 'Pitch Decks', 'Venture Capital', 'Financial Modeling', 'Term Sheets'],
      domains: ['FinTech', 'SaaS', 'AI/ML'],
      bio: 'Partner at a $200M VC fund. Reviewed 3000+ pitch decks and led 40+ investments. Helps founders craft compelling narratives and navigate the fundraising maze.',
      experience: 14,
      company: 'Apex Ventures',
      title: 'Partner',
      availability: 'Available',
      preferredTimes: [
        { day: 'Tuesday', startTime: '08:00', endTime: '10:00' },
        { day: 'Thursday', startTime: '08:00', endTime: '10:00' },
      ],
      maxMentees: 6,
      rating: 4.5,
      totalRatings: 19,
      sessionsCompleted: 45,
      languages: ['English', 'Korean'],
      hourlyRate: { amount: 250, currency: 'USD' },
      featured: false,
    },
  },
  {
    user: { name: 'Elena Rodriguez', email: 'elena.rod@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Elena Rodriguez',
      expertise: ['IoT Hardware', 'Embedded Systems', 'Firmware', 'Supply Chain', 'Manufacturing'],
      domains: ['IoT', 'CleanTech'],
      bio: 'Hardware engineer turned entrepreneur. Built 3 IoT products from prototype to mass production. Expert in supply chain optimization and DFM (Design for Manufacturing).',
      experience: 9,
      company: 'SenseTech Labs',
      title: 'Founder',
      availability: 'Available',
      preferredTimes: [
        { day: 'Wednesday', startTime: '09:00', endTime: '12:00' },
        { day: 'Saturday', startTime: '09:00', endTime: '14:00' },
      ],
      maxMentees: 3,
      rating: 4.4,
      totalRatings: 15,
      sessionsCompleted: 38,
      languages: ['English', 'Spanish'],
      hourlyRate: { amount: 120, currency: 'USD' },
      featured: false,
    },
  },
  {
    user: { name: 'Ahmed Hassan', email: 'ahmed.hassan@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Ahmed Hassan',
      expertise: ['Mobile Development', 'Flutter', 'React Native', 'App Store Optimization', 'UI Design'],
      domains: ['E-commerce', 'EdTech'],
      bio: 'Built 20+ mobile apps with combined 5M+ downloads. Expert in cross-platform development and mobile-first product strategy. Google Developer Expert.',
      experience: 7,
      company: 'AppForge Studio',
      title: 'Lead Mobile Architect',
      availability: 'Available',
      preferredTimes: [
        { day: 'Monday', startTime: '16:00', endTime: '19:00' },
        { day: 'Tuesday', startTime: '16:00', endTime: '19:00' },
        { day: 'Thursday', startTime: '16:00', endTime: '19:00' },
      ],
      maxMentees: 5,
      rating: 4.3,
      totalRatings: 12,
      sessionsCompleted: 29,
      languages: ['English', 'Arabic'],
      hourlyRate: { amount: 80, currency: 'USD' },
      featured: false,
    },
  },
  {
    user: { name: 'Lisa Thompson', email: 'lisa.thompson@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Lisa Thompson',
      expertise: ['Sales Strategy', 'B2B Sales', 'CRM', 'Partnerships', 'Enterprise Sales'],
      domains: ['SaaS', 'FinTech'],
      bio: 'Built sales teams from 0 to 50+ reps at two unicorns. Closed $100M+ in enterprise deals. Teaches founders how to sell before they can afford a sales team.',
      experience: 13,
      company: 'SalesEngine (unicorn)',
      title: 'Former VP Sales',
      availability: 'Available',
      preferredTimes: [
        { day: 'Monday', startTime: '10:00', endTime: '13:00' },
        { day: 'Wednesday', startTime: '10:00', endTime: '13:00' },
        { day: 'Friday', startTime: '10:00', endTime: '13:00' },
      ],
      maxMentees: 4,
      rating: 4.7,
      totalRatings: 30,
      sessionsCompleted: 82,
      languages: ['English', 'French'],
      hourlyRate: { amount: 160, currency: 'USD' },
      featured: true,
    },
  },
  {
    user: { name: 'Raj Patel', email: 'raj.patel@tasavur.com', password: 'Mentor@123', role: 'mentor' },
    mentor: {
      name: 'Raj Patel',
      expertise: ['Precision Agriculture', 'Sustainability', 'Rural Tech', 'Supply Chain', 'Impact Investing'],
      domains: ['AgriTech', 'CleanTech'],
      bio: 'Serial entrepreneur in agritech. Built drone-based crop monitoring used by 10K+ farmers. McKinsey alum focused on sustainable business models in emerging markets.',
      experience: 10,
      company: 'FarmVision AI',
      title: 'CEO & Founder',
      availability: 'Available',
      preferredTimes: [
        { day: 'Tuesday', startTime: '11:00', endTime: '14:00' },
        { day: 'Friday', startTime: '11:00', endTime: '14:00' },
        { day: 'Sunday', startTime: '10:00', endTime: '13:00' },
      ],
      maxMentees: 4,
      rating: 4.6,
      totalRatings: 22,
      sessionsCompleted: 55,
      languages: ['English', 'Hindi', 'Gujarati'],
      hourlyRate: { amount: 110, currency: 'USD' },
      featured: false,
    },
  },
];

// ─────────────────────────────────────────────────────────────
// SAMPLE STARTUPS (3 different stages & domains)
// ─────────────────────────────────────────────────────────────
const SAMPLE_STARTUPS = [
  {
    name: 'MediScan AI',
    shortDesc: 'AI-powered medical image analysis platform that helps radiologists detect early-stage cancers with 98% accuracy using deep learning.',
    domain: 'HealthTech',
    stage: 'MVP',
    founders: [
      { name: 'Test User', email: 'user@tasavur.com', role: 'CEO & Co-Founder' },
      { name: 'Aisha Khan', email: 'aisha@mediscan.ai', role: 'CTO & Co-Founder' },
    ],
    contact: { email: 'user@tasavur.com', phone: '+1234567890' },
    teamSize: 4,
    website: 'https://mediscan.ai',
    status: 'Approved',
  },
  {
    name: 'PayFlow',
    shortDesc: 'Cross-border payment platform for SMEs in MENA region. Instant settlements, 70% lower fees than traditional banks using blockchain rails.',
    domain: 'FinTech',
    stage: 'Early-Stage',
    founders: [
      { name: 'Test User', email: 'user@tasavur.com', role: 'Founder & CEO' },
    ],
    contact: { email: 'user@tasavur.com', phone: '+1234567891' },
    teamSize: 8,
    website: 'https://payflow.io',
    status: 'Approved',
  },
  {
    name: 'LearnLoop',
    shortDesc: 'Adaptive learning platform that personalizes K-12 education using AI tutoring. Used in 50+ schools across 3 countries.',
    domain: 'EdTech',
    stage: 'Growth',
    founders: [
      { name: 'Test User', email: 'user@tasavur.com', role: 'Founder' },
      { name: 'Omar Farouk', email: 'omar@learnloop.edu', role: 'Co-Founder' },
    ],
    contact: { email: 'user@tasavur.com', phone: '+1234567892' },
    teamSize: 15,
    website: 'https://learnloop.edu',
    status: 'Approved',
  },
];

// ─────────────────────────────────────────────────────────────
// SEEDER LOGIC
// ─────────────────────────────────────────────────────────────
async function seedMentorData() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/business-incubator';

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB\n');

    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║     AI MENTOR MATCHING - SAMPLE DATA SEEDER      ║');
    console.log('╚═══════════════════════════════════════════════════╝\n');

    // ── Step 1: Create mentor users & profiles ──
    console.log('🧑‍🏫 Creating 10 sample mentors...\n');
    let mentorsCreated = 0;
    let mentorsSkipped = 0;

    for (const item of SAMPLE_MENTORS) {
      const existingUser = await User.findOne({ email: item.user.email });

      if (existingUser) {
        // Check if mentor profile exists
        const existingMentor = await Mentor.findOne({ user: existingUser._id });
        if (existingMentor) {
          console.log(`   ⚠️  ${item.mentor.name} — already exists (skipped)`);
          mentorsSkipped++;
          continue;
        }
        // User exists but no mentor profile → create one
        await Mentor.create({ ...item.mentor, user: existingUser._id });
        console.log(`   ✅ ${item.mentor.name} — mentor profile created (user existed)`);
        mentorsCreated++;
      } else {
        // Create user + mentor
        const newUser = await User.create({ ...item.user, verified: true, isActive: true });
        await Mentor.create({ ...item.mentor, user: newUser._id });
        console.log(`   ✅ ${item.mentor.name} — user + mentor profile created`);
        mentorsCreated++;
      }
    }

    console.log(`\n   📊 Mentors: ${mentorsCreated} created, ${mentorsSkipped} skipped\n`);

    // ── Step 2: Create sample startups ──
    console.log('🚀 Creating 3 sample startups...\n');

    // Find the test founder user
    const founderUser = await User.findOne({ email: 'user@tasavur.com' });
    let startupsCreated = 0;
    let startupsSkipped = 0;

    for (const startupData of SAMPLE_STARTUPS) {
      const existing = await mongoose.model('Startup').findOne({ name: startupData.name });
      if (existing) {
        console.log(`   ⚠️  ${startupData.name} — already exists (skipped)`);
        startupsSkipped++;
        continue;
      }

      const startup = await mongoose.model('Startup').create({
        ...startupData,
        founder: founderUser?._id || null,
      });
      console.log(`   ✅ ${startupData.name} (${startupData.domain} / ${startupData.stage})`);
      startupsCreated++;
    }

    console.log(`\n   📊 Startups: ${startupsCreated} created, ${startupsSkipped} skipped\n`);

    // ── Summary ──
    const totalMentors = await Mentor.countDocuments();
    const totalStartups = await mongoose.model('Startup').countDocuments();

    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║                  SEED COMPLETE                    ║');
    console.log('╠═══════════════════════════════════════════════════╣');
    console.log(`║  Total Mentors in DB:   ${String(totalMentors).padStart(3)}                       ║`);
    console.log(`║  Total Startups in DB:  ${String(totalStartups).padStart(3)}                       ║`);
    console.log('╠═══════════════════════════════════════════════════╣');
    console.log('║                                                   ║');
    console.log('║  🧪 TEST THE AI MATCHING:                         ║');
    console.log('║                                                   ║');
    console.log('║  1. Login as:  user@tasavur.com / User@123        ║');
    console.log('║  2. Go to:     /mentor-request                    ║');
    console.log('║  3. Select:    "MediScan AI" startup              ║');
    console.log('║  4. Skills:    Machine Learning, Computer Vision   ║');
    console.log('║  5. Domain:    HealthTech                          ║');
    console.log('║  6. Submit →   See AI-ranked mentor matches!       ║');
    console.log('║                                                   ║');
    console.log('║  🔑 MENTOR LOGINS (all use Mentor@123):           ║');
    console.log('║     sarah.chen@tasavur.com       (AI/ML)          ║');
    console.log('║     priya.sharma@tasavur.com     (FinTech)        ║');
    console.log('║     fatima.rashid@tasavur.com    (Product/EdTech) ║');
    console.log('║     marcus.johnson@tasavur.com   (SaaS/CTO)      ║');
    console.log('║     david.kim@tasavur.com        (Fundraising)    ║');
    console.log('║     lisa.thompson@tasavur.com    (Sales/B2B)      ║');
    console.log('║     raj.patel@tasavur.com        (AgriTech)       ║');
    console.log('║     ahmed.hassan@tasavur.com     (Mobile Dev)     ║');
    console.log('║     elena.rod@tasavur.com        (IoT/Hardware)   ║');
    console.log('║     james.okafor@tasavur.com     (Growth)         ║');
    console.log('╚═══════════════════════════════════════════════════╝\n');

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding mentor data:', error.message);
    console.error(error);
    process.exit(1);
  }
}

seedMentorData();
