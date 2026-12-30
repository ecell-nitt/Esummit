/* ------------------------------------------------------------------
   Everything you will want to edit lives in this file.
   Save it, refresh the page, done. No build step.
------------------------------------------------------------------- */
window.SITE = {
  // 2027 speakers. While this is empty the section shows the hall of pillars and faces (js/arcade.js).
  // Example: { name: 'Full name', role: 'Founder, Company', photo: 'assets/speakers/file.jpg' }
  guests: [],
  // Set to false to hide the whole 2027 lineup section until names are final.
  showLineup: true,

  // 2027 events, in the order they happen. They appear as boxes on the timeline.
  // While this is empty the timeline shows last year's competitions (below) instead.
  // Example: { day: 1, time: '10:00', name: 'Event name', about: 'One line about it.', pic: 'assets/events/file.jpg' }
  // pic is a wide picture (2:1) with its subject on the right; leave it out for a plain card.
  // Add team, where, prize, judged, what and rounds (see lastYear) and the card opens a pop-up with the details.
  events: [],

  // Real competitions from E-Summit ’26. Every detail is from its own page on Unstop.
  lastYear: {
    big: '’26', name: 'Nova Orbis', about: 'Last year’s summit, 6–8 March 2026',
    events: [
      { pic: 'assets/events/pitch-storm.jpg', kind: 'Pitching',    name: 'Pitch Storm',                     about: 'Teams pitched their startup ideas to investors and mentors.',
        team: '1 to 3 people', where: 'Online round, finale on campus',
        what: 'Put your startup idea in front of a panel of investors, mentors and industry leaders.',
        rounds: ['Send a pitch deck on Unstop: the problem, your solution, the business model and how it grows.', 'Shortlisted teams pitch live at NIT Trichy. You get 7 minutes, then 3 minutes of questions.'], judged: 'Feasibility, innovation and market potential' },
      { pic: 'assets/events/escape-vc.jpg', kind: 'Simulation',  name: 'Escape VC',                       about: 'Ten minutes to save a startup from losing control.',
        team: '1 to 3 people', where: 'On campus', prize: 'Worth ₹10,000+',
        what: 'You’re the founders of a startup that is about to lose control to its investors. Solve your way out before time runs out.',
        rounds: ['Every team gets 10 minutes. Clear one level to unlock the next, with puzzles on strategy, numbers and startups.'], judged: 'Levels cleared, accuracy and time' },
      { pic: 'assets/events/founders-war-room.jpg', kind: 'Strategy',    name: 'Founders War Room',               about: 'Sit in the CEO, CTO, CFO and CMO seats and revive a failing company.',
        team: '2 to 3 people', where: 'Online round, finale on campus',
        what: 'Find out why a company is failing, then bring it back as its CEO, CTO, CFO and CMO.',
        rounds: ['Divide the four roles and send a revival plan of up to 6 slides on Unstop.', 'Finalists present at NIT Trichy for 12 to 15 minutes, then answer questions for 5.'] },
      { pic: 'assets/events/ai-bubble.jpg', kind: 'AI case',     name: 'AI Bubble',                       about: 'A three-year plan for an AI company growing too fast.',
        team: '1 to 3 people', where: 'Online',
        what: 'You’re the consultants to Nexus AI, a company running out of money, energy and goodwill because it grew too fast.',
        rounds: ['Show where the bubble is and why the current plan can’t last, in 5 to 6 slides.', 'Build a 3-year plan that balances AI progress with cost, energy and society, in up to 10 slides.'] },
      { pic: 'assets/events/structural-resilience.jpg', kind: 'Operations',  name: 'Structural Resilience Challenge', about: 'Rebuild a consumer brand’s broken supply chain.',
        team: '1 to 3 people', where: 'Report on Unstop, then a second round',
        what: 'A fast-growing consumer brand can’t deliver any more. Redesign its supply chain so that it can.',
        rounds: ['Send a report of up to 10 pages: what broke, and the network you would build instead.', 'Go into a second round the day after reports close.'] },
      { pic: 'assets/events/brand-forge.jpg', kind: 'Design',      name: 'Brand Forge',                     about: 'One problem statement, one complete brand identity.',
        team: 'On your own', where: 'Online',
        what: 'Take one real-world problem statement and give it a complete brand identity.',
        rounds: ['One round. The problem statement comes out when the event goes live, and you submit your finished brand on Unstop.'] }
    ]
  },

  event: {
    start: '2027-02-05T09:00:00+05:30',   // 5 Feb, 9 am. Change the time once the schedule is out.
    end:   '2027-02-06T18:00:00+05:30',
    tentative: false,
    // Paste the HTTPS Unstop event URL when it opens.
    // Until then, registration shows a coming-soon dialog.
    registerUrl: ''
  },

  // Numbers from E-Cell. The flight path is drawn through them in this order; the last one is shown biggest.
  reach: [
    { value: 15,     suffix: '+', label: 'competitions', note: 'Pitching, strategy, design, AI and more' },
    { value: 5000,   suffix: '+', label: 'participants at E-Summit ’25', note: '' },
    { value: 100,    suffix: '+', label: 'colleges across the country', note: 'with students taking part' },
    { value: 200000, suffix: '+', label: 'impressions on Unstop', note: '' }
  ],

  // Every speaker gets the same card. photo: put the picture in assets/speakers
  // and write its path, e.g. photo: 'assets/speakers/yashish-dahiya.jpg'.
  // Square pictures fit best. Without a photo the card shows their initials.
  // The first four show straight away on a laptop, the first one on a phone; arrows bring the rest.
  speakers: [
    { name: 'Yashish Dahiya',         role: 'Co-founder, Policybazaar',                  year: '2024', photo: 'assets/speakers/yashish-dahiya.jpg' },
    { name: 'Satya Chakravarthy',     role: 'Co-founder, Agnikul Cosmos',                year: '2022–23', photo: 'assets/speakers/satya-chakravarthy.jpg' },
    { name: 'Ravi Garikipati',        role: 'Former CTO, Flipkart',                      year: '2020', photo: 'assets/speakers/ravi-garikipati.jpg' },
    { name: 'Shikhar Goel',           role: 'CTO, GeeksforGeeks',                        year: '2022–23', photo: 'assets/speakers/shikhar-goel.jpg' },
    { name: 'Sandeep Das',            role: 'Consultant and bestselling business author', year: '2022–23', photo: 'assets/speakers/sandeep-das.jpg' },
    { name: 'Vivek Atray',            role: 'Ex-IAS officer, author and TEDx speaker',   year: '2020', photo: 'assets/speakers/vivek-atray.jpg' },
    { name: 'Pratik Shah',            role: 'CEO, Specsmakers',                          year: '2022–23', photo: 'assets/speakers/pratik-shah.jpg' },
    { name: 'Apoorv Bajaj',           role: 'Executive President, Bajaj Corporation',    year: '2020', photo: 'assets/speakers/apoorv-bajaj.jpg' },
    { name: 'Navneet Misra',          role: 'Serial entrepreneur, NIT Trichy class of 2007', year: '2024', photo: 'assets/speakers/navneet-misra.jpg' },
    { name: 'Srinivasan Sundarrajan', role: 'Former Director, NIT Trichy',               year: '2020, 2024', photo: 'assets/speakers/srinivasan-sundarrajan.jpg' }
  ],

  // logo: put the file in assets/sponsors. tile: the colour behind it, for logos
  // that are not made for a white background. With no logo, the name is shown instead.
  sponsors: [
    { name: 'Gud Gum',               what: 'Sponsored the case competition, 2024',        logo: 'assets/sponsors/gud-gum.png', tile: '#01ac51' },
    { name: 'CEDI, NIT Trichy',      what: 'Co-sponsored E-Summit ’17',                   logo: 'assets/sponsors/cedi.png' },
    { name: 'Tezos',                 what: 'Blockchain and Web3 workshop, 2022–23',       logo: 'assets/sponsors/tezos.png', tile: '#4331f7' },
    { name: 'Campus Fund',           what: 'Pitchers hackathon partner, 2022–23',         logo: 'assets/sponsors/campus-fund.png' },
    { name: 'iCreate',               what: 'Pitchers hackathon partner, 2022–23',         logo: 'assets/sponsors/icreate.png' },
    { name: 'SCIEnT, NIT Trichy',    what: 'Co-organised E-Summit, 2022–23',              logo: 'assets/sponsors/scient.png', tile: '#1a1a1a' },
    { name: 'RECAL',                 what: 'Co-organised E-Summit ’18',                   logo: 'assets/sponsors/recal.png' },
    { name: 'Omidyar Network India', what: 'Pitchers hackathon partner, 2022–23',         logo: 'assets/sponsors/omidyar.png' },
    { name: 'Beej Network',          what: 'Startup fundraising workshop, 2022–23',       logo: 'assets/sponsors/beej.png' },
    { name: 'Netcon Technologies',   what: 'Case-study workshop, 2020',                   logo: 'assets/sponsors/netcon.png' },
    { name: 'YBlockchain',           what: 'Blockchain and Web3 workshop, 2022–23',       logo: 'assets/sponsors/yblockchain.png', tile: '#000' },
    { name: '10KSI',                 what: 'Pitchers hackathon partner, 2022–23',         logo: 'assets/sponsors/10ksi.png' }
  ],

  // Drop event photos into assets/photos and change src to the file name,
  // e.g. 'assets/photos/inauguration.jpg'. Set photosAreReal to true
  // once they are all real, and the small note under the strip goes away.
  photosAreReal: false,
  photos: [
    { src: 'assets/photos/guest-lectures.png',     caption: 'Guest lectures' },
    { src: 'assets/photos/workshops.jpg', caption: 'Workshops' },
    { src: 'assets/photos/opening-day.jpg',    caption: 'Opening day' },
    { src: 'assets/photos/summit-audience.png', caption: 'E-Summit audience' },
    { src: 'assets/photos/summit-group.png', caption: 'E-Summit group photograph' },
    { src: 'assets/photos/summit-panel.png', caption: 'E-Summit panel discussion' }
  ],

  // count: leave '' to show the link without a number.
  social: [
    { name: 'Instagram', handle: '@ecellnitt',       count: '4,356',   unit: 'followers', url: 'https://www.instagram.com/ecellnitt/' },
    { name: 'LinkedIn',  handle: 'ecellnitt',        count: '4,682',   unit: 'followers', url: 'https://www.linkedin.com/company/ecellnitt/' },
    { name: 'Facebook',  handle: 'ecell.nit.trichy', count: '10,000+', unit: 'followers', url: 'https://www.facebook.com/ecell.nit.trichy/' },
    { name: 'X',         handle: '@ecell_nitt',      count: '1,665',   unit: 'followers', url: 'https://twitter.com/ecell_nitt' },
    { name: 'YouTube',   handle: '@ECellNITTrichy',  count: '',        unit: '',          url: 'https://www.youtube.com/@ECellNITTrichy' }
  ]
};
