// All site content lives here, in English and Romanian side by side.
// Edit text here; the page is rebuilt from it on load.

export const profile = {
  name: 'Gelu Cojocariu',
  fullName: 'Gelu Valerică Cojocariu',
  initials: 'GC',
  email: 'cojocariu.gelu.valerica@gmail.com',
  /**
   * Left empty on purpose: this file is public (GitHub), so anything here is readable even if
   * it isn't displayed. Only fill it in if you want the number on the site, and set showPhone.
   */
  phone: '',
  showPhone: false,
  location: { en: 'Suceava, Romania', ro: 'Suceava, România' },
  /** First month as a full stack developer. The hero shows the exact time since then ("4 yrs 8 mos"), always current. */
  careerStart: '2022-04',
  /** Social profiles. Empty entries are hidden. Fill in your real URLs. */
  links: {
    linkedin: '',
    github: '',
    gitlab: '',
  },
  cv: { en: 'cv/Gelu-Cojocariu-CV-EN.pdf', ro: 'cv/Gelu-Cojocariu-CV-RO.pdf' },
  /** The rotating line under the name: plain job titles, no wordplay. */
  roles: {
    en: ['Full Stack Developer', '.NET / ASP.NET Core Developer', 'Backend & API Developer', 'Flutter Mobile Developer', 'SQL Server Developer'],
    ro: ['Full Stack Developer', 'Dezvoltator .NET / ASP.NET Core', 'Dezvoltator Backend și API', 'Dezvoltator mobil Flutter', 'Dezvoltator SQL Server'],
  },
  tagline: {
    en: 'I build web apps, APIs and mobile apps for public institutions with ASP.NET Core, SQL Server, Flutter and Docker, from the database all the way to the app store.',
    ro: 'Construiesc aplicații web, API-uri și aplicații mobile pentru instituții publice cu ASP.NET Core, SQL Server, Flutter și Docker, de la baza de date până în magazinul de aplicații.',
  },
  about: {
    en: [
      "I'm a Full Stack Developer building web applications, mobile apps and APIs for public institutions. The software I work on covers accounting, investments, procurement and management, and runs on-premise at many institutions.",
      'Before writing code full time, I worked in hardware and software support: cash registers, computers, CCTV and alarm systems, and training clients face to face. That taught me to understand quickly what people actually need and to fix problems on the spot.',
      'I hold a bachelor’s and a master’s degree in computer engineering from Ștefan cel Mare University of Suceava, and I spent a semester abroad with Erasmus+ in Częstochowa, Poland.',
    ],
    ro: [
      'Sunt Full Stack Developer și dezvolt aplicații web, aplicații mobile și API-uri pentru instituții publice. Aplicațiile la care lucrez acoperă contabilitate, investiții, achiziții și management și rulează on-premise la mai multe instituții.',
      'Înainte să scriu cod full time, am lucrat în suport tehnic hardware și software: case de marcat, calculatoare, sisteme de supraveghere video și alarme, plus instruirea clienților față în față. Așa am învățat să înțeleg rapid de ce are nevoie omul din fața mea și să rezolv problemele pe loc.',
      'Am absolvit licența și masterul în calculatoare la Universitatea „Ștefan cel Mare” din Suceava și am petrecut un semestru Erasmus+ la Częstochowa, în Polonia.',
    ],
  },
  values: [
    {
      icon: 'layers',
      title: { en: 'End to end', ro: 'Cap-coadă' },
      text: {
        en: 'From SQL Server schemas to Razor views, REST APIs and Flutter screens.',
        ro: 'De la schema SQL Server la view-uri Razor, API-uri REST și ecrane Flutter.',
      },
    },
    {
      icon: 'server',
      title: { en: 'Built to run anywhere', ro: 'Gândit să ruleze oriunde' },
      text: {
        en: 'Software installed at many institutions, shipped with Docker, IIS and GitLab CI/CD.',
        ro: 'Software instalat la multe instituții, livrat cu Docker, IIS și GitLab CI/CD.',
      },
    },
    {
      icon: 'users',
      title: { en: 'People first', ro: 'Oamenii pe primul loc' },
      text: {
        en: 'Years of face-to-face client support taught me to listen before I code.',
        ro: 'Anii de suport direct la client m-au învățat să ascult înainte să scriu cod.',
      },
    },
  ],
};

/** The skills tower, listed from the ground floor up. */
export const floors = [
  {
    id: 'foundations', icon: 'chip',
    title: { en: 'Foundations', ro: 'Fundații' },
    blurb: { en: 'Fundamentals from my internships.', ro: 'Fundamente din perioada stagiilor.' },
    items: ['C (embedded)', 'Java', 'Spring Boot', 'Microcontrollers', 'JWT'],
  },
  {
    id: 'data', icon: 'database',
    title: { en: 'Databases', ro: 'Baze de date' },
    blurb: { en: 'SQL that stays fast on large volumes.', ro: 'SQL rapid pe volume mari de date.' },
    items: ['SQL Server 2019 · 2022', 'T-SQL', 'Stored procedures', 'Views & triggers', 'OFFSET / FETCH paging', 'Query optimization', 'Data migration', 'Backup & restore'],
  },
  {
    id: 'backend', icon: 'code',
    title: { en: 'Backend · .NET', ro: 'Backend · .NET' },
    blurb: { en: 'APIs, business logic and security.', ro: 'API-uri, logică de business și securitate.' },
    items: ['C#', 'ASP.NET Core 6 · 8 · 10', 'MVC & Razor', 'REST APIs', 'EF Core', 'Dapper', 'LINQ', 'Identity', 'FluentValidation', 'Serilog', 'Background Services'],
  },
  {
    id: 'architecture', icon: 'layers',
    title: { en: 'Architecture', ro: 'Arhitectură' },
    blurb: { en: 'Structure that keeps big apps easy to change.', ro: 'Structură care ține aplicațiile ușor de schimbat.' },
    items: ['Clean Architecture', 'Vertical Slice', 'Layered architecture', 'Dependency Injection', 'DTOs & ViewModels', 'Audit trail'],
  },
  {
    id: 'frontend', icon: 'layout',
    title: { en: 'Frontend', ro: 'Frontend' },
    blurb: { en: 'Practical interfaces for data-heavy apps.', ro: 'Interfețe practice pentru aplicații cu multe date.' },
    items: ['HTML', 'CSS', 'JavaScript', 'jQuery', 'AJAX', 'Bootstrap', 'DataTables', 'Select2'],
  },
  {
    id: 'mobile', icon: 'phone',
    title: { en: 'Mobile', ro: 'Mobil' },
    blurb: { en: 'Live on Google Play and the App Store.', ro: 'Publicate în Google Play și App Store.' },
    items: ['Flutter', 'Dart', 'Riverpod', 'Dio', 'flutter_secure_storage', 'Android', 'iOS'],
  },
  {
    id: 'devops', icon: 'rocket',
    title: { en: 'DevOps & delivery', ro: 'DevOps și livrare' },
    blurb: { en: 'Build, containerization and deployment.', ro: 'Build, containerizare și deployment.' },
    items: ['Docker', 'Docker Compose', 'GitLab CI/CD', 'IIS', 'Linux', 'Windows Server', 'MinIO'],
  },
];

export const toolbox = ['Git', 'GitLab', 'SVN', 'Swagger', 'Postman', 'Bruno', 'Unit tests', 'Jira', 'RDLC Reports', 'EPPlus', 'GitHub Copilot', 'Claude'];

export const jobs = [
  {
    id: 'sdg', start: '2022-04', end: null,
    role: { en: 'Full Stack Developer', ro: 'Full Stack Developer' },
    company: 'SDG Infoprim',
    location: { en: 'Suceava, Romania', ro: 'Suceava, România' },
    summary: {
      en: 'Applications for public institutions (accounting, investments, procurement, management), used by many institutions and installed on-premise at each one. A team of 2–3 developers, with code review before every merge.',
      ro: 'Aplicații pentru instituții publice (contabilitate, investiții, achiziții, management), folosite de mai multe instituții și instalate local la fiecare dintre ele (on-premise). Echipă de 2–3 dezvoltatori, cu code review înaintea fiecărui merge.',
    },
    tech: ['C#', 'ASP.NET Core', 'SQL Server', 'Flutter', 'Docker', 'GitLab CI/CD'],
    projects: [
      {
        id: 'web', icon: 'layout',
        title: { en: 'Web app · ASP.NET Core 6 MVC', ro: 'Aplicație web · ASP.NET Core 6 MVC' },
        highlights: {
          en: [
            'Full stack development with Razor (Partial Views, Tag Helpers) and REST endpoints that load data through AJAX',
            'UI in HTML, CSS, Bootstrap and jQuery, with DataTables, Select2 and charts',
            'Data access with EF Core, Dapper and LINQ on SQL Server 2019; reports with RDLC',
            'Helped migrate from SVN to Git/GitLab and introduce EF Core migrations',
            'Deployment to IIS, manually and through batch scripts, per environment',
          ],
          ro: [
            'Dezvoltare full stack cu Razor (Partial Views, Tag Helpers) și endpoint-uri REST pentru încărcarea datelor prin AJAX',
            'Interfață în HTML, CSS, Bootstrap și jQuery, cu DataTables, Select2 și grafice',
            'Acces la date cu EF Core, Dapper și LINQ pe SQL Server 2019; rapoarte RDLC',
            'Participarea la migrarea de la SVN la Git/GitLab și la introducerea migrațiilor EF Core',
            'Deployment pe IIS, manual și prin scripturi batch, pe medii separate',
          ],
        },
        tech: ['Razor', 'jQuery', 'EF Core', 'Dapper', 'RDLC', 'IIS'],
      },
      {
        id: 'mobile', icon: 'phone',
        title: { en: 'Mobile app · Flutter', ro: 'Aplicație mobilă · Flutter' },
        highlights: {
          en: [
            'Built in Flutter/Dart with a colleague, following Clean Architecture',
            'Riverpod for state, Dio for HTTP, flutter_secure_storage for sign-in data',
            'Integrated with the web app’s REST API and adapted the workflows for mobile',
            'Published on Google Play and the App Store',
          ],
          ro: [
            'Dezvoltată în Flutter/Dart împreună cu un coleg, pe principiile Clean Architecture',
            'Riverpod pentru stare, Dio pentru HTTP, flutter_secure_storage pentru datele de autentificare',
            'Integrare cu API-ul REST al aplicației web și adaptarea fluxurilor pentru mobil',
            'Publicată în Google Play și App Store',
          ],
        },
        tech: ['Flutter', 'Dart', 'Riverpod', 'Dio', 'Android', 'iOS'],
      },
      {
        id: 'api', icon: 'server',
        title: { en: 'Backend APIs · .NET 8 & 10', ro: 'API-uri backend · .NET 8 și 10' },
        highlights: {
          en: [
            'Designed one project’s architecture from scratch: hybrid Clean / Vertical Slice for .NET Web APIs',
            'RESTful APIs with SQL Server 2022 and EF Core migrations',
            'Notification services running in the background (Background Services)',
            'Docker and Docker Compose; deployed to Linux and Windows through GitLab CI/CD',
          ],
          ro: [
            'Proiectarea de la zero a arhitecturii unui proiect: hibrid Clean / Vertical Slice pentru Web API-uri .NET',
            'API-uri RESTful cu SQL Server 2022 și migrații EF Core',
            'Servicii de notificări care rulează în fundal (Background Services)',
            'Docker și Docker Compose; deployment pe Linux și Windows prin GitLab CI/CD',
          ],
        },
        tech: ['Vertical Slice', 'SQL Server 2022', 'Docker', 'GitLab CI/CD'],
      },
      {
        id: 'db', icon: 'database',
        title: { en: 'Databases · SQL Server', ro: 'Baze de date · SQL Server' },
        highlights: {
          en: [
            'Views, functions, stored procedures and triggers',
            'Server-side paging and sorting in SQL (OFFSET / FETCH) for large data sets',
            'Query optimization',
            'Migrating data from legacy systems; backup and restore',
          ],
          ro: [
            'Views, funcții, proceduri stocate și triggere',
            'Paginare și sortare pe server în SQL (OFFSET / FETCH) pentru volume mari',
            'Optimizarea interogărilor',
            'Migrarea datelor din sisteme vechi; backup și restaurare',
          ],
        },
        tech: ['T-SQL', 'Stored procedures', 'Optimization'],
      },
      {
        id: 'practices', icon: 'wrench', wide: true,
        title: { en: 'Everyday practices', ro: 'Practici comune' },
        highlights: {
          en: [
            'Layered architecture (Controllers, Services, Repositories), Dependency Injection, DTOs and ViewModels',
            'Authentication and authorization with ASP.NET Core Identity, roles and permissions',
            'Custom middleware for auth, license checks and logging; global exception handling; Serilog',
            'Validation with Data Annotations (custom attributes too) and FluentValidation',
            'Audit trail (who changed what, and when); Excel import/export with EPPlus; documents on MinIO',
            'API docs and testing with Swagger, Postman and Bruno; unit tests; AI assistants (Copilot, Claude)',
          ],
          ro: [
            'Arhitectură stratificată (Controllers, Services, Repositories), Dependency Injection, DTO-uri și ViewModel-uri',
            'Autentificare și autorizare cu ASP.NET Core Identity, pe roluri și permisiuni',
            'Middleware personalizat pentru autentificare, licențe și logare; tratarea globală a excepțiilor; Serilog',
            'Validare cu Data Annotations (inclusiv atribute personalizate) și FluentValidation',
            'Audit trail (cine, ce și când); import/export Excel cu EPPlus; documente pe MinIO',
            'Documentarea și testarea API-urilor cu Swagger, Postman și Bruno; teste unitare; asistenți AI (Copilot, Claude)',
          ],
        },
        tech: ['Identity', 'Serilog', 'FluentValidation', 'EPPlus', 'MinIO', 'Swagger', 'Bruno'],
      },
    ],
  },
  {
    id: 'accept', start: '2020-02', end: '2021-09',
    role: { en: 'System Engineer', ro: 'Inginer de sistem' },
    company: 'Accept Software',
    location: { en: 'Botoșani, Romania', ro: 'Botoșani, România' },
    summary: {
      en: 'Responsible for the company’s services in the Botoșani area.',
      ro: 'Responsabil pentru suportul serviciilor companiei în zona Botoșani.',
    },
    highlights: {
      en: [
        'Hardware and software support for cash registers, computers, printers and peripherals',
        'Set up fiscal cash registers and registered them with ANAF, including the legal paperwork',
        'Installed and configured CCTV and alarm systems',
        'Sales, stock management and finding new clients through cold calling',
        'Trained clients on the company’s sales and accounting software',
      ],
      ro: [
        'Mentenanță hardware și software pentru case de marcat, calculatoare, imprimante și periferice',
        'Configurarea și fiscalizarea caselor de marcat la ANAF, inclusiv documentația legală',
        'Instalarea și configurarea sistemelor CCTV și de alarmă',
        'Vânzări, gestionarea stocurilor și prospectarea de clienți noi prin cold calling',
        'Instruirea clienților în aplicațiile de vânzare și contabilitate ale companiei',
      ],
    },
    takeaway: {
      en: 'Working directly with clients taught me to understand requirements quickly and solve problems on the spot.',
      ro: 'Contactul direct cu clienții m-a învățat să înțeleg rapid cerințele și să rezolv problemele pe loc.',
    },
    tech: ['Hardware', 'Networks', 'CCTV', 'Fiscal registers', 'Client training'],
  },
  {
    id: 'assist', start: '2019-08', end: '2019-09', internship: true,
    role: { en: 'Java Backend Intern', ro: 'Stagiar backend Java' },
    company: 'Assist Software',
    location: { en: 'Suceava, Romania', ro: 'Suceava, România' },
    summary: {
      en: 'One of 3 interns building a web app for finding movies and TV series, released or upcoming.',
      ro: 'Unul din cei 3 stagiari care au dezvoltat o aplicație web pentru căutarea filmelor și serialelor.',
    },
    highlights: {
      en: ['Owned the backend: a complete RESTful API in Java with Spring Boot', 'JWT security and user account management'],
      ro: ['Responsabil de backend: un API RESTful complet în Java cu Spring Boot', 'Securitate cu JWT și gestionarea conturilor de utilizator'],
    },
    tech: ['Java', 'Spring Boot', 'REST API', 'JWT'],
  },
  {
    id: 'arobs', start: '2018-04', end: '2018-05', internship: true,
    role: { en: 'Embedded Software Intern', ro: 'Stagiar software embedded' },
    company: 'AROBS Software',
    location: { en: 'Suceava, Romania', ro: 'Suceava, România' },
    summary: {
      en: 'First steps with microcontroller boards used in the automotive industry.',
      ro: 'Primii pași cu plăcile de dezvoltare folosite în industria automotive.',
    },
    highlights: {
      en: ['C programs: counters, buttons, temperature and humidity sensors', 'Flashed and tested them on real hardware'],
      ro: ['Programe în C: numărătoare, butoane, senzori de temperatură și umiditate', 'Încărcarea și testarea lor pe hardware real'],
    },
    tech: ['C', 'Embedded', 'Microcontrollers'],
  },
];

const usv = {
  school: { en: 'Ștefan cel Mare University of Suceava', ro: 'Universitatea „Ștefan cel Mare” din Suceava' },
  faculty: { en: 'Faculty of Electrical Engineering and Computer Science', ro: 'Facultatea de Inginerie Electrică și Știința Calculatoarelor' },
};

export const schools = [
  {
    id: 'msc', period: '2020 – 2022', icon: 'cap',
    badge: { en: 'Master’s degree', ro: 'Master' },
    degree: { en: 'Computer Science and Engineering', ro: 'Știința și Ingineria Calculatoarelor' },
    ...usv,
  },
  {
    id: 'erasmus', period: '10/2021 – 02/2022', icon: 'plane',
    badge: { en: 'Erasmus+', ro: 'Erasmus+' },
    degree: { en: 'Study exchange, autumn semester', ro: 'Stagiu de studiu, semestrul de toamnă' },
    school: { en: 'Częstochowa University of Technology', ro: 'Universitatea Tehnologică din Częstochowa' },
    faculty: { en: 'Suceava → Częstochowa, Poland · ≈ 625 km', ro: 'Suceava → Częstochowa, Polonia · ≈ 625 km' },
  },
  {
    id: 'bsc', period: '2015 – 2019', icon: 'cap',
    badge: { en: 'Bachelor’s degree', ro: 'Licență' },
    degree: { en: 'Computer Engineering (engineer’s degree)', ro: 'Calculatoare (diplomă de inginer)' },
    ...usv,
  },
];

export const volunteering = {
  org: 'AIESEC Suceava',
  period: '03/2016 – 07/2017',
  text: {
    en: 'Marketing and recruitment teams, then Vice President of Finance.',
    ro: 'Echipele de marketing și recrutare, apoi Vicepreședinte Finanțe.',
  },
};

export const spokenLanguages = [
  { name: { en: 'Romanian', ro: 'Română' }, level: { en: 'Native', ro: 'Limba maternă' }, value: 100 },
  { name: { en: 'English', ro: 'Engleză' }, level: { en: 'C1 · Advanced', ro: 'C1 · Avansat' }, value: 88 },
];

/** Interface text. Plain, professional wording: no wordplay (the robots' own lines live in crewTalk). */
export const ui = {
  nav: {
    about: { en: 'About', ro: 'Despre' },
    stack: { en: 'Skills', ro: 'Competențe' },
    experience: { en: 'Experience', ro: 'Experiență' },
    education: { en: 'Education', ro: 'Educație' },
    contact: { en: 'Contact', ro: 'Contact' },
    lang: { en: 'RO', ro: 'EN' },
    langTitle: { en: 'Citește în română', ro: 'Read in English' },
    skip: { en: 'Skip animation', ro: 'Sari peste animație' },
  },
  build: {
    idle: { en: 'scroll to load', ro: 'derulează pentru a încărca' },
    building: { en: 'loading:', ro: 'se încarcă:' },
    done: { en: 'page loaded', ro: 'pagină încărcată' },
    blocked: { en: 'loading paused', ro: 'încărcare în pauză' },
  },
  /** Section names shown in the status pill while that section loads. */
  sections: {
    hero: { en: 'Intro', ro: 'Introducere' },
    about: { en: 'About', ro: 'Despre' },
    stack: { en: 'Skills', ro: 'Competențe' },
    experience: { en: 'Experience', ro: 'Experiență' },
    education: { en: 'Education', ro: 'Educație' },
    contact: { en: 'Contact', ro: 'Contact' },
  },
  hero: {
    kicker: { en: 'Software developer · Suceava, Romania', ro: 'Dezvoltator software · Suceava, România' },
    hi: { en: "Hi, I'm", ro: 'Salut, sunt' },
    contact: { en: 'Get in touch', ro: 'Contactează-mă' },
    cv: { en: 'Download CV', ro: 'Descarcă CV' },
    scroll: { en: 'Scroll to continue', ro: 'Derulează pentru a continua' },
    stats: [
      // Value computed from profile.careerStart; the start month is added after the label.
      { key: 'career', label: { en: 'as a full stack developer · since', ro: 'ca full stack developer · din' } },
      { value: '3', label: { en: 'platforms: web, mobile, APIs', ro: 'platforme: web, mobil, API-uri' } },
      { value: '2', label: { en: 'degrees in computer engineering', ro: 'diplome în calculatoare' } },
      { value: '2', label: { en: 'app stores: Google Play & App Store', ro: 'magazine: Google Play și App Store' } },
    ],
    /** The terminal card: a factual skills summary. English in both languages on purpose (terminal output reads naturally in English). */
    log: ['$ profile --summary', '✓ Backend · C#, ASP.NET Core 6 / 8 / 10', '✓ Databases · SQL Server 2019 / 2022', '✓ Frontend · JavaScript, jQuery, Bootstrap', '✓ Mobile · Flutter, Dart', '✓ DevOps · Docker, GitLab CI/CD, IIS', '→ From database to app store'],
  },
  about: {
    kicker: { en: '01 · About me', ro: '01 · Despre mine' },
    title: { en: 'From hardware support to software architecture', ro: 'De la suport tehnic la arhitectură software' },
  },
  stack: {
    kicker: { en: '02 · Skills', ro: '02 · Competențe' },
    title: { en: 'Technical skills', ro: 'Competențe tehnice' },
    lead: { en: 'Grouped by layer, from fundamentals to deployment.', ro: 'Grupate pe niveluri, de la fundamente la deployment.' },
    roof: { en: 'FULL STACK', ro: 'FULL STACK' },
    level: { en: 'L', ro: 'N' },
    toolbox: { en: 'Tools', ro: 'Unelte' },
    toolboxText: { en: 'Used in day-to-day development.', ro: 'Folosite zilnic în dezvoltare.' },
    more: { en: 'more', ro: 'încă' },
  },
  experience: {
    kicker: { en: '03 · Experience', ro: '03 · Experiență' },
    title: { en: 'Work experience', ro: 'Experiență profesională' },
    present: { en: 'Present', ro: 'Prezent' },
    internship: { en: 'Internship', ro: 'Stagiu' },
    now: { en: 'Current role', ro: 'Rol actual' },
    takeaway: { en: 'Key takeaway', ro: 'Ce am învățat' },
  },
  education: {
    kicker: { en: '04 · Education', ro: '04 · Educație' },
    title: { en: 'Education', ro: 'Educație' },
    languages: { en: 'Languages', ro: 'Limbi străine' },
    volunteering: { en: 'Volunteering', ro: 'Voluntariat' },
    license: { en: 'Driving licence · category B', ro: 'Permis de conducere · categoria B' },
  },
  contact: {
    kicker: { en: '05 · Contact', ro: '05 · Contact' },
    title: { en: 'Get in touch', ro: 'Contact' },
    lead: {
      en: 'For job opportunities, projects or questions, send me an email and I will get back to you.',
      ro: 'Pentru oportunități de angajare, proiecte sau întrebări, trimite-mi un email și îți voi răspunde.',
    },
    write: { en: 'Send an email', ro: 'Trimite un email' },
    copy: { en: 'Copy', ro: 'Copiază' },
    copied: { en: 'Copied', ro: 'Copiat' },
    location: { en: 'Location', ro: 'Locație' },
    cv: { en: 'CV (PDF)', ro: 'CV (PDF)' },
    cvOther: { en: 'Romanian version', ro: 'Versiunea în engleză' },
    subject: { en: 'Contact from your website', ro: 'Mesaj de pe site-ul tău' },
  },
  footer: {
    crew: { en: 'Designed and built by', ro: 'Proiectat și dezvoltat de' },
    rebuild: { en: 'Replay animation', ro: 'Reia animația' },
    motionOn: { en: 'Animations: on', ro: 'Animații: pornite' },
    motionOff: { en: 'Animations: off', ro: 'Animații: oprite' },
    top: { en: 'Back to top', ro: 'Înapoi sus' },
  },
};

/** What the robots say. */
export const crewTalk = {
  names: ['Bolt', 'Rivet', 'Byte', 'Nut', 'Cache', 'Pixel', 'Sprocket'],
  sections: {
    hero: { en: 'Hard hats on! Building Gelu’s CV.', ro: 'Căștile pe cap! Construim CV-ul lui Gelu.' },
    about: { en: 'Pouring the foundation…', ro: 'Turnăm fundația…' },
    stack: { en: 'SQL Server goes at the bottom!', ro: 'SQL Server merge la bază!' },
    experience: { en: 'Bolting the career timeline…', ro: 'Montăm cronologia carierei…' },
    education: { en: 'Two degrees, coming up.', ro: 'Două diplome, imediat.' },
    contact: { en: 'Last step: ship it!', ro: 'Ultimul pas: livrarea!' },
  },
  landed: {
    en: ['Easy… easy…', 'Floor locked in.', 'Level up!', 'Bolted.', 'Perfect fit.'],
    ro: ['Ușor… ușor…', 'Etaj fixat.', 'Încă un nivel!', 'Prins în șuruburi.', 'Se potrivește perfect.'],
  },
  poke: {
    en: ['Beep boop. Hire Gelu?', 'I do corners. Mostly.', 'No bugs here. We checked.', 'Hey! I’m on the clock.', 'Merge request approved ✓', 'It’s static HTML. We just like the drama.', 'Have you tried scrolling?', 'Coffee break? Never.'],
    ro: ['Bip bup. Îl angajezi pe Gelu?', 'Eu fac colțurile. De obicei.', 'Fără bug-uri. Am verificat.', 'Hei! Sunt la program.', 'Merge request aprobat ✓', 'E HTML static. Ne place doar dramatismul.', 'Ai încercat să derulezi?', 'Pauză de cafea? Niciodată.'],
  },
  done: { en: 'Shipped! 🎉', ro: 'Livrat! 🎉' },
  dizzy: { en: 'Whoa… dizzy…', ro: 'Uau… amețesc…' },
  pokeAngry: {
    en: ['Not now!', 'I’m fuming here.', 'Poke me ONE more time…'],
    ro: ['Nu acum!', 'Fierb de nervi.', 'Mai împunge-mă O dată…'],
  },

  /* ---------- chaos: what happens when robots get in each other's way ---------- */
  pow: ['BONK!', 'CLANK!', 'THUD!', 'DOINK!'],
  hit: {
    en: ['Hey!', 'Watch it!', 'Ow!', 'Excuse YOU.', 'Lane discipline, please!', 'My paint!'],
    ro: ['Hei!', 'Atenție!', 'Au!', 'Pardon, poftim?!', 'Ține-ți banda!', 'Vopseaua mea!'],
  },
  furious: {
    en: ['That’s it!', 'I’m telling the foreman!', 'Grrr…', 'Unbelievable.'],
    ro: ['Gata, ajunge!', 'Îl chem pe șef!', 'Grrr…', 'Incredibil.'],
  },
  pester: {
    ask: {
      en: ['Whatcha doing?', 'Need a hand?', 'Can I try?', 'Ooh, shiny chip!'],
      ro: ['Ce faci acolo?', 'Te ajut?', 'Pot și eu?', 'Uau, ce chip frumos!'],
    },
    annoyed: {
      en: ['Do you mind?!', 'I’m WORKING here.', 'Shoo!', 'You’re in my light.'],
      ro: ['Se poate?!', 'Eu LUCREZ aici.', 'Șșșt, pleacă!', 'Îmi stai în lumină.'],
    },
    rude: {
      en: ['Rude!', 'Fine, be like that.', 'I was HELPING.'],
      ro: ['Nepoliticosule!', 'Bine, fie.', 'Dar te AJUTAM.'],
    },
  },
  argue: {
    en: [
      ['Tabs!', 'Spaces!'],
      ['That’s MY chip.', 'I saw it first!'],
      ['You painted outside the line.', 'It’s called style.'],
      ['Your rotor is in my face.', 'Your face is in my rotor!'],
      ['Who put you on this floor?', 'The foreman did!'],
      ['It works on my machine.', 'We’re ALL the same machine!'],
    ],
    ro: [
      ['Tab-uri!', 'Spații!'],
      ['Ăla e chip-ul MEU.', 'L-am văzut primul!'],
      ['Ai vopsit pe lângă.', 'Se numește stil.'],
      ['Elicea ta e în fața mea.', 'Fața ta e în elicea mea!'],
      ['Cine te-a pus pe etajul ăsta?', 'Șeful!'],
      ['Pe mașina mea merge.', 'Suntem TOȚI aceeași mașină!'],
    ],
  },
  escalate: {
    en: [['Oh yeah?!', 'YEAH!'], ['Say that again.', 'THAT AGAIN.'], ['Step outside.', 'We ARE outside!']],
    ro: [['A, da?!', 'DA!'], ['Mai zi o dată.', 'O DATĂ.'], ['Hai afară.', 'SUNTEM afară!']],
  },
  shove: { en: ['Hmph.', 'Take that!', 'Out of my way.'], ro: ['Hmf.', 'Na!', 'Fă-mi loc.'] },
  glitch: {
    en: ['Bzzt! 01001…', 'ERR_TOO_MUCH_COFFEE', 'Rebooting…', 'NullReferenceException?!'],
    ro: ['Bzzt! 01001…', 'ERR_PREA_MULTĂ_CAFEA', 'Repornesc…', 'NullReferenceException?!'],
  },
  fumble: { en: ['Oops!', 'Butterfingers!', 'Nobody saw that.'], ro: ['Ups!', 'Mâini de unt!', 'N-a văzut nimeni.'] },
  wake: { en: ['Rise and shine!', 'No sleeping on site!'], ro: ['Trezirea!', 'Nu se doarme pe șantier!'] },
  woken: { en: ['Huh?! I’m up!', 'Five more minutes…'], ro: ['Ce?! Sunt treaz!', 'Încă cinci minute…'] },
  zoom: { en: ['Wheee!', 'Zoomies!', 'Coming through!'], ro: ['Uiiii!', 'Fac ture!', 'Faceți loc!'] },
  chase: { en: ['Come here, you!', 'This is for earlier!'], ro: ['Vino încoace!', 'Asta e pentru mai devreme!'] },
};
