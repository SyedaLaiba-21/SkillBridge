// Seed content. Dates are relative so seeded opportunities are never already expired.
const days = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  d.setHours(23, 59, 59, 999)
  return d
}

export const mentors = [
  { name: 'Ahmed Khan', title: 'Frontend Developer', expertise: ['React', 'JavaScript', 'HTML', 'CSS'], experienceYears: 3, location: 'Peshawar, Pakistan', rating: 4.9, reviewCount: 48, bio: 'Frontend developer who loves teaching React and modern JavaScript. I help beginners build real projects and prepare for their first developer role.' },
  { name: 'Sara Ali', title: 'UI/UX Designer', expertise: ['Figma', 'UI Design', 'UX Research'], experienceYears: 4, location: 'Islamabad, Pakistan', rating: 4.8, reviewCount: 37, bio: 'Product designer focused on clean interfaces and user research. I can guide you from wireframes to polished prototypes.' },
  { name: 'Usman Malik', title: 'Python Developer', expertise: ['Python', 'Django', 'Data Analysis'], experienceYears: 2, location: 'Lahore, Pakistan', rating: 4.7, reviewCount: 22, bio: 'Python developer working on web backends and data scripts. Happy to help with fundamentals, Django and automation.' },
  { name: 'Ayesha Noor', title: 'Digital Marketing Specialist', expertise: ['SEO', 'Social Media', 'Content Marketing'], experienceYears: 5, location: 'Karachi, Pakistan', rating: 5.0, reviewCount: 61, bio: 'Marketing specialist with five years of experience running SEO and social campaigns for growing brands.' },
  { name: 'Hassan Raza', title: 'Graphic Designer', expertise: ['Photoshop', 'Illustrator', 'Branding'], experienceYears: 3, location: 'Peshawar, Pakistan', rating: 4.8, reviewCount: 29, bio: 'Brand and graphic designer. I mentor new designers on tools, portfolio building and freelance work.' },
  { name: 'Fatima Khan', title: 'Data Analyst', expertise: ['Excel', 'SQL', 'Power BI'], experienceYears: 4, location: 'Islamabad, Pakistan', rating: 4.9, reviewCount: 41, bio: 'Data analyst who turns messy spreadsheets into clear dashboards. I teach SQL, Excel and storytelling with data.' }
]

export const catalog = [
  { name: 'React Development', category: 'Development', level: 'Intermediate', mentorName: 'Ahmed Khan', description: 'Learn modern React, components, hooks and frontend development.' },
  { name: 'UI/UX Design', category: 'Design', level: 'Beginner', mentorName: 'Sara Ali', description: 'Learn user interface design, wireframes and user experience.' },
  { name: 'Python Programming', category: 'Development', level: 'Beginner', mentorName: 'Usman Malik', description: 'Understand Python fundamentals and practical programming.' },
  { name: 'Digital Marketing', category: 'Business', level: 'Intermediate', mentorName: 'Ayesha Noor', description: 'Explore SEO, social media marketing and digital campaigns.' },
  { name: 'Graphic Design', category: 'Design', level: 'Beginner', mentorName: 'Hassan Raza', description: 'Develop creative designs using modern design tools.' },
  { name: 'Data Analysis', category: 'Technology', level: 'Advanced', mentorName: 'Fatima Khan', description: 'Learn data analysis, visualization and interpretation.' },
  { name: 'Communication Skills', category: 'Personal Development', level: 'Beginner', mentorName: 'Ali Shah', description: 'Improve communication, confidence and presentation skills.' },
  { name: 'Web Development', category: 'Development', level: 'Intermediate', mentorName: 'Zain Ahmed', description: 'Learn HTML, CSS, JavaScript and responsive web design.' }
]

export const opportunities = [
  { title: 'Frontend Developer Intern', organization: 'Tech Solutions', type: 'Internship', location: 'Remote', duration: '3 months', description: 'Work with a development team to build responsive web applications.', deadline: days(15), tags: ['React', 'JavaScript', 'CSS'] },
  { title: 'E-Commerce Website Project', organization: 'Digital Creators', type: 'Project', location: 'Remote', duration: '2 months', description: 'Collaborate on an online shopping platform with modern features.', deadline: days(20), tags: ['React', 'Node.js', 'MongoDB'] },
  { title: 'UI/UX Design Internship', organization: 'Creative Studio', type: 'Internship', location: 'Islamabad, Pakistan', duration: '2 months', description: 'Assist in creating user-friendly interfaces and design prototypes.', deadline: days(10), tags: ['Figma', 'UI Design', 'Prototyping'] },
  { title: 'Student Collaboration Program', organization: 'Skill Community', type: 'Collaboration', location: 'Remote', duration: 'Flexible', description: 'Join other learners to develop practical projects and share knowledge.', deadline: days(25), tags: ['Teamwork', 'Learning', 'Projects'] },
  { title: 'Python Development Project', organization: 'Code Lab', type: 'Project', location: 'Remote', duration: '1 month', description: 'Help develop a Python application as part of a collaborative team.', deadline: days(18), tags: ['Python', 'Programming', 'Git'] },
  { title: 'Digital Marketing Intern', organization: 'Growth Agency', type: 'Internship', location: 'Remote', duration: '3 months', description: 'Learn campaign planning, content strategy and online marketing.', deadline: days(22), tags: ['SEO', 'Marketing', 'Content'] }
]
