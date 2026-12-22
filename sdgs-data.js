// Research Guide content: the 17 UN Sustainable Development Goals, each with two
// ready-to-debate conference subtopics and the three countries most relevant to each.
const SDGS = [
  { num: 1, title: "No Poverty", color: "#E5243B",
    blurb: "Ending poverty in all its forms everywhere.",
    subtopics: [
      { title: "Universal Basic Income Pilots",
        summary: "Whether direct, unconditional cash transfers should be scaled from pilot programs into permanent national policy as a front-line tool against extreme poverty.",
        countries: [
          { flag: "🇰🇪", name: "Kenya", case: "Site of the largest long-running UBI trial in the world, run by GiveDirectly across hundreds of villages — real evidence either side can cite." },
          { flag: "🇫🇮", name: "Finland", case: "Ran a national two-year UBI pilot (2017–18) for unemployed citizens, testing the policy in a developed welfare state rather than a developing one." },
          { flag: "🇧🇷", name: "Brazil", case: "Built Bolsa Família, one of the world's largest conditional cash-transfer programs, raising the question of conditions versus no-strings-attached cash." },
        ] },
      { title: "Debt Relief for the Least Developed Countries",
        summary: "Whether multilateral lenders and bondholders should expand debt forgiveness for low-income countries where debt service now outpaces spending on health or education.",
        countries: [
          { flag: "🇿🇲", name: "Zambia", case: "Defaulted on its sovereign debt in 2020 and became a test case for the G20's Common Framework on debt restructuring." },
          { flag: "🇵🇰", name: "Pakistan", case: "Repeatedly returns to IMF bailouts, raising questions about whether relief or austerity conditions best serve recovery." },
          { flag: "🇩🇪", name: "Germany", case: "A major bilateral creditor and Paris Club member, balancing debt relief against its own taxpayers' exposure." },
        ] },
    ] },

  { num: 2, title: "Zero Hunger", color: "#DDA63A",
    blurb: "Ending hunger, achieving food security and improved nutrition.",
    subtopics: [
      { title: "Famine Early-Warning and Response in Conflict Zones",
        summary: "How the international system should fund and authorize food-aid delivery when famine risk is driven by active armed conflict rather than drought alone.",
        countries: [
          { flag: "🇸🇴", name: "Somalia", case: "Recurring famine risk compounded by Al-Shabaab's control of distribution routes in affected regions." },
          { flag: "🇾🇪", name: "Yemen", case: "The world's largest ongoing humanitarian crisis, with food access tied directly to the civil war's front lines." },
          { flag: "🇺🇸", name: "United States", case: "The single largest donor to the UN World Food Programme, giving it outsized leverage over how aid conditions are set." },
        ] },
      { title: "Industrial Agriculture vs. Smallholder Farming Subsidies",
        summary: "Whether national farm policy should subsidize large-scale export agribusiness or the smallholder farms that still feed most of the developing world.",
        countries: [
          { flag: "🇮🇳", name: "India", case: "Home to the largest population of smallholder farmers on earth, and the site of major farm-subsidy protests in recent years." },
          { flag: "🇧🇷", name: "Brazil", case: "An agribusiness export powerhouse whose soy and beef sectors compete directly with smallholder land use." },
          { flag: "🇳🇱", name: "Netherlands", case: "A small country that became the world's second-largest food exporter through high-tech intensive farming, not land area." },
        ] },
    ] },

  { num: 3, title: "Good Health and Well-Being", color: "#4C9F38",
    blurb: "Ensuring healthy lives and promoting well-being for all.",
    subtopics: [
      { title: "Equitable Access to Vaccines in the Next Pandemic",
        summary: "Whether vaccine intellectual property should be waived and manufacturing decentralized before — not after — the next pandemic, learning from COVID-19's unequal rollout.",
        countries: [
          { flag: "🇿🇦", name: "South Africa", case: "Hosts an mRNA technology-transfer hub built specifically so the next vaccine isn't licensed only to wealthy countries first." },
          { flag: "🇮🇳", name: "India", case: "Home to the Serum Institute, the world's largest vaccine manufacturer by volume, central to any global supply plan." },
          { flag: "🇺🇸", name: "United States", case: "Holds much of the foundational mRNA patent portfolio, putting it at the center of any IP-waiver debate." },
        ] },
      { title: "Mental Health Infrastructure in Low-Income Health Systems",
        summary: "How health systems with few psychiatrists can still build real mental health care, rather than treating it as a developed-world luxury.",
        countries: [
          { flag: "🇷🇼", name: "Rwanda", case: "Pioneered a community mental-health-worker model that treats far more patients per psychiatrist than conventional systems." },
          { flag: "🇬🇧", name: "United Kingdom", case: "A fully developed health system still facing a well-documented mental health care capacity crisis in its own NHS." },
          { flag: "🇬🇭", name: "Ghana", case: "Mid-reform on moving mental health care out of long-stay institutions and into community settings." },
        ] },
    ] },

  { num: 4, title: "Quality Education", color: "#C5192D",
    blurb: "Ensuring inclusive and equitable quality education for all.",
    subtopics: [
      { title: "Bridging the Digital Divide in Education",
        summary: "Who should pay to connect the last unconnected classrooms — infrastructure, financing, teacher training, and the children still left offline.",
        countries: [
          { flag: "🇪🇪", name: "Estonia", case: "Built a fully digital national e-schooling system and open-sources parts of the stack for other countries to adopt." },
          { flag: "🇰🇪", name: "Kenya", case: "Argues financing should arrive as grants, not debt, since most rural schools still lack reliable connectivity." },
          { flag: "🇮🇳", name: "India", case: "Runs a digital public infrastructure model reaching hundreds of millions of learners, built as a public good rather than a private product." },
        ] },
      { title: "Girls' Education in Conflict and Displacement",
        summary: "How to keep girls specifically in school when conflict, displacement, or local custom pushes them out first.",
        countries: [
          { flag: "🇦🇫", name: "Afghanistan", case: "Girls have been barred from secondary and higher education under the current government, the starkest case in the world." },
          { flag: "🇧🇩", name: "Bangladesh", case: "Hosts the Rohingya refugee camps, where informal schooling for displaced girls remains chronically underfunded." },
          { flag: "🇳🇬", name: "Nigeria", case: "Site of the Chibok schoolgirl kidnappings, which made attacks on girls' schools a global policy issue." },
        ] },
    ] },

  { num: 5, title: "Gender Equality", color: "#FF3A21",
    blurb: "Achieving gender equality and empowering all women and girls.",
    subtopics: [
      { title: "Closing the Gender Pay Gap through Legislation",
        summary: "Whether mandatory pay-equity audits and certification are more effective than voluntary corporate commitments.",
        countries: [
          { flag: "🇮🇸", name: "Iceland", case: "The first country to require companies to prove equal pay through government certification, not self-reporting." },
          { flag: "🇸🇦", name: "Saudi Arabia", case: "Female labor-force participation has risen sharply, but reforms are framed around national cultural and religious context." },
          { flag: "🇯🇵", name: "Japan", case: "A wealthy economy where the gender pay gap has stayed wide despite a decade of official 'Womenomics' policy." },
        ] },
      { title: "Child Marriage and Girls' Bodily Autonomy",
        summary: "How to close legal loopholes that still allow child marriage, and who should fund the programs that give girls real alternatives.",
        countries: [
          { flag: "🇳🇪", name: "Niger", case: "Has the highest recorded child-marriage rate in the world, tied closely to poverty and limited schooling access." },
          { flag: "🇧🇩", name: "Bangladesh", case: "Banned child marriage in law but kept a 'special circumstances' exception that critics say undermines the ban." },
          { flag: "🇸🇪", name: "Sweden", case: "A major international funder of girls'-rights and reproductive-health programs abroad." },
        ] },
    ] },

  { num: 6, title: "Clean Water and Sanitation", color: "#26BDE2",
    blurb: "Ensuring availability and sustainable management of water and sanitation.",
    subtopics: [
      { title: "Transboundary River Basin Management",
        summary: "How upstream and downstream states should share a river's water and the dams built on it, without one side's development starving the other's.",
        countries: [
          { flag: "🇪🇹", name: "Ethiopia", case: "Built the Grand Ethiopian Renaissance Dam on the Nile, a project central to its own electrification plans." },
          { flag: "🇪🇬", name: "Egypt", case: "Depends on the Nile for nearly all its fresh water and considers the dam a direct threat to national water security." },
          { flag: "🇧🇩", name: "Bangladesh", case: "Sits at the delta of the Ganges-Brahmaputra system, exposed to upstream decisions it has no control over." },
        ] },
      { title: "Financing Rural Sanitation Infrastructure",
        summary: "Whether large national sanitation campaigns or smaller community-led programs better close the rural toilet-access gap.",
        countries: [
          { flag: "🇮🇳", name: "India", case: "Ran Swachh Bharat, one of the largest national sanitation campaigns ever attempted, with mixed independent results." },
          { flag: "🇳🇬", name: "Nigeria", case: "Still has one of the highest rates of open defecation in the world despite steady urban growth." },
          { flag: "🇩🇪", name: "Germany", case: "A leading bilateral donor funding water and sanitation infrastructure across the developing world." },
        ] },
    ] },

  { num: 7, title: "Affordable and Clean Energy", color: "#FCC30B",
    blurb: "Ensuring access to affordable, reliable, sustainable and modern energy.",
    subtopics: [
      { title: "Grid Access for the Last Billion",
        summary: "Whether electrification for still-unconnected regions should be sequenced before or alongside the shift to renewable sources.",
        countries: [
          { flag: "🇳🇬", name: "Nigeria", case: "Argues energy access must be treated as inseparable from any other development goal, since 'you cannot charge a tablet on a promise.'" },
          { flag: "🇰🇪", name: "Kenya", case: "A leader in geothermal power and mini-grid rollouts reaching communities far from the national grid." },
          { flag: "🇨🇳", name: "China", case: "Dominates global solar-panel manufacturing, making it central to the cost of any renewable rollout elsewhere." },
        ] },
      { title: "Phasing Out Coal Without Stranding Workers",
        summary: "How to retire coal power on a credible climate timeline while funding a 'just transition' for the workers and regions that depend on it.",
        countries: [
          { flag: "🇩🇪", name: "Germany", case: "Negotiated a formal coal phase-out timeline with payouts to affected mining regions and utilities." },
          { flag: "🇵🇱", name: "Poland", case: "Remains one of the EU's most coal-dependent economies and has resisted faster phase-out timelines." },
          { flag: "🇿🇦", name: "South Africa", case: "Signed one of the first international Just Energy Transition Partnerships to fund its own coal phase-down." },
        ] },
    ] },

  { num: 8, title: "Decent Work and Economic Growth", color: "#A21942",
    blurb: "Promoting sustained, inclusive economic growth and decent work for all.",
    subtopics: [
      { title: "Regulating the Gig Economy Across Borders",
        summary: "Whether platform workers should be reclassified as employees with benefits, and how that rule should apply to companies operating across many countries at once.",
        countries: [
          { flag: "🇺🇸", name: "United States", case: "The site of repeated state-by-state ballot fights and lawsuits over how gig workers should be classified." },
          { flag: "🇪🇸", name: "Spain", case: "Passed a national 'Rider Law' reclassifying delivery-platform workers as employees by default." },
          { flag: "🇮🇳", name: "India", case: "Has an enormous informal and gig labor force, where formal protections barely reach most workers." },
        ] },
      { title: "Youth Unemployment in Rapidly Growing Populations",
        summary: "How countries with a fast-growing young population turn that growth into jobs instead of instability.",
        countries: [
          { flag: "🇳🇬", name: "Nigeria", case: "Will have the largest youth population on earth within a generation — a workforce or a crisis depending on today's choices." },
          { flag: "🇿🇦", name: "South Africa", case: "Has one of the highest youth unemployment rates in the world despite a relatively developed economy." },
          { flag: "🇩🇪", name: "Germany", case: "Exports its dual vocational-training model as a template for turning schooling directly into employment." },
        ] },
    ] },

  { num: 9, title: "Industry, Innovation and Infrastructure", color: "#FD6925",
    blurb: "Building resilient infrastructure and fostering innovation.",
    subtopics: [
      { title: "Who Owns AI? Intellectual Property and the Global South",
        summary: "Whether AI model weights, training data, and resulting patents should be shared more openly with countries that supply the labor and data but not the labs.",
        countries: [
          { flag: "🇺🇸", name: "United States", case: "Home to most of the world's leading AI labs and the bulk of the resulting intellectual property." },
          { flag: "🇨🇳", name: "China", case: "Built parallel domestic AI models and manufacturing capacity largely independent of Western IP." },
          { flag: "🇰🇪", name: "Kenya", case: "A hub for the low-paid data-labeling and content-moderation work that trains many global AI systems." },
        ] },
      { title: "Port and Rail Financing: Debt-Trap or Development?",
        summary: "Whether foreign-financed infrastructure mega-projects are a path to development or a debt risk when a borrower can't repay.",
        countries: [
          { flag: "🇱🇰", name: "Sri Lanka", case: "Had to lease its Hambantota Port to a foreign state-owned company for 99 years after failing to repay its construction loans." },
          { flag: "🇨🇳", name: "China", case: "The largest financier of overseas port and rail projects through its Belt and Road Initiative." },
          { flag: "🇰🇪", name: "Kenya", case: "Took on major debt to build its Standard Gauge Railway, now a case study on both sides of the argument." },
        ] },
    ] },

  { num: 10, title: "Reduced Inequalities", color: "#DD1367",
    blurb: "Reducing inequality within and among countries.",
    subtopics: [
      { title: "Taxing Wealth to Fund Global Redistribution",
        summary: "Whether a coordinated global minimum tax on billionaires or large estates is realistic, or whether it just pushes capital to the next low-tax jurisdiction.",
        countries: [
          { flag: "🇫🇷", name: "France", case: "Tried and later rolled back a national wealth tax, now a frequently cited cautionary case on both sides." },
          { flag: "🇧🇷", name: "Brazil", case: "Proposed a global billionaire tax at the G20, trying to set international minimum standards." },
          { flag: "🇨🇭", name: "Switzerland", case: "A low-tax jurisdiction whose banking sector has long been a destination for capital leaving higher-tax states." },
        ] },
      { title: "Migration Pathways and Remittance-Dependent Economies",
        summary: "How sending and receiving countries should manage labor migration that whole national economies now depend on.",
        countries: [
          { flag: "🇵🇭", name: "Philippines", case: "One of the most remittance-dependent economies in the world, built around organized overseas labor deployment." },
          { flag: "🇲🇽", name: "Mexico", case: "Sits at the center of the largest bilateral remittance corridor on earth, tied to the US labor market." },
          { flag: "🇮🇹", name: "Italy", case: "A frontline EU state balancing labor needs against domestic political pressure to limit migration." },
        ] },
    ] },

  { num: 11, title: "Sustainable Cities and Communities", color: "#FD9D24",
    blurb: "Making cities inclusive, safe, resilient and sustainable.",
    subtopics: [
      { title: "Informal Settlements and the Right to the City",
        summary: "Whether informal settlements should be upgraded in place or cleared for redevelopment, and who gets to decide.",
        countries: [
          { flag: "🇧🇷", name: "Brazil", case: "Runs long-standing favela-upgrading programs that improve infrastructure without displacing residents." },
          { flag: "🇮🇳", name: "India", case: "Debates the redevelopment of Dharavi, one of the world's largest and most contested informal settlements." },
          { flag: "🇰🇪", name: "Kenya", case: "Has attempted multiple slum-upgrading initiatives in Kibera with mixed results on resident relocation." },
        ] },
      { title: "Climate-Resilient Urban Planning for Coastal Megacities",
        summary: "How fast-growing, low-lying coastal cities should plan for flooding and sea-level rise that's already arriving.",
        countries: [
          { flag: "🇧🇩", name: "Bangladesh", case: "Dhaka's rapid, unplanned growth leaves it acutely exposed to flooding that closes schools each monsoon season." },
          { flag: "🇮🇩", name: "Indonesia", case: "Is relocating its capital away from Jakarta, which is sinking faster than almost any other major city." },
          { flag: "🇳🇱", name: "Netherlands", case: "Exports flood-engineering expertise developed over centuries of living below sea level." },
        ] },
    ] },

  { num: 12, title: "Responsible Consumption and Production", color: "#BF8B2E",
    blurb: "Ensuring sustainable consumption and production patterns.",
    subtopics: [
      { title: "Fast Fashion's Waste and Labor Footprint",
        summary: "Whether regulation should target fast-fashion advertising and overproduction directly, or focus only on factory labor conditions.",
        countries: [
          { flag: "🇧🇩", name: "Bangladesh", case: "Garment manufacturing is central to its economy, and the Rana Plaza collapse remains the industry's defining safety failure." },
          { flag: "🇫🇷", name: "France", case: "Passed a law restricting fast-fashion advertising, one of the first countries to regulate demand rather than just supply." },
          { flag: "🇨🇳", name: "China", case: "The largest textile manufacturer in the world, giving it outsized influence over any global production standard." },
        ] },
      { title: "Extended Producer Responsibility for Electronic Waste",
        summary: "Whether manufacturers should be legally responsible for safely recycling the electronics they sell, instead of exporting the waste problem.",
        countries: [
          { flag: "🇬🇭", name: "Ghana", case: "Home to Agbogbloshie, one of the world's largest informal e-waste processing sites, with serious health costs for workers." },
          { flag: "🇩🇪", name: "Germany", case: "Operates under EU extended-producer-responsibility rules often cited as the regulatory model to copy." },
          { flag: "🇨🇳", name: "China", case: "Both a major electronics manufacturer and a former major importer of the world's e-waste before its 2018 import ban." },
        ] },
    ] },

  { num: 13, title: "Climate Action", color: "#3F7E44",
    blurb: "Taking urgent action to combat climate change and its impacts.",
    subtopics: [
      { title: "Loss and Damage Financing for Climate-Vulnerable States",
        summary: "Whether historic emitters owe direct compensation — not just mitigation funding — to states already suffering irreversible climate damage.",
        countries: [
          { flag: "🇻🇺", name: "Vanuatu", case: "A leading Pacific voice for a dedicated loss-and-damage fund, facing existential risk from sea-level rise." },
          { flag: "🇺🇸", name: "United States", case: "The largest historical emitter, and the country whose contribution level any fund's credibility depends on." },
          { flag: "🇩🇪", name: "Germany", case: "Has pledged significant climate finance but faces pressure to convert pledges into disbursed funds." },
        ] },
      { title: "Carbon Border Tariffs and Trade Fairness",
        summary: "Whether taxing imports based on their carbon footprint protects the climate or just functions as a new form of trade protectionism.",
        countries: [
          { flag: "🇩🇪", name: "Germany", case: "A driving force behind the EU's carbon border adjustment mechanism, the first major tariff of its kind." },
          { flag: "🇮🇳", name: "India", case: "Argues such tariffs unfairly penalize developing exporters who industrialized later and with less support." },
          { flag: "🇨🇳", name: "China", case: "Has export-heavy manufacturing sectors directly exposed to any carbon-based tariff regime." },
        ] },
    ] },

  { num: 14, title: "Life Below Water", color: "#0A97D9",
    blurb: "Conserving and sustainably using the oceans and marine resources.",
    subtopics: [
      { title: "Illegal, Unreported and Unregulated Fishing on the High Seas",
        summary: "How to enforce fishing limits on the open ocean, where no single country has jurisdiction and monitoring is difficult.",
        countries: [
          { flag: "🇵🇭", name: "Philippines", case: "Millions of artisanal fishers depend on coastal stocks directly threatened by unregulated distant-water fleets." },
          { flag: "🇨🇳", name: "China", case: "Operates the largest distant-water fishing fleet in the world, often named in illegal-fishing disputes." },
          { flag: "🇳🇴", name: "Norway", case: "A leader in fisheries monitoring technology and sustainable-quota management systems." },
        ] },
      { title: "Deep-Sea Mining Moratorium",
        summary: "Whether mining the ocean floor for battery minerals should proceed under current rules, or wait for a full scientific moratorium.",
        countries: [
          { flag: "🇳🇷", name: "Nauru", case: "Sponsored a company's deep-sea mining exploration license, triggering the current international rulemaking deadline." },
          { flag: "🇫🇷", name: "France", case: "Has called for an outright moratorium on deep-sea mining until its ecological impact is better understood." },
          { flag: "🇵🇬", name: "Papua New Guinea", case: "Was an early target of seabed mining exploration and later walked back its own licensing deal." },
        ] },
    ] },

  { num: 15, title: "Life on Land", color: "#56C02B",
    blurb: "Protecting, restoring and promoting sustainable use of ecosystems.",
    subtopics: [
      { title: "Deforestation and Agricultural Supply Chains",
        summary: "Whether importing countries should ban products linked to deforestation, and who bears the cost of proving a supply chain is clean.",
        countries: [
          { flag: "🇧🇷", name: "Brazil", case: "Amazon deforestation for cattle and soy remains the central tension between agribusiness growth and conservation." },
          { flag: "🇮🇩", name: "Indonesia", case: "Palm oil expansion drives much of its deforestation, with major export markets now demanding certification." },
          { flag: "🇩🇪", name: "Germany", case: "Backs the EU's deforestation-free import regulation, which exporting countries say shifts costs onto them." },
        ] },
      { title: "Poaching, Trafficking, and Community-Based Conservation",
        summary: "Whether wildlife conservation works better through armed anti-poaching enforcement or community-led conservancies that share tourism revenue locally.",
        countries: [
          { flag: "🇰🇪", name: "Kenya", case: "Pioneered community conservancies that give local residents a direct financial stake in wildlife survival." },
          { flag: "🇿🇦", name: "South Africa", case: "Faces an ongoing rhino poaching crisis tied to international trafficking networks." },
          { flag: "🇻🇳", name: "Vietnam", case: "A major destination market for trafficked wildlife products, making demand-side policy central to any fix." },
        ] },
    ] },

  { num: 16, title: "Peace, Justice and Strong Institutions", color: "#00689D",
    blurb: "Promoting just, peaceful and inclusive societies.",
    subtopics: [
      { title: "Reforming the UN Security Council Veto",
        summary: "Whether the five permanent members' veto power should be limited, and who should gain permanent seats if the Council expands.",
        countries: [
          { flag: "🇺🇸", name: "United States", case: "Holds permanent veto power and has used it as recently as any member, central to any reform debate." },
          { flag: "🇮🇳", name: "India", case: "The world's most populous country, long seeking a permanent seat it currently does not hold." },
          { flag: "🇿🇦", name: "South Africa", case: "Represents the African Union's common position that Africa deserves permanent representation." },
        ] },
      { title: "Accountability for War Crimes and the ICC's Reach",
        summary: "Whether international courts can deliver real accountability when major powers refuse to recognize their jurisdiction.",
        countries: [
          { flag: "🇺🇦", name: "Ukraine", case: "Has referred alleged war crimes on its territory to the ICC despite not being a full member state itself." },
          { flag: "🇺🇸", name: "United States", case: "Is not an ICC member and has historically objected to the court's jurisdiction over its own nationals." },
          { flag: "🇿🇦", name: "South Africa", case: "An ICC member state that once moved to withdraw, testing how binding membership really is." },
        ] },
    ] },

  { num: 17, title: "Partnerships for the Goals", color: "#19486A",
    blurb: "Strengthening the means of implementation and global partnership.",
    subtopics: [
      { title: "Reforming Development Aid: Grants vs. Loans",
        summary: "Whether development finance should shift decisively toward grants, or whether loans remain necessary to keep aid budgets sustainable.",
        countries: [
          { flag: "🇰🇪", name: "Kenya", case: "Argues aid should arrive as a grant, not a debt its children will have to repay." },
          { flag: "🇺🇸", name: "United States", case: "One of the largest bilateral aid donors, shaping global norms through its own grant and loan mix." },
          { flag: "🇨🇳", name: "China", case: "Finances much of its development assistance through loans rather than grants, a frequent point of contrast." },
        ] },
      { title: "Data Sovereignty in Global Development Partnerships",
        summary: "Whether countries receiving digital-infrastructure partnerships should retain full control over the data those systems generate.",
        countries: [
          { flag: "🇮🇳", name: "India", case: "Offers its digital public infrastructure to other countries while insisting citizens' data stays sovereign." },
          { flag: "🇺🇸", name: "United States", case: "Generally advocates for freer cross-border data flows as part of its digital-trade position." },
          { flag: "🇩🇪", name: "Germany", case: "Exports a GDPR-style data-protection model as the template for responsible data partnerships." },
        ] },
    ] },
];
