// Sample members for the demo. "npm run seed" writes them to MongoDB, and the app
// reads them from there like any other account.
const photo = (id) => `https://images.unsplash.com/photo-${id}?w=300&q=80`;

export const members = [
  { username: 'Demo User', jobTitle: 'Full-stack Developer', company: 'Proxima Labs', location: 'Kathmandu, Nepal', description: 'I build web apps with MongoDB, Express, React and Node. Have a look around: like a post, answer a request or edit this profile.', skills: ['React', 'Node.js', 'MongoDB', 'Express'], job: '2 years', degree: 'BSc Computer Science' },
  { username: 'Kiran Shrestha', photo: '1534528741775-53994a69daeb', jobTitle: 'Product Designer', company: 'Himal Studio', location: 'Lalitpur, Nepal', description: 'Designing calm, useful interfaces.', skills: ['Figma', 'User Research', 'Prototyping'], job: '4 years', degree: 'BA Interaction Design' },
  { username: 'Alex Morgan', photo: '1539571696357-5a69c17a67c6', jobTitle: 'Frontend Developer', company: 'Brightside', location: 'London, UK', description: 'React, accessibility and too much coffee.', skills: ['React', 'TypeScript', 'CSS'], job: '3 years', degree: 'BSc Software Engineering' },
  { username: 'Sam Rivera', photo: '1507003211169-0a1dd7228f2d', jobTitle: 'Engineering Manager', company: 'Northwind', location: 'Madrid, Spain', description: 'Helping teams ship without burning out.', skills: ['Leadership', 'System Design', 'Mentoring'], job: '7 years', degree: 'MSc Computer Engineering' },
  { username: 'Robin Chen', photo: '1494790108377-be9c29b29330', jobTitle: 'Data Scientist', company: 'Quantly', location: 'Singapore', description: 'Turning messy data into clear decisions.', skills: ['Python', 'Machine Learning', 'SQL'], job: '5 years', degree: 'MSc Statistics' },
  { username: 'Jordan Patel', photo: '1500648767791-00dcc994a43e', jobTitle: 'DevOps Engineer', company: 'Cloudbase', location: 'Mumbai, India', description: 'If it can be automated, it should be.', skills: ['Docker', 'AWS', 'CI/CD'], job: '6 years', degree: 'BTech Information Technology' },
  { username: 'Noor Rahman', photo: '1544005313-94ddf0286df2', jobTitle: 'Marketing Lead', company: 'Brightside', location: 'Dubai, UAE', description: 'Stories, numbers and the link between them.', skills: ['SEO', 'Content Strategy', 'Analytics'], job: '5 years', degree: 'BBA Marketing' },
  { username: 'Suman Gurung', photo: '1506794778202-cad84cf45f1d', jobTitle: 'Mobile Developer', company: 'Trailhead Apps', location: 'Pokhara, Nepal', description: 'Building offline-first apps for the mountains.', skills: ['React Native', 'Kotlin', 'Firebase'], job: '3 years', degree: 'BE Computer Engineering' },
  { username: 'Taylor Brooks', photo: '1438761681033-6461ffad8d80', jobTitle: 'Technical Recruiter', company: 'HireWell', location: 'Toronto, Canada', description: 'I read every portfolio I am sent.', skills: ['Hiring', 'Interviewing', 'Employer Branding'], job: '8 years', degree: 'BA Psychology' },
  { username: 'Jamie Okafor', photo: '1472099645785-5658abf4ff4e', jobTitle: 'Security Analyst', company: 'Northwind', location: 'Lagos, Nigeria', description: 'Breaking things politely.', skills: ['Penetration Testing', 'OWASP', 'Networking'], job: '4 years', degree: 'BSc Cyber Security' },
  { username: 'Morgan Silva', photo: '1517841905240-472988babdf9', jobTitle: 'Backend Developer', company: 'Quantly', location: 'Lisbon, Portugal', description: 'APIs, queues and tidy schemas.', skills: ['Node.js', 'MongoDB', 'Redis'], job: '4 years', degree: 'BSc Informatics' },
  { username: 'Riley Novak', photo: '1519085360753-af0119f7cbe7', jobTitle: 'Startup Founder', company: 'Novak & Co', location: 'Prague, Czechia', description: 'Second-time founder, first-time gardener.', skills: ['Strategy', 'Fundraising', 'Product'], job: '9 years', degree: 'MBA' },
].map(({ photo: id, job, degree, ...member }) => ({
  ...member,
  email: `${member.username.toLowerCase().replace(/\W+/g, '.')}@demo.invalid`,
  profileImage: id && photo(id),
  experience: [{ id: '1', title: member.jobTitle, company: member.company, duration: job, description: '' }],
  education: [{ id: '1', degree, institution: 'State University', year: '2018' }],
}));

// likes and comment authors are positions in the list above. hoursAgo counts back from the moment of seeding.
export const posts = [
  { author: 8, hoursAgo: 2, content: 'Tip for junior developers: a deployed project with a clear README beats ten unfinished repositories.', likes: [0, 1, 2, 5, 10], comments: [[2, 'Wish I had known this three years ago.'], [0, 'Working on exactly this today.']] },
  { author: 0, hoursAgo: 5, content: 'Just finished building connection requests and notifications for my MERN project. Feedback welcome!', likes: [1, 2, 3, 8], comments: [[3, 'Nice work. How do you stop duplicate requests?'], [10, 'Clean. What does the schema look like?']] },
  { author: 1, hoursAgo: 9, content: 'Spent the morning removing buttons from a settings page. Nobody will notice, and that is the point.', likes: [2, 3, 6], comments: [[6, 'The best kind of redesign.']] },
  { author: 5, hoursAgo: 20, content: 'Our deploys went from 25 minutes to 4. The fix was caching dependencies and running tests in parallel.', likes: [3, 9, 10, 11], comments: [[10, 'Which cache did you use?']] },
  { author: 4, hoursAgo: 28, content: 'Reminder: always plot your data before you model it.', likes: [1, 10], comments: [] },
  { author: 7, hoursAgo: 46, content: 'Our trekking app now works fully offline. Tested it at 4,000 metres last weekend.', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&q=80', likes: [0, 1, 4, 5, 11], comments: [[1, 'The best test environment there is.']] },
  { author: 9, hoursAgo: 70, content: 'Please hash your passwords, limit your login attempts and never log request bodies.', likes: [0, 3, 5, 10], comments: [[0, 'Adding this to my checklist.']] },
  { author: 11, hoursAgo: 96, content: 'We are hiring our first two engineers. Remote friendly. Message me if you like small teams.', likes: [7, 8], comments: [[8, 'Happy to help you find people.']] },
];

// The demo user posted the first job, so there are applicants to look at.
export const jobs = [
  { postedBy: 0, daysAgo: 1, title: 'React Developer', company: 'Proxima Labs', location: 'Kathmandu, Nepal', type: 'Full-time', workplace: 'Hybrid', description: 'Build and improve the web app used by our members.\n\nYou know React and TypeScript, care about accessibility, and like working closely with design.', applicants: [[2, 'I have spent three years building React apps and would love to talk.'], [10, 'Mostly backend, but I am keen to move closer to the frontend.']] },
  { postedBy: 11, daysAgo: 2, title: 'Founding Engineer', company: 'Novak & Co', location: 'Prague, Czechia', type: 'Full-time', workplace: 'Remote', description: 'Join as one of our first two engineers.\n\nYou will choose the stack, talk to customers and ship every week.', applicants: [[5, 'Happy to own the infrastructure from day one.']] },
  { postedBy: 3, daysAgo: 3, title: 'Backend Engineer (Node.js)', company: 'Northwind', location: 'Madrid, Spain', type: 'Full-time', workplace: 'Hybrid', description: 'Design APIs that serve thousands of requests a second.\n\nExperience with MongoDB and queues is a plus.', applicants: [[10, '']] },
  { postedBy: 1, daysAgo: 5, title: 'UX Design Intern', company: 'Himal Studio', location: 'Lalitpur, Nepal', type: 'Internship', workplace: 'On-site', description: 'Three months of real product work with a small team.\n\nBring a portfolio with one project you are proud of.', applicants: [] },
  { postedBy: 9, daysAgo: 7, title: 'Security Consultant', company: 'Northwind', location: 'Lagos, Nigeria', type: 'Contract', workplace: 'Remote', description: 'A six-week review of our web platform, with a written report at the end.', applicants: [] },
  { postedBy: 6, daysAgo: 9, title: 'Content Writer', company: 'Brightside', location: 'Dubai, UAE', type: 'Part-time', workplace: 'Remote', description: 'Two articles a week about technology, written for people who do not work in it.', applicants: [] },
];

// Between the demo user and a connection. "me" marks messages the demo user sent.
export const messages = [
  { with: 2, minutesAgo: 190, text: 'Hey! Saw your post about the MERN project. How is it going?' },
  { with: 2, minutesAgo: 185, me: true, text: 'Really well, thanks. I just added live chat.' },
  { with: 2, minutesAgo: 182, text: 'Nice, is it Socket.IO?' },
  { with: 2, minutesAgo: 180, me: true, text: 'Yes. Typing indicators and read receipts work too.' },
  { with: 2, minutesAgo: 12, text: 'I would love to see how you handle the login for it.', unread: true },
  { with: 10, minutesAgo: 1500, me: true, text: 'Do you index the field you sort by?' },
  { with: 10, minutesAgo: 1440, text: 'Always. Sorting without an index gets slow fast.' },
];

export const connections = {
  accepted: [[0, 2], [1, 0], [0, 10], [2, 3], [3, 9], [4, 10], [5, 9], [6, 2], [7, 1], [8, 11]],
  pending: [[8, 0], [3, 0]], // requests waiting for the demo user to answer
};
