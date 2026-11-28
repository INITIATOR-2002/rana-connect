/* Fictional sample data for the Rana Connect demonstration.
   All names, businesses, numbers and posts are illustrative only. */
window.RC_SEED = function () {
  const now = Date.now();
  const H = 3600e3, D = 24 * H;

  const members = [
    { id: 'm1', name: 'Amit Rana', city: 'Bharuch', country: 'India', profession: 'Chemical Engineer', category: 'Engineering', company: 'Narmada Process Industries', education: 'B.E. Chemical', blood: 'B+', skills: ['Process safety', 'Plant operations'], verified: true, family: 4 },
    { id: 'm2', name: 'Priya Rana', city: 'Ahmedabad', country: 'India', profession: 'Software Engineer (Java)', category: 'IT', company: 'Sabarmati Tech Labs', education: 'B.Tech Computer', blood: 'O+', skills: ['Java', 'Spring Boot', 'Microservices'], verified: true, family: 3 },
    { id: 'm3', name: 'Rakesh Rana', city: 'Surat', country: 'India', profession: 'Textile Trader', category: 'Business', company: 'Rana Textiles', education: 'B.Com', blood: 'A+', skills: ['Wholesale', 'Export'], verified: true, family: 5 },
    { id: 'm4', name: 'Dr. Nisha Rana', city: 'Vadodara', country: 'India', profession: 'Doctor (MD Medicine)', category: 'Medical', company: 'HealthFirst Clinic', education: 'MBBS, MD', blood: 'AB+', skills: ['Internal medicine', 'NEET guidance'], verified: true, family: 4 },
    { id: 'm5', name: 'Kiran Rana', city: 'Ankleshwar', country: 'India', profession: 'Chartered Accountant', category: 'Finance', company: 'Kiran Rana & Associates', education: 'CA', blood: 'B-', skills: ['GST', 'Audit', 'Taxation'], verified: true, family: 4 },
    { id: 'm6', name: 'Hetal Rana', city: 'Navsari', country: 'India', profession: 'Teacher', category: 'Education', company: 'Government Secondary School', education: 'M.A., B.Ed.', blood: 'O-', skills: ['Mathematics', 'Counselling'], verified: true, family: 3 },
    { id: 'm7', name: 'Jignesh Rana', city: 'Bharuch', country: 'India', profession: 'Civil Contractor', category: 'Business', company: 'Jignesh Constructions', education: 'Diploma Civil', blood: 'A-', skills: ['Construction', 'Site management'], verified: false, family: 6 },
    { id: 'm8', name: 'Dhruv Rana', city: 'Surat', country: 'India', profession: 'Engineering Student', category: 'Student', company: 'B.Tech Computer, 3rd year', education: 'Pursuing B.Tech', blood: 'B+', skills: ['Python', 'Web development'], verified: true, family: 4 },
    { id: 'm9', name: 'Meera Rana', city: 'Vadodara', country: 'India', profession: 'Home Bakery Owner', category: 'Business', company: "Meera's Home Bakery", education: 'B.Sc. Home Science', blood: 'O+', skills: ['Baking', 'Custom cakes'], verified: true, family: 4 },
    { id: 'm10', name: 'Sanjay Rana', city: 'Toronto', country: 'Canada', profession: 'Senior Data Analyst', category: 'IT', company: 'Maple Analytics', education: 'M.S. Data Science', blood: 'A+', skills: ['SQL', 'Power BI', 'Study in Canada'], verified: true, family: 2 },
    { id: 'm11', name: 'Komal Rana', city: 'London', country: 'UK', profession: 'Registered Nurse', category: 'Medical', company: 'NHS Trust', education: 'B.Sc. Nursing', blood: 'B+', skills: ['Critical care', 'UK nursing pathway'], verified: true, family: 3 },
    { id: 'm12', name: 'Vipul Rana', city: 'Ankleshwar', country: 'India', profession: 'Mechanical Engineer', category: 'Engineering', company: 'Golden Corridor Engineering', education: 'B.E. Mechanical', blood: 'O+', skills: ['Maintenance', 'Fabrication'], verified: true, family: 4 },
    { id: 'm13', name: 'Bhavesh Rana', city: 'Rajkot', country: 'India', profession: 'Advocate', category: 'Legal', company: 'Rana Legal Chambers', education: 'LL.B.', blood: 'AB-', skills: ['Civil law', 'Property'], verified: true, family: 5 },
    { id: 'm14', name: 'Pooja Rana', city: 'Ahmedabad', country: 'India', profession: 'Fashion Designer', category: 'Business', company: 'Pooja Designer Studio', education: 'B.Des. (NIFT)', blood: 'A+', skills: ['Bridal wear', 'Boutique'], verified: true, family: 3 },
    { id: 'm15', name: 'Hardik Rana', city: 'Gandhinagar', country: 'India', profession: 'Startup Founder (AgriTech)', category: 'Business', company: 'KhetiMitra', education: 'MBA', blood: 'B+', skills: ['Startups', 'Fundraising', 'Agriculture'], verified: true, family: 3 },
    { id: 'm16', name: 'Ravi Rana', city: 'Bharuch', country: 'India', profession: 'Electrical Supplier', category: 'Business', company: 'Rana Electricals', education: 'Diploma Electrical', blood: 'O+', skills: ['Cables', 'Switchgear'], verified: true, family: 5 },
    { id: 'm17', name: 'Shruti Rana', city: 'Melbourne', country: 'Australia', profession: 'Master’s Student (IT)', category: 'Student', company: 'Monash University', education: 'Pursuing M.IT', blood: 'A-', skills: ['Study in Australia', 'Cloud'], verified: true, family: 4 },
    { id: 'm18', name: 'Nilesh Rana', city: 'Valsad', country: 'India', profession: 'Retired Principal', category: 'Education', company: 'Samaj Education Committee', education: 'M.Sc., M.Ed.', blood: 'B+', skills: ['Career counselling', 'Mentoring'], verified: true, family: 2 }
  ];

  const bazaar = [
    { id: 'b1', name: "Meera's Home Bakery", owner: 'Meera Rana', category: 'Food', city: 'Vadodara', desc: 'Eggless custom cakes, cookies and festive hampers made at home.', price: 'From ₹450', featured: true, premium: true },
    { id: 'b2', name: 'Rana Textiles', owner: 'Rakesh Rana', category: 'Fashion', city: 'Surat', desc: 'Wholesale sarees and dress materials. Bulk orders for retailers.', price: 'Wholesale', featured: true, premium: true },
    { id: 'b3', name: 'Pooja Designer Studio', owner: 'Pooja Rana', category: 'Fashion', city: 'Ahmedabad', desc: 'Bridal, festive and custom designer wear with fittings.', price: 'From ₹2,500', featured: false, premium: true },
    { id: 'b4', name: 'Rana Electricals', owner: 'Ravi Rana', category: 'Industrial', city: 'Bharuch', desc: 'Industrial cables, switchgear and panel accessories.', price: 'On quotation', featured: false, premium: false },
    { id: 'b5', name: 'Kiran Rana & Associates', owner: 'Kiran Rana', category: 'Services', city: 'Ankleshwar', desc: 'GST filing, audit, income tax returns and company registration.', price: 'From ₹999', featured: true, premium: true },
    { id: 'b6', name: 'Jignesh Constructions', owner: 'Jignesh Rana', category: 'Services', city: 'Bharuch', desc: 'Residential and industrial civil work, renovation and repairs.', price: 'On quotation', featured: false, premium: false },
    { id: 'b7', name: 'Annapurna Gruh Udyog', owner: 'Sushila Rana', category: 'Home business', city: 'Navsari', desc: 'Home-made khakhra, papad, pickles and festive snacks.', price: 'From ₹120', featured: true, premium: false },
    { id: 'b8', name: 'Rana Web Studio', owner: 'Priya Rana', category: 'Services', city: 'Ahmedabad', desc: 'Websites, mobile apps and digital marketing for small businesses.', price: 'From ₹7,999', featured: false, premium: false },
    { id: 'b9', name: 'Shree Dairy Products', owner: 'Mahesh Rana', category: 'Food', city: 'Valsad', desc: 'Pure ghee, paneer and fresh dairy products. Home delivery.', price: 'From ₹80', featured: false, premium: false },
    { id: 'b10', name: 'HealthFirst Clinic', owner: 'Dr. Nisha Rana', category: 'Health', city: 'Vadodara', desc: 'General physician consultation. Samaj members get a 10% discount.', price: 'Consultation', featured: false, premium: true }
  ];

  const vendors = [
    { id: 'v1', name: 'Rana Electricals', category: 'Electrical', city: 'Bharuch', products: 'Cables, MCB/MCCB, switchgear, lighting', rating: 4.7, verified: true },
    { id: 'v2', name: 'Golden Corridor Engineering', category: 'Fabrication', city: 'Ankleshwar', products: 'Pressure vessels, structural fabrication, piping', rating: 4.5, verified: true },
    { id: 'v3', name: 'Narmada Safety Solutions', category: 'Safety', city: 'Dahej', products: 'PPE kits, fire extinguishers, safety audits', rating: 4.6, verified: true },
    { id: 'v4', name: 'Shakti Pumps & Valves', category: 'Mechanical', city: 'Vadodara', products: 'Industrial pumps, valves, spares and servicing', rating: 4.3, verified: false },
    { id: 'v5', name: 'Rana Roadlines', category: 'Logistics', city: 'Surat', products: 'Full truck load, ODC transport, warehousing', rating: 4.4, verified: true },
    { id: 'v6', name: 'Gujarat Chem Traders', category: 'Chemicals', city: 'Ankleshwar', products: 'Solvents, intermediates, lab chemicals', rating: 4.2, verified: true },
    { id: 'v7', name: 'Precision Instruments Co.', category: 'Electrical', city: 'Ahmedabad', products: 'Flow meters, transmitters, calibration', rating: 4.8, verified: true },
    { id: 'v8', name: 'Jignesh Constructions', category: 'Fabrication', city: 'Bharuch', products: 'Industrial sheds, foundations, civil maintenance', rating: 4.1, verified: false }
  ];

  const requirements = [
    { id: 'r1', title: 'Authorised suppliers for industrial pumps', by: 'Amit Rana', company: 'Narmada Process Industries', city: 'Bharuch', category: 'Mechanical', qty: '12 units', deadline: '15 Dec 2026', quotes: 3, ts: now - 5 * H, desc: 'Centrifugal pumps, SS316, with service support in Bharuch and Ankleshwar.' },
    { id: 'r2', title: 'Annual PPE supply contract', by: 'Vipul Rana', company: 'Golden Corridor Engineering', city: 'Ankleshwar', category: 'Safety', qty: '250 workers', deadline: '20 Dec 2026', quotes: 5, ts: now - 1 * D, desc: 'Helmets, shoes, gloves and coveralls. Monthly delivery.' },
    { id: 'r3', title: 'Transport for ODC equipment', by: 'Rakesh Rana', company: 'Rana Textiles', city: 'Surat', category: 'Logistics', qty: '2 trips', deadline: '05 Dec 2026', quotes: 1, ts: now - 2 * D, desc: 'Surat to Dahej, machinery approx. 18 tonnes.' },
    { id: 'r4', title: 'Electrical panel wiring – new plant', by: 'Hardik Rana', company: 'KhetiMitra', city: 'Gandhinagar', category: 'Electrical', qty: '1 project', deadline: '30 Dec 2026', quotes: 2, ts: now - 3 * D, desc: 'LT panel wiring and cabling for a small processing unit.' }
  ];

  const jobs = [
    { id: 'j1', title: 'Java Developer (Spring Boot)', company: 'Sabarmati Tech Labs', city: 'Ahmedabad', type: 'Referral', exp: '2–4 years', salary: '₹6–10 LPA', postedBy: 'Priya Rana', ts: now - 3 * H, skills: ['Java', 'Spring Boot', 'SQL'] },
    { id: 'j2', title: 'Process Engineer', company: 'Narmada Process Industries', city: 'Dahej', type: 'Full-time', exp: '3+ years', salary: '₹5–8 LPA', postedBy: 'Amit Rana', ts: now - 1 * D, skills: ['Chemical', 'HAZOP'] },
    { id: 'j3', title: 'Accounts Assistant', company: 'Kiran Rana & Associates', city: 'Ankleshwar', type: 'Full-time', exp: 'Fresher', salary: '₹15–20k / month', postedBy: 'Kiran Rana', ts: now - 2 * D, skills: ['Tally', 'GST'] },
    { id: 'j4', title: 'Data Analyst Intern', company: 'Maple Analytics', city: 'Remote', type: 'Internship', exp: 'Students', salary: 'Stipend', postedBy: 'Sanjay Rana', ts: now - 2 * D, skills: ['Excel', 'SQL', 'Power BI'] },
    { id: 'j5', title: 'Civil Site Supervisor', company: 'Jignesh Constructions', city: 'Bharuch', type: 'Full-time', exp: '1–3 years', salary: '₹18–25k / month', postedBy: 'Jignesh Rana', ts: now - 4 * D, skills: ['AutoCAD', 'Site work'] },
    { id: 'j6', title: 'Sales Executive', company: 'Rana Textiles', city: 'Surat', type: 'Full-time', exp: '0–2 years', salary: '₹15k + incentive', postedBy: 'Rakesh Rana', ts: now - 5 * D, skills: ['Sales', 'Communication'] },
    { id: 'j7', title: 'Part-time Maths Tutor', company: 'Samaj Study Centre', city: 'Navsari', type: 'Part-time', exp: 'Graduates', salary: '₹6k / month', postedBy: 'Hetal Rana', ts: now - 6 * D, skills: ['Mathematics', 'Teaching'] }
  ];

  const scholarships = [
    { id: 's1', title: 'Rana Samaj Merit Scholarship', provider: 'Samaj Education Trust (proposed)', amount: '₹25,000', eligibility: '85%+ in Class 12 or graduation', deadline: '31 Jan 2027', seats: 20, kind: 'Merit' },
    { id: 's2', title: 'Higher Education Support', provider: 'Samaj Education Trust (proposed)', amount: '₹50,000', eligibility: 'Engineering / Medical students, family income under ₹3 lakh', deadline: '15 Feb 2027', seats: 10, kind: 'Need-based' },
    { id: 's3', title: 'Girls Education Encouragement', provider: 'Mahila Mandal (proposed)', amount: '₹15,000', eligibility: 'Girl students in any college course', deadline: '28 Feb 2027', seats: 25, kind: 'Girls' },
    { id: 's4', title: 'Study Abroad Assistance', provider: 'Global Rana Network (proposed)', amount: 'Up to ₹1,00,000 (interest-free)', eligibility: 'Admission letter from a recognised university', deadline: 'Open', seats: 5, kind: 'Abroad' },
    { id: 's5', title: 'Sports & Talent Award', provider: 'Yuva Mandal (proposed)', amount: '₹10,000', eligibility: 'District level and above achievement', deadline: '31 Mar 2027', seats: 15, kind: 'Talent' }
  ];

  const mentors = [
    { id: 'mt1', memberId: 'm2', name: 'Priya Rana', title: 'Software Engineer', city: 'Ahmedabad', topics: ['Software careers', 'Java', 'Interview prep'], sessions: 42, rating: 4.9, langs: 'Gujarati, English' },
    { id: 'mt2', memberId: 'm4', name: 'Dr. Nisha Rana', title: 'Doctor (MD)', city: 'Vadodara', topics: ['NEET preparation', 'Medical careers'], sessions: 31, rating: 4.8, langs: 'Gujarati, Hindi, English' },
    { id: 'mt3', memberId: 'm5', name: 'Kiran Rana', title: 'Chartered Accountant', city: 'Ankleshwar', topics: ['CA / Commerce', 'Business finance'], sessions: 27, rating: 4.7, langs: 'Gujarati, English' },
    { id: 'mt4', memberId: 'm10', name: 'Sanjay Rana', title: 'Senior Data Analyst', city: 'Toronto, Canada', topics: ['Study in Canada', 'Data careers'], sessions: 19, rating: 4.9, langs: 'Gujarati, English' },
    { id: 'mt5', memberId: 'm1', name: 'Amit Rana', title: 'Chemical Engineer', city: 'Bharuch', topics: ['Chemical engineering', 'Industry jobs'], sessions: 23, rating: 4.6, langs: 'Gujarati, English' },
    { id: 'mt6', memberId: 'm15', name: 'Hardik Rana', title: 'Startup Founder', city: 'Gandhinagar', topics: ['Starting a business', 'Startup funding'], sessions: 14, rating: 4.8, langs: 'Gujarati, Hindi, English' },
    { id: 'mt7', memberId: 'm18', name: 'Nilesh Rana', title: 'Retired Principal', city: 'Valsad', topics: ['After 10th / 12th', 'Choosing a stream'], sessions: 56, rating: 5.0, langs: 'Gujarati' }
  ];

  const posts = [
    { id: 'p1', author: 'Amit Rana', role: 'Chemical Engineer', category: 'Business', title: 'Looking for industrial suppliers', body: 'Require authorised suppliers for industrial equipment in Bharuch and Ankleshwar. Please share your company profile.', ts: now - 2 * H, helpful: 12, saved: false },
    { id: 'p2', author: 'Priya Rana', role: 'IT Professional', category: 'Jobs', title: 'Java Developer Opportunity', body: 'Looking for Java and Spring Boot developers with relevant experience. I can refer suitable candidates from our community.', ts: now - 4 * H, helpful: 24, saved: false },
    { id: 'p3', author: 'Dhruv Rana', role: 'Engineering Student', category: 'Education', title: 'Need career guidance', body: 'Looking for a mentor to understand higher education and software engineering opportunities after B.Tech.', ts: now - 7 * H, helpful: 9, saved: false },
    { id: 'p4', author: 'Rakesh Rana', role: 'Business Owner', category: 'Business', title: 'Website development required', body: 'Looking for an experienced website and digital marketing service provider for our textile business.', ts: now - 1 * D, helpful: 6, saved: false },
    { id: 'p5', author: 'Nilesh Rana', role: 'Community Volunteer', category: 'Social', title: 'Free weekend career guidance', body: 'Offering a free career guidance session for students after 12th standard every Sunday at the Samaj hall.', ts: now - 1 * D - 5 * H, helpful: 31, saved: false },
    { id: 'p6', author: 'Hetal Rana', role: 'Teacher', category: 'Social', title: 'B+ blood donor needed in Vadodara', body: 'A family member needs B+ blood for a planned surgery this week. Please contact if you can donate.', ts: now - 2 * D, helpful: 18, saved: false }
  ];

  const achievements = [
    { id: 'a1', name: 'Khushi Rana', city: 'Bharuch', category: 'Academic', title: '96% in Class 12 (Science)', desc: 'Secured first rank in her school in the board examination.', congrats: 64 },
    { id: 'a2', name: 'Dhruv Rana', city: 'Surat', category: 'Academic', title: 'Semester topper — 9.4 CGPA', desc: 'Top of the class in B.Tech Computer Engineering.', congrats: 38 },
    { id: 'a3', name: 'Arjun Rana', city: 'Navsari', category: 'Sports', title: 'State-level kabaddi gold medal', desc: 'Captained the district team to victory.', congrats: 52 },
    { id: 'a4', name: 'Sanjay Rana', city: 'Toronto', category: 'Professional', title: 'Promoted to Senior Data Analyst', desc: 'Now leads a team of five analysts in Canada.', congrats: 29 },
    { id: 'a5', name: 'Meera Rana', city: 'Vadodara', category: 'Business', title: 'Home bakery crosses 500 orders', desc: 'A home-based business growing through the community.', congrats: 45 },
    { id: 'a6', name: 'Hardik Rana', city: 'Gandhinagar', category: 'Business', title: 'Startup selected for incubation', desc: 'KhetiMitra selected in a state startup incubation programme.', congrats: 33 }
  ];

  const events = [
    { id: 'e1', title: 'Annual Student Felicitation', titleGu: 'વાર્ષિક વિદ્યાર્થી ઇનામ વિતરણ', date: '2026-11-29', time: '10:00 AM', place: 'Samaj Hall, Bharuch', desc: 'Felicitation of meritorious students and launch of the Rana Connect idea.', going: 214, rsvp: false },
    { id: 'e2', title: 'Career Guidance Seminar (after 12th)', titleGu: 'કારકિર્દી માર્ગદર્શન સેમિનાર (ધોરણ 12 પછી)', date: '2026-12-13', time: '4:00 PM', place: 'Samaj Hall, Ankleshwar', desc: 'Experts from engineering, medical, commerce and law.', going: 96, rsvp: false },
    { id: 'e3', title: 'Blood Donation Camp', titleGu: 'રક્તદાન શિબિર', date: '2026-12-27', time: '9:00 AM', place: 'Community Centre, Vadodara', desc: 'Organised with a local blood bank. Every donor receives a certificate.', going: 58, rsvp: false },
    { id: 'e4', title: 'Uttarayan Sneh Milan', titleGu: 'ઉત્તરાયણ સ્નેહ મિલન', date: '2027-01-14', time: '11:00 AM', place: 'Riverfront Ground, Surat', desc: 'Kite flying, lunch and family get-together.', going: 180, rsvp: false },
    { id: 'e5', title: 'Rana Business Meet 2027', titleGu: 'રાણા બિઝનેસ મીટ 2027', date: '2027-02-07', time: '5:00 PM', place: 'Convention Centre, Ahmedabad', desc: 'Networking for business owners, industrialists and startups.', going: 120, rsvp: false }
  ];

  const helpRequests = [
    { id: 'h1', type: 'Medical', title: 'Support for kidney treatment', city: 'Bharuch', need: '₹1,50,000', raised: 62, verified: true },
    { id: 'h2', type: 'Education', title: 'College fees for a nursing student', city: 'Navsari', need: '₹40,000', raised: 80, verified: true },
    { id: 'h3', type: 'Education', title: 'Books and laptop for a diploma student', city: 'Rajkot', need: '₹30,000', raised: 35, verified: true }
  ];

  const pending = [
    { id: 'q1', name: 'Jignesh Rana', type: 'Member', detail: 'Bharuch · Civil Contractor', ts: now - 3 * H,
      info: { phone: '98250 xxxxx', fatherName: 'Ramanbhai Rana', native: 'Rajpardi', city: 'Bharuch, India', profession: 'Civil Contractor', education: 'Diploma Civil', family: 6, blood: 'A-', reference: 'Ravi Rana, Bharuch' } },
    { id: 'q2', name: 'Shakti Pumps & Valves', type: 'Business', detail: 'Vadodara · Mechanical vendor', ts: now - 6 * H },
    { id: 'q3', name: 'Bhumi Rana', type: 'Member', detail: 'Surat · Student', ts: now - 1 * D,
      info: { phone: '99090 xxxxx', fatherName: 'Sureshbhai Rana', native: 'Mandvi', city: 'Surat, India', profession: 'Student (B.Com)', education: 'Pursuing B.Com', family: 4, blood: 'O+', reference: 'Rakesh Rana, Surat' } },
    { id: 'q4', name: 'Annual PPE supply contract', type: 'Requirement', detail: 'Posted by Vipul Rana', ts: now - 1 * D }
  ];

  /* Rana Matrimony — voluntary, privacy-first. Only first name + initial shown; no photos until interest is accepted. */
  const matrimony = [
    { id: 'mm1', name: 'Riya R.', gender: 'F', age: 24, height: "5'3\"", education: 'B.Pharm', profession: 'Pharmacist', city: 'Vadodara', country: 'India', about: 'Family-oriented, enjoys music and travelling.', managedBy: 'Parent', verified: true },
    { id: 'mm2', name: 'Kunal R.', gender: 'M', age: 27, height: "5'9\"", education: 'B.E. Computer', profession: 'Software Engineer', city: 'Ahmedabad', country: 'India', about: 'Works in a product company. Likes cricket and reading.', managedBy: 'Self', verified: true },
    { id: 'mm3', name: 'Pooja R.', gender: 'F', age: 27, height: "5'4\"", education: 'M.Com, CA Inter', profession: 'Accountant', city: 'Surat', country: 'India', about: 'Simple, values family traditions and career equally.', managedBy: 'Parent', verified: true },
    { id: 'mm4', name: 'Harsh R.', gender: 'M', age: 29, height: "5'10\"", education: 'MBBS, MS', profession: 'Doctor', city: 'Rajkot', country: 'India', about: 'Orthopaedic surgeon. Calm and caring.', managedBy: 'Parent', verified: true },
    { id: 'mm5', name: 'Nidhi R.', gender: 'F', age: 29, height: "5'5\"", education: 'M.S. Data Science', profession: 'Data Analyst', city: 'Toronto', country: 'Canada', about: 'Settled in Canada, close to family in Gujarat.', managedBy: 'Self', verified: true },
    { id: 'mm6', name: 'Yash R.', gender: 'M', age: 26, height: "5'8\"", education: 'Diploma Mechanical', profession: 'Family business (textiles)', city: 'Surat', country: 'India', about: 'Runs the family textile business.', managedBy: 'Parent', verified: true },
    { id: 'mm7', name: 'Krupa R.', gender: 'F', age: 23, height: "5'2\"", education: 'B.Ed.', profession: 'Teacher', city: 'Navsari', country: 'India', about: 'Loves teaching children and classical dance.', managedBy: 'Parent', verified: true },
    { id: 'mm8', name: 'Mihir R.', gender: 'M', age: 31, height: "5'11\"", education: 'MBA', profession: 'Bank Manager', city: 'Bharuch', country: 'India', about: 'Fond of trekking. Believes in mutual respect.', managedBy: 'Self', verified: true }
  ];

  // Extra details for the profile page. Portraits are illustrations (not photos of real people).
  const MAT_EXTRA = {
    mm1: { native: 'Jhagadia', familyType: 'Joint', familyDetails: 'Father: farmer; Mother: homemaker; 1 younger brother', expectations: 'Educated, kind and family-oriented; working in Gujarat preferred.', hobbies: 'Music, cooking, travel', diet: 'Vegetarian', photoVis: 'members' },
    mm2: { native: 'Rajpipla', familyType: 'Nuclear', familyDetails: 'Father: retired bank officer; Mother: teacher; 1 elder sister (married)', expectations: 'Graduate, understanding and respectful of both families.', hobbies: 'Cricket, reading, trekking', diet: 'Vegetarian', photoVis: 'members' },
    mm3: { native: 'Bardoli', familyType: 'Joint', familyDetails: 'Father: textile business; Mother: homemaker; 2 brothers', expectations: 'Settled professional with good values; open to Surat or Vadodara.', hobbies: 'Dance, yoga, painting', diet: 'Vegetarian', photoVis: 'interest' },
    mm4: { native: 'Gondal', familyType: 'Nuclear', familyDetails: 'Father: doctor; Mother: homemaker; 1 younger sister', expectations: 'Educated and caring; doctor or teacher preferred.', hobbies: 'Badminton, music', diet: 'Vegetarian', photoVis: 'members' },
    mm5: { native: 'Navsari', familyType: 'Nuclear', familyDetails: 'Father: engineer; Mother: homemaker; 1 brother in Toronto', expectations: 'Open to settling in Canada; respectful and supportive.', hobbies: 'Photography, hiking', diet: 'Eggetarian', photoVis: 'interest' },
    mm6: { native: 'Mandvi', familyType: 'Joint', familyDetails: 'Father and uncle run the family textile business; Mother: homemaker', expectations: 'Homely, cheerful and ready to live in a joint family.', hobbies: 'Kite flying, cricket', diet: 'Vegetarian', photoVis: 'members' },
    mm7: { native: 'Valsad', familyType: 'Joint', familyDetails: 'Father: school principal; Mother: homemaker; 1 sister', expectations: 'Educated, calm and family-oriented; government job welcome.', hobbies: 'Kathak, reading', diet: 'Vegetarian', photoVis: 'members' },
    mm8: { native: 'Ankleshwar', familyType: 'Nuclear', familyDetails: 'Father: business; Mother: teacher; no siblings', expectations: 'Independent, kind and positive; working woman welcome.', hobbies: 'Trekking, chess', diet: 'Vegetarian', photoVis: 'interest' }
  };
  matrimony.forEach((p) => Object.assign(p, {
    photo: 'images/matrimony/' + p.id + '.svg', maritalStatus: 'Never married', contact: 'Contact through the Samaj office (sample profile)'
  }, MAT_EXTRA[p.id] || {}));

  const news = [
    { id: 'n1', category: 'Notice', title: 'Rana Connect demo unveiled at the Annual Student Felicitation', titleGu: 'વાર્ષિક વિદ્યાર્થી ઇનામ વિતરણમાં રાણા કનેક્ટ ડેમો રજૂ', body: 'Members are invited to try the demo and share suggestions with the committee.', date: '2026-11-29', by: 'Samaj Committee', pinned: true },
    { id: 'n2', category: 'Committee', title: 'Executive committee meeting on 7 December', titleGu: '7 ડિસેમ્બરે કારોબારી સમિતિની બેઠક', body: 'Agenda: digital platform proposal, scholarship fund and annual calendar. Samaj Hall, Bharuch, 5:00 PM.', date: '2026-11-27', by: 'Secretary', pinned: false },
    { id: 'n3', category: 'Notice', title: 'Scholarship applications open till 31 January 2027', titleGu: 'શિષ્યવૃત્તિ અરજી 31 જાન્યુઆરી 2027 સુધી', body: 'Students can apply from Education Connect. Keep mark sheets and income certificate ready.', date: '2026-11-25', by: 'Education Committee', pinned: false },
    { id: 'n4', category: 'Congratulations', title: 'Congratulations to all students felicitated this year', titleGu: 'આ વર્ષે સન્માનિત તમામ વિદ્યાર્થીઓને અભિનંદન', body: 'The Samaj is proud of every student. See their achievements in Rana Talent.', date: '2026-11-24', by: 'Samaj Committee', pinned: false },
    { id: 'n5', category: 'Community', title: 'Volunteers needed for the blood donation camp', titleGu: 'રક્તદાન શિબિર માટે સ્વયંસેવકોની જરૂર', body: 'Register your name with the Yuva Mandal for the camp on 27 December in Vadodara.', date: '2026-11-22', by: 'Yuva Mandal', pinned: false }
  ];

  const startups = [
    { id: 'st1', name: 'KhetiMitra', founder: 'Hardik Rana', city: 'Gandhinagar', sector: 'AgriTech', stage: 'Early revenue', pitch: 'Soil testing and crop advice for small farmers, in Gujarati, on WhatsApp.', needs: ['Investor', 'Pilot customers'], interested: 14 },
    { id: 'st2', name: 'GharSe Tiffin', founder: 'Nirali Rana', city: 'Ahmedabad', sector: 'Food', stage: 'Prototype', pitch: 'A network of home chefs delivering healthy home-cooked tiffins to students and professionals.', needs: ['Co-founder (tech)', 'Mentor'], interested: 9 },
    { id: 'st3', name: 'SkillSetu', founder: 'Dhruv Rana', city: 'Surat', sector: 'EdTech', stage: 'Idea', pitch: 'Coding lessons in Gujarati for school students in villages and small towns.', needs: ['Mentor', 'Co-founder'], interested: 11 },
    { id: 'st4', name: 'SafeShift', founder: 'Vipul Rana', city: 'Ankleshwar', sector: 'Industrial safety', stage: 'Prototype', pitch: 'A mobile app for permit-to-work and daily safety checklists in chemical plants.', needs: ['Pilot customers', 'Investor'], interested: 7 }
  ];

  const doctors = [
    { id: 'd1', name: 'Dr. Nisha Rana', specialty: 'General Physician', city: 'Vadodara', clinic: 'HealthFirst Clinic', timing: 'Mon–Sat, 10 AM–1 PM', offer: '10% off for members' },
    { id: 'd2', name: 'Dr. Mehul Rana', specialty: 'Paediatrician', city: 'Bharuch', clinic: 'Balaji Children’s Clinic', timing: 'Mon–Sat, 5–8 PM', offer: 'Free first consultation for students' },
    { id: 'd3', name: 'Dr. Kavita Rana', specialty: 'Gynaecologist', city: 'Surat', clinic: 'Matruchhaya Hospital', timing: 'Mon–Fri, 11 AM–2 PM', offer: '' },
    { id: 'd4', name: 'Dr. Ankit Rana', specialty: 'Orthopaedic Surgeon', city: 'Ahmedabad', clinic: 'Movewell Ortho Centre', timing: 'Tue–Sun, 6–9 PM', offer: '' },
    { id: 'd5', name: 'Dr. Sejal Rana', specialty: 'Dentist', city: 'Ankleshwar', clinic: 'Smile Dental Studio', timing: 'Mon–Sat, 9 AM–1 PM', offer: 'Free check-up at Samaj camps' },
    { id: 'd6', name: 'Dr. Paresh Rana', specialty: 'Ayurveda', city: 'Navsari', clinic: 'Arogya Ayurveda', timing: 'Mon–Sat, 4–7 PM', offer: '' }
  ];

  const healthCamps = [
    { id: 'hc1', title: 'Diabetes & BP screening camp', titleGu: 'ડાયાબિટીસ અને બીપી તપાસ શિબિર', date: '2026-12-20', place: 'Samaj Hall, Ankleshwar', registered: 46, rsvp: false },
    { id: 'hc2', title: 'Free eye check-up camp', titleGu: 'નિઃશુલ્ક આંખ તપાસ શિબિર', date: '2027-01-10', place: 'Community Centre, Navsari', registered: 31, rsvp: false }
  ];

  return {
    v: 1,
    me: null,
    members, bazaar, vendors, requirements, jobs, scholarships, mentors, posts,
    achievements, events, helpRequests, pending,
    matrimony, news, startups, doctors, healthCamps,
    bookings: [], applications: [], enquiries: 0, congratulated: {},
    matInterest: {}, matShort: {}, myMat: null, ideaInterest: {}
  };
};
