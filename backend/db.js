const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const db = new Database('shebuilds.db');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    role TEXT CHECK(role IN ('worker', 'employer')) NOT NULL,
    skills TEXT, -- JSON array
    safetyContacts TEXT, -- JSON array
    experience TEXT, -- JSON array
    trustScore INTEGER DEFAULT 50
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT CHECK(category IN ('tech', 'non-tech')) NOT NULL,
    isRemote INTEGER NOT NULL, -- 0 or 1
    employerId INTEGER NOT NULL,
    riskLevel TEXT NOT NULL, -- 'Low', 'Moderate', 'High'
    payRange TEXT,
    location TEXT,
    workingHours TEXT,
    verified INTEGER DEFAULT 0, -- 0 or 1
    FOREIGN KEY(employerId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jobId INTEGER NOT NULL,
    workerId INTEGER NOT NULL,
    status TEXT CHECK(status IN ('pending', 'active', 'completed', 'paid')) NOT NULL DEFAULT 'pending',
    checkIns TEXT, -- JSON array of timestamps
    FOREIGN KEY(jobId) REFERENCES jobs(id),
    FOREIGN KEY(workerId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    orderId INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT,
    authorId INTEGER NOT NULL,
    FOREIGN KEY(orderId) REFERENCES orders(id),
    FOREIGN KEY(authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS community_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    authorId INTEGER NOT NULL,
    content TEXT NOT NULL,
    type TEXT CHECK(type IN ('warning', 'positive', 'general')) NOT NULL DEFAULT 'general',
    createdAt TEXT NOT NULL,
    FOREIGN KEY(authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS job_insights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jobId INTEGER NOT NULL,
    authorId INTEGER NOT NULL,
    content TEXT NOT NULL,
    type TEXT CHECK(type IN ('warning', 'positive', 'tip')) NOT NULL DEFAULT 'tip',
    createdAt TEXT NOT NULL,
    FOREIGN KEY(jobId) REFERENCES jobs(id),
    FOREIGN KEY(authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS job_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jobId INTEGER NOT NULL,
    authorId INTEGER NOT NULL,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT,
    createdAt TEXT NOT NULL,
    FOREIGN KEY(jobId) REFERENCES jobs(id),
    FOREIGN KEY(authorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jobId INTEGER NOT NULL,
    senderId INTEGER NOT NULL,
    receiverId INTEGER NOT NULL,
    text TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY(jobId) REFERENCES jobs(id),
    FOREIGN KEY(senderId) REFERENCES users(id),
    FOREIGN KEY(receiverId) REFERENCES users(id)
  );
`);

// Seed data only on first run
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

if (userCount === 0) {
  console.log('Seeding database...');
  
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, passwordHash, role, skills, safetyContacts, experience, trustScore) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const insertJob = db.prepare(`
    INSERT INTO jobs (title, description, category, isRemote, employerId, riskLevel, payRange, location, workingHours, verified)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPost = db.prepare(`
    INSERT INTO community_posts (authorId, content, type, createdAt) VALUES (?, ?, ?, ?)
  `);

  const passwordHash = bcrypt.hashSync('password123', 10);

  // Seed Employers (8 employers with varying trust)
  const emp1 = insertUser.run('Sarah (Event Manager)', 'sarah@events.com', passwordHash, 'employer', '[]', '[]', '[]', 95);
  const emp2 = insertUser.run('Tech Startup Inc', 'hiring@techstartup.com', passwordHash, 'employer', '[]', '[]', '[]', 88);
  const emp3 = insertUser.run('Unknown Client', 'sketchy@unknown.com', passwordHash, 'employer', '[]', '[]', '[]', 40);
  const emp4 = insertUser.run('PixelPerfect Studios', 'jobs@pixelperfect.co', passwordHash, 'employer', '[]', '[]', '[]', 92);
  const emp5 = insertUser.run('EduBridge Academy', 'careers@edubridge.in', passwordHash, 'employer', '[]', '[]', '[]', 97);
  const emp6 = insertUser.run('QuickDrop Logistics', 'ops@quickdrop.com', passwordHash, 'employer', '[]', '[]', '[]', 65);
  const emp7 = insertUser.run('GreenLeaf Organic Cafe', 'hello@greenleaf.com', passwordHash, 'employer', '[]', '[]', '[]', 85);
  const emp8 = insertUser.run('CloudNine Solutions', 'hr@cloudnine.dev', passwordHash, 'employer', '[]', '[]', '[]', 91);

  // Seed a demo worker
  insertUser.run('Priya Sharma', 'priya@demo.com', bcrypt.hashSync('password', 10), 'worker',
    '["React", "Figma", "Photography"]', '["mom: +91-9876543210"]', '["2 yrs freelance design", "1 yr event photography"]', 72);

  // Seed Jobs (15 total — mix of tech and non-tech)
  insertJob.run('Event Coordinator Assistant', 'Help organize a corporate networking event. Manage guest lists, coordinate with vendors, and ensure smooth operations.', 'non-tech', 0, emp1.lastInsertRowid, 'Low', '₹800–1,200/day', 'Mumbai, Bandra', '10 AM – 6 PM', 1);
  insertJob.run('React Developer for Landing Page', 'Build a responsive landing page using React and TailwindCSS for our SaaS product launch.', 'tech', 1, emp2.lastInsertRowid, 'Low', '₹15,000–25,000', 'Remote', 'Flexible', 1);
  insertJob.run('Night Shift Flyer Distribution', 'Distribute promotional flyers in the downtown area between 8 PM and midnight.', 'non-tech', 0, emp3.lastInsertRowid, 'High', '₹500/night', 'Delhi, Connaught Place', '8 PM – 12 AM', 0);
  insertJob.run('Wedding Photographer', 'Capture candid and posed shots at a destination wedding. Must have own DSLR equipment.', 'non-tech', 0, emp4.lastInsertRowid, 'Low', '₹5,000–8,000/event', 'Goa, Calangute', '4 PM – 11 PM', 1);
  insertJob.run('Online Math Tutor (Grade 8–10)', 'Conduct online math tutoring sessions for students preparing for board exams. 3 sessions/week.', 'tech', 1, emp5.lastInsertRowid, 'Low', '₹600/hr', 'Remote', '5 PM – 7 PM', 1);
  insertJob.run('Late Night Delivery Runner', 'Pick up and deliver food orders from partner restaurants after 10 PM.', 'non-tech', 0, emp6.lastInsertRowid, 'High', '₹150/delivery', 'Bangalore, Koramangala', '10 PM – 2 AM', 0);
  insertJob.run('Freelance Logo & Brand Designer', 'Design a logo, color palette, and brand guidelines for an organic cafe rebrand.', 'tech', 1, emp7.lastInsertRowid, 'Low', '₹10,000–18,000', 'Remote', 'Flexible', 1);
  insertJob.run('Cafe Event Staff', 'Serve food and drinks during our weekend live music events. Must be comfortable in fast-paced settings.', 'non-tech', 0, emp7.lastInsertRowid, 'Moderate', '₹700/shift', 'Pune, Koregaon Park', '6 PM – 11 PM', 1);
  insertJob.run('Data Entry Operator (Part-time)', 'Enter product inventory data into our spreadsheet system. Work from home with flexible hours.', 'tech', 1, emp8.lastInsertRowid, 'Low', '₹8,000/month', 'Remote', 'Flexible', 1);
  insertJob.run('Social Media Content Creator', 'Create Instagram reels and posts for our fashion brand. 10 posts/month.', 'tech', 1, emp4.lastInsertRowid, 'Low', '₹12,000/month', 'Remote', 'Flexible', 1);
  insertJob.run('House Cleaning Service', 'Provide deep cleaning service for a 2BHK apartment. One-time gig.', 'non-tech', 0, emp3.lastInsertRowid, 'Moderate', '₹1,500/visit', 'Delhi, Vasant Kunj', '10 AM – 2 PM', 0);
  insertJob.run('Python Automation Script', 'Write a Python script to automate daily CSV report generation and email dispatch.', 'tech', 1, emp8.lastInsertRowid, 'Low', '₹5,000–8,000', 'Remote', 'Flexible', 1);
  insertJob.run('Kids Art Workshop Instructor', 'Conduct a weekend art workshop for kids aged 5–10 at our community center.', 'non-tech', 0, emp5.lastInsertRowid, 'Low', '₹2,000/session', 'Chennai, T Nagar', '10 AM – 1 PM', 1);
  insertJob.run('Warehouse Sorting (Night)', 'Sort packages at our fulfillment center during the night shift.', 'non-tech', 0, emp6.lastInsertRowid, 'High', '₹600/shift', 'Hyderabad, Shamshabad', '11 PM – 5 AM', 0);
  insertJob.run('UI/UX Research Intern', 'Conduct user interviews and create personas for our fintech app redesign.', 'tech', 1, emp2.lastInsertRowid, 'Low', '₹10,000/month', 'Remote', 'Flexible', 1);

  // Seed Community Posts (8 posts)
  insertPost.run(9, 'Completed the wedding photography gig in Goa — great experience! The team was super respectful and payment was instant.', 'positive', '2026-04-20T10:30:00Z');
  insertPost.run(9, '⚠️ Avoid late-night flyer distribution gigs in Connaught Place. I felt unsafe and the client was unresponsive after the job.', 'warning', '2026-04-21T14:00:00Z');
  insertPost.run(9, 'The EduBridge tutoring gig is amazing for anyone with teaching skills. Flexible hours and they always pay on time!', 'positive', '2026-04-22T09:15:00Z');
  insertPost.run(9, 'QuickDrop delivery — be careful with late night shifts. Area around Koramangala 5th Block has poor lighting.', 'warning', '2026-04-22T20:45:00Z');
  insertPost.run(9, 'Just finished my first React freelance project through SheBuilds. Got paid ₹20K and the whole process felt safe. 💜', 'positive', '2026-04-23T11:00:00Z');
  insertPost.run(9, 'Tip: Always do a check-in when you arrive at an on-site gig. It saved me once when a client was being difficult.', 'general', '2026-04-23T16:30:00Z');
  insertPost.run(9, '🚨 Client "Unknown Client" on the platform has a very low trust score for a reason. Didn\'t pay after event cleanup.', 'warning', '2026-04-24T08:00:00Z');
  insertPost.run(9, 'The GreenLeaf cafe event staff gig is fun! Great team, good tips, and Koregaon Park feels safe even at night.', 'positive', '2026-04-24T22:00:00Z');

  console.log('Database seeded successfully with 15 jobs, 8 employers, and 8 community posts.');
}

// Seed job insights safely if empty
const insightCount = db.prepare('SELECT COUNT(*) as count FROM job_insights').get().count;
if (insightCount === 0) {
  const insertJobInsight = db.prepare(`
    INSERT INTO job_insights (jobId, authorId, content, type, createdAt) VALUES (?, ?, ?, ?, ?)
  `);
  insertJobInsight.run(2, 9, "Client is responsive and the Figma designs were very clear.", "positive", "2026-04-20T10:00:00Z");
  insertJobInsight.run(2, 9, "Make sure to ask for the API endpoints upfront, they can be slow to provide them.", "tip", "2026-04-22T14:30:00Z");
  insertJobInsight.run(3, 9, "Area was poorly lit, avoid going alone if possible.", "warning", "2026-04-24T09:15:00Z");
  console.log('Seeded job insights.');
}

// Seed job reviews safely if empty
const reviewCount = db.prepare('SELECT COUNT(*) as count FROM job_reviews').get().count;
if (reviewCount === 0) {
  const insertJobReview = db.prepare(`
    INSERT INTO job_reviews (jobId, authorId, rating, comment, createdAt) VALUES (?, ?, ?, ?, ?)
  `);
  insertJobReview.run(2, 9, 5, "Felt safe, good experience. Client was very professional.", "2026-04-23T10:00:00Z");
  insertJobReview.run(2, 9, 4, "Great project, but payment was slightly delayed by a day.", "2026-04-24T14:30:00Z");
  insertJobReview.run(3, 9, 2, "Location was unsafe at night. Do not recommend the late shift.", "2026-04-25T09:15:00Z");
  console.log('Seeded job reviews.');
}

// Seed messages safely if empty
const messageCount = db.prepare('SELECT COUNT(*) as count FROM messages').get().count;
if (messageCount === 0) {
  const insertMessage = db.prepare(`
    INSERT INTO messages (jobId, senderId, receiverId, text, createdAt) VALUES (?, ?, ?, ?, ?)
  `);
  // Employer is ID 2 (for job 2) and Worker is ID 9
  insertMessage.run(2, 9, 2, "Hi, what are the exact timings for this gig?", "2026-04-24T09:00:00Z");
  insertMessage.run(2, 2, 9, "Hello! The timings are flexible, but we prefer 10 AM to 4 PM.", "2026-04-24T09:15:00Z");
  insertMessage.run(2, 9, 2, "Is it safe to travel back after 8PM?", "2026-04-24T09:16:00Z");
  console.log('Seeded messages.');
}

module.exports = db;
