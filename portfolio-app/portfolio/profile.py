"""Public copy shared by the site, local search and printable resume."""

jobs = [
    ("Jul 2026 – Present", "Communication & Outreach Executive", "Data Solution 360 Ltd.",
     "I interview intern, CL and CA candidates, manage training registrations and verify certificates. I supported reporting and certificate tracking automation with Google Sheets and Apps Script."),
    ("Jun – Jul 2026", "Program Manager", "Quantum School Bangladesh",
     "I scheduled bootcamp sessions and tracked enrollment, class records and mentor and student performance with the campus and marketing teams."),
    ("Dec 2025 – Jun 2026", "Financial Associate", "MetLife Bangladesh",
     "I communicated with 15 to 20 clients, prepared policy documents and coordinated onboarding."),
    ("Jun – Oct 2025", "Senior Associate Head of Events", "Skills Canvas",
     "I led a team of more than 20 people, coordinated volunteers and logistics, and increased participation by 30%."),
]

# Topic, anchor, context, title, public answer, project repository, search terms
stories = [
    ("HR & operations", "hiring", "Data Solution 360 · Recruitment", "Hiring at DIU Job Utsob",
     "At a busy job fair, the recruitment team needed to move applicants from CV collection to interviews on site. I collected 100+ CVs, coordinated 15 to 20 on-the-spot interviews and supported shortlisting.",
     "", "hr recruiting hiring interviews screening candidates administration"),
    ("HR & operations", "records", "Data Solution 360 · Administration", "Training records and certificates",
     "Training programs needed accurate records from registration through certificate verification. I managed registrations, kept program records and helped automate reporting and certificate tracking using Google Sheets and Apps Script.",
     "", "operations admin automation reporting registration"),
    ("AI & ML", "attrition", "Technical project · Python", "HR Insight AI",
     "Which employees might leave? I built a Python classification project to analyze employee attrition. The repository contains the model documentation and analysis.",
     "HR-Insight-AI", "machine learning ai ml data science turnover"),
    ("AI & ML", "captions", "Team project · Python and Streamlit", "InspiroAI",
     "The project explored how the language of a caption relates to its reach. I contributed to caption and emotion analysis and reach prediction using Python and Streamlit.",
     "InspiroAI", "social media text machine learning"),
    ("AI & ML", "research", "Research · ICIDA 2025 · arXiv", "TumorXAI",
     "Our research addressed brain tumor classification in MRI scans. I contributed to model analysis and documentation.",
     "", "paper publication medical"),
    ("Communication", "outreach", "Data Solution 360 · Outreach", "University outreach",
     "Students needed information about training opportunities. I coordinated university workshops and seminars, communicated with participants and supported outreach for the UNICEF-partnered Passport to Earning initiative.",
     "", "p2e communication learners"),
    ("Communication", "events", "Skills Canvas · Event leadership", "Growing event participation",
     "To bring more people into events, I led a 20+ member operations team and coordinated volunteer assignments and logistics. Participation increased by 30%.",
     "", "leadership team management"),
]

education = ("I completed a BSc in Computer Science & Engineering with a Data Science major at East West University in May 2026. "
             "In September 2026, I started an MSc in Artificial Intelligence & Machine Learning there.")
skills = "CV screening, shortlisting, interview coordination, documentation, reporting, stakeholder coordination, Excel, Google Workspace, Apps Script, Power BI, Python and Canva."
summary = "I help teams screen candidates, coordinate interviews and run training programs. I also use Python to explore HR questions like employee attrition."
impact = "I supported education and training outreach that drove 2,000+ learner enrollments."
linkedin = "https://www.linkedin.com/in/saifurrahman019/"
github = "https://github.com/saifur033"

survey_title = "Citizen Perception Survey Training in Cumilla"
survey_description = (
    "I delivered training in Cumilla on behalf of Solvers for the Bangladesh Bureau of Statistics’ "
    "Citizen Perception Survey (CPS). I used a projected mobile questionnaire to walk participants "
    "through the survey questions and response options."
)


def room_defaults():
    """CV content for rooms without published Studio records."""
    def entry(title, slug, **fields):
        return {"title": title, "id": slug, "slug": slug, "data": fields}

    return {
        "skill": [entry(skill, skill) for skill in skills.rstrip(".").replace(" and ", ", ").split(", ")],
        "career": [entry(role, org, period=date, organization=org, description=body)
                   for date, role, org, body in jobs] + [
            entry("Event Navigator", "skills-navigator", period="Jan – Jul 2025",
                  organization="Skills Canvas", type="Events",
                  description="Skills Canvas named me Best Performer of the Month in January 2025 and recognized the team I coordinated as Best Team in May 2025."),
            entry("Trainer · Citizen Perception Survey", "cps-trainer", period="February 2025",
                  organization="Solvers", type="Project assignment", description=survey_description)],
        "gallery": [
            entry("Skills Canvas · Event Navigator", "navigator-announcement", category="Campus leadership",
                  date="2025", caption="I joined the Skills Canvas Event Navigators team from East West University."),
            entry("Midpoint Matrix · Best Campus Ambassador", "mpm-poster", category="Recognition",
                  caption="Midpoint Matrix featured me in its Best Campus Ambassador announcement with a third-place badge."),
            entry("Skills Canvas · Best Team", "team", category="Recognition", date="May 2025",
                  caption="As Team Coordinator, I worked with students from East West University, the University of Chittagong and National University."),
            entry(survey_title, "cps-cumilla", category="Training", date="February 2025",
                          caption=survey_description,
                          image_alt="Participants facing a projected mobile screen during the Cumilla training session.")],
        "campus": [
            entry("KUET BitFest 2025", "kuet-bitfest", period="2025",
                  description="I represented East West University as a campus ambassador for BitFest 2025 at Khulna University of Engineering & Technology."),
            entry("English Carnival Bangladesh", "english-carnival",
                  description="I joined English Carnival Bangladesh as East West University’s campus ambassador. The Daily Star presented the event as an initiative of Edvoy."),
            entry("MpM Physics Showdown", "physics-showdown",
                  description="I served as CA Controller (Boys) for MpM Physics Showdown, representing East West University."),
            entry("Phitron", "phitron-ewu", period="2025",
                  description="I represented Phitron at East West University as a member of the Phitronista ’25 campus ambassador program."),
            entry("North South University Tech Fest", "nsu-tech-fest", period="2025",
                  description="I represented East West University as a campus ambassador for NSU Tech Fest 2025."),
            entry("Panacea Research Center", "panacea-ewu",
                  description="I served as Panacea Research Center’s campus ambassador at East West University."),
        ],
        "project": [entry(title, key, summary=body, category="Machine learning",
                          github=f"{github}/{repo}", technologies=context.split(" · ")[1])
                    for _, key, context, title, body, repo, _ in stories if repo],
        "publication": [entry("TumorXAI", "research", type="ICIDA · arXiv", year="2025",
                              abstract=stories[4][4])],
        "leadership": [
            entry("General Secretary", "secretary", period="Jan – Sep 2026",
                  organization="EWU Robotics Club", type="Panel leadership",
                  description="I led club operations, administrative planning and executive coordination."),
            entry("PR & Operations Coordinator", "coordinator", period="Jan 2025 – Jan 2026",
                  organization="EWU Robotics Club", type="Panel leadership",
                  description="On the sixth executive committee, I coordinated sponsor communication, event logistics and documentation."),
            entry("Associate Executive", "associate-executive", organization="EWU Robotics Club", type="Club role"),
        ],
        "activity": [
            entry("GUB Career Expo 2026", "gub", type="Data Solution 360 · Career event",
                  description="I attended GUB Career Expo 2026 as part of my campus outreach work with Data Solution 360."),
            entry("Weekly planning with campus leaders and ambassadors", "weekly", type="Data Solution 360 · Meeting",
                  description="I joined campus leaders and ambassadors to review progress, coordinate activities and plan the next week. I also took part in a guidance session for campus leaders."),
            entry("Passport to Earning with AIBA Career Club", "aiba", type="Data Solution 360 · Meeting",
                  description="We discussed how students could use the Passport to Earning learning pathway to develop career skills."),
            entry("AI and data skills with Army IBA Career Enhancement Club", "army-iba", type="Data Solution 360 · Meeting",
                  description="Our conversation focused on the growing demand for AI and data skills and how campus programs could help students prepare."),
            entry("Cyber Security Wing at UITS", "uits", type="Data Solution 360 · Meeting",
                  description="I joined a collaboration meeting with the Cyber Security Wing at the University of Information Technology and Sciences."),
            entry("Choosing AI workshop topics with GSTU Radio", "gstu", type="Data Solution 360 · Meeting",
                  description="We discussed which topics would be most useful to students, from using AI for research and everyday tasks to exploring careers in data analytics."),
            entry("International Standard University (ISU)", "isu", type="Data Solution 360 · Meeting",
                  description="I met with ISU to explore how Data Solution 360 could connect technology training with university education."),
            entry("Club partnerships at Rajshahi College", "rajshahi", type="Data Solution 360 · Meeting",
                  description="I joined an online meeting with Rajshahi College to review how student clubs could work with Data Solution 360."),
            entry("Student programs with Z. H. Sikder University Robotics Club", "sikder", type="Data Solution 360 · Meeting",
                  description="I joined the Robotics Club at Z. H. Sikder University of Science and Technology for a discussion about knowledge sharing and joint student programs."),
            entry("Meeting with the IEEE Computational Intelligence Society", "ieee-cis", type="Data Solution 360 · Meeting",
                  description="I took part in an online discussion with the IEEE Computational Intelligence Society about potential collaboration with Data Solution 360."),
            entry("Online collaboration meeting with Bangladesh University", "bangladesh-university", type="Data Solution 360 · Meeting",
                  description="I joined a virtual meeting between Bangladesh University and Data Solution 360 to explore ways to work together."),
            entry("Practical tasks for prospective interns", "intern-selection", type="Data Solution 360 · Recruitment",
                  description="I led an online session for P2E internship candidates. We discussed responsibilities and expectations, then I assigned practical tasks to assess how candidates applied their skills before final selection."),
            entry("University workshops and seminars", "universities", type="Data Solution 360 · Outreach",
                  description="I coordinated university workshops and seminars and communicated with participants."),
            entry("Passport to Earning", "p2e", type="Data Solution 360 · Program outreach",
                  description="I supported outreach for the UNICEF-partnered Passport to Earning initiative."),
            entry("DIU Job Utsob 2026", "diu", type="Data Solution 360 · Recruitment event",
                  description=stories[0][4]),
            entry("Skills Canvas", "events", type="Event operations", description=stories[6][4]),
        ],
        "certificate": [
            entry("Business Analytics with Power BI", "unbolt-analytics", issuer="Unbolt Academy",
                  issue_date="28 December 2024", category="Participation",
                  description="I participated in Unbolt Academy’s online masterclass on using Power BI for business analytics."),
            entry("Best Campus Ambassador", "mpm-robotics", issuer="Midpoint Matrix",
                  issue_date="25 October 2024", category="Award",
                  description="I won the Best Campus Ambassador award at the MpM National Robotics Quiz Carnival 2024."),
            entry("Event Navigator", "skills-navigator", issuer="Skills Canvas",
                  issue_date="October 2025", category="Appreciation",
                  description="Skills Canvas recognized my contributions as an Event Navigator from January to July 2025."),
            entry("Citizen Perception Survey · Trainer Attestation", "cps-attestation",
                  issuer="Bangladesh Bureau of Statistics · Cumilla", category="Trainer · February 2025",
                  description="The district coordinator confirmed that I delivered the training on behalf of Solvers and commended the digital materials and teaching methods."),
            entry("AI for HR & Admin Masterclass", "ai-hr-admin",
                  issuer="Data Solution 360", issue_date="3 October 2026", category="Participation"),
            entry("AI-Driven Professional: Skills for the Future of Work", "ai-future-work",
                  issuer="Data Solution 360", issue_date="10 November 2026", category="Webinar participation"),
            entry("AI & Data for Finance & Accounting Masterclass", "ai-finance",
                  issuer="Data Solution 360", issue_date="3 October 2026", category="Participation"),
            entry("Power BI for Business Intelligence Live Course – Batch 01", "power-bi-batch-01",
                  issuer="Interactive Cares", category="Completion"),
            entry("Campus Ambassador · Phitronista ’25", "phitronista-25",
                  issuer="Phitron", category="Recognition · 2025"),
            entry("ILC 1.0 | Know How Live Course", "ilc-know-how",
                  issuer="International Leadership Competition", category="Completion"),
            entry("ChatGPT for Daily Office Productivity", "chatgpt-office",
                  issuer="Academy of Open Learning", issue_date="October 2024", category="Webinar participation"),
            entry("Excel Essentials for Workplace Productivity", "p2e-excel",
                  issuer="Passport to Earning Bangladesh", issue_date="17 August 2026", category="Completion"),
            entry("Primary Aspects of Data Analysis (Excel & Power BI Modules)", "ds360-analysis",
                  issuer="Data Solution 360", category="Participation · 26–30 September 2024"),
        ],
        "crest": [
                  entry("Club Recognition", "ewurc-recognition", issuer="East West University Robotics Club",
                        description="After my term as PR and Operations Coordinator, the club recognized me during its collaboration with Data Solution 360."),
                  entry("Best Campus Ambassador", "mpm-robotics", issuer="Midpoint Matrix",
                        date="25 October 2024", description="MpM National Robotics Quiz Carnival 2024"),
                  entry("Best Performer of the Month", "skills-performer", issuer="Skills Canvas",
                        date="January 2025", description="Skills Canvas recognized my individual performance during my time as an Event Navigator."),
                  entry("Best Ambassador", "ambassador", issuer="TCL Global Bangladesh"),
                  entry("Team of the Month · 3 consecutive months", "team", issuer="Skills Canvas",
                        description="I coordinated the team that Skills Canvas named Best Team in May 2025.")],
    }
