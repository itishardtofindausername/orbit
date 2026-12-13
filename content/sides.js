/* Both Sides: one contested question a day. Strongest case for each side, facts most people on both sides accept,
   the crux of the disagreement, and a quick check where you sort arguments to the side that makes them (side 0 or 1). */
window.SIDES = [
  { q: "Should the minimum wage be raised significantly?",
    facts: ["A 2019 US Congressional Budget Office study of a $15 federal minimum estimated about 17 million workers would get a raise, with a median estimate of 1.3 million jobs lost (range: near zero to 3.7 million).",
      "A famous 1994 study of New Jersey fast-food restaurants found no job losses after a raise, which started decades of debate among economists."],
    sides: [
      { name: "Raise it", pts: ["Full-time work shouldn't leave people in poverty, and a higher floor directly lifts the lowest earners.", "Many studies of moderate increases find small or no job losses, because employers adapt through lower turnover and slim price rises.", "Higher wages for low earners get spent locally, supporting demand."] },
      { name: "Be careful", pts: ["When labor costs more, some businesses hire fewer people, cut hours, or automate, hurting the least experienced workers most.", "A single national wage ignores huge differences in living costs between regions.", "Targeted tools like wage subsidies or tax credits can help poor families without making hiring costlier."] }],
    crux: "How much do employers cut jobs or hours when wages rise, and does that change for large increases versus small ones?",
    check: [
      { s: "Lower staff turnover saves employers money, offsetting part of the cost.", side: 0 },
      { s: "A wage that's modest in a big city can be very high in a small rural town.", side: 1 },
      { s: "Tax credits for low-income workers can raise incomes without raising hiring costs.", side: 1 }] },

  { q: "Should countries build more nuclear power?",
    facts: ["Per unit of electricity, nuclear causes among the fewest deaths of any source, comparable to wind and solar, counting accidents like Chernobyl and Fukushima.",
      "Recent Western nuclear projects have often run years late and far over budget. Georgia's Vogtle units 3 and 4 in the US cost over $30 billion."],
    sides: [
      { name: "Build more", pts: ["It produces huge amounts of steady, low-carbon power regardless of weather.", "Its safety record per unit of energy is excellent, far better than coal or gas.", "It uses very little land, and the waste is small in volume and can be stored safely."] },
      { name: "Prioritize other options", pts: ["New plants are slow and expensive, while solar, wind, and batteries keep getting cheaper and faster to build.", "Long-term waste storage is still politically unresolved in most countries.", "Rare accidents can make large areas unusable and erode public trust for decades."] }],
    crux: "Can nuclear be built on time and on budget, and how cheaply can renewables plus storage provide reliable power?",
    check: [
      { s: "A wind farm can be built in a couple of years; a reactor often takes over a decade.", side: 1 },
      { s: "Nuclear runs at full output day and night, even on calm, cloudy days.", side: 0 },
      { s: "Coal pollution kills far more people per unit of energy than nuclear ever has.", side: 0 }] },

  { q: "Does rent control help renters?",
    facts: ["Most surveyed economists doubt rent control improves affordability overall.",
      "A 2019 Stanford study of San Francisco found rent control helped covered tenants stay in their homes, but landlords cut rental supply by about 15%, pushing up rents elsewhere."],
    sides: [
      { name: "Support it", pts: ["It protects existing tenants, especially older and lower-income people, from sudden rent spikes and displacement.", "Stable communities matter: kids stay in the same schools, people stay near jobs and family.", "Housing is a necessity, so tenants have little bargaining power against big increases."] },
      { name: "Oppose it", pts: ["Capping rents reduces the incentive to build and maintain rental housing, shrinking supply over time.", "It helps whoever already has a unit, not newcomers or young people searching for one.", "Building more housing tackles the root cause: too little supply."] }],
    crux: "Do the benefits to current tenants outweigh the long-run cost of less rental housing for everyone else?",
    check: [
      { s: "Landlords converted rent-controlled buildings into condos to escape the rules.", side: 1 },
      { s: "An elderly tenant shouldn't lose their home of 30 years because rents jumped 40%.", side: 0 },
      { s: "Zoning reform that allows more apartments would lower rents for everyone.", side: 1 }] },

  { q: "Should immigration levels be increased?",
    facts: ["Most economists find immigration raises a country's total GDP over time. Effects on wages of the lowest-paid native workers are debated, and studies disagree.",
      "A 2016 US National Academies report found the fiscal impact depends heavily on education level: high-skilled immigrants tend to pay more in taxes than they use, and the picture varies for others."],
    sides: [
      { name: "More immigration", pts: ["Aging populations need workers to fill jobs and fund pensions.", "Immigrants start businesses and patent inventions at high rates.", "It offers huge gains in opportunity to the immigrants themselves."] },
      { name: "Less or slower", pts: ["Rapid change can strain housing, schools, and services faster than they can expand.", "Low-wage native workers may face more competition.", "Integration and social cohesion take time, and voters have a right to choose the pace."] }],
    crux: "How fast can a society absorb newcomers well, and who bears the costs versus who gets the benefits?",
    check: [
      { s: "Countries with shrinking workforces will struggle to pay pensions.", side: 0 },
      { s: "Housing construction hasn't kept up with population growth in many cities.", side: 1 },
      { s: "A large share of fast-growing startups have an immigrant founder.", side: 0 }] },

  { q: "Should guns be more tightly regulated? (US debate)",
    facts: ["The US has roughly 48,000 gun deaths a year, and more than half are suicides.",
      "Estimates of how often guns are used in self-defense vary enormously, from tens of thousands to over two million times a year, depending on survey method."],
    sides: [
      { name: "More regulation", pts: ["Countries with tighter gun laws have far lower gun death rates.", "Measures like universal background checks and red-flag laws target dangerous people without banning guns.", "Easy access to guns makes suicide attempts far more likely to be fatal."] },
      { name: "Protect gun rights", pts: ["Self-defense is a basic right, and the US Constitution protects it.", "Criminals don't follow gun laws; restrictions mostly burden law-abiding owners.", "Hundreds of millions of guns already exist in the US, so new rules may do little."] }],
    crux: "Which specific laws reduce deaths, and how should that be weighed against individual rights to self-defense?",
    check: [
      { s: "A person in a remote area can't wait 30 minutes for the police to arrive.", side: 1 },
      { s: "Most gun deaths are suicides, and a gun at hand makes an attempt much more lethal.", side: 0 },
      { s: "There are already more guns than people in the US.", side: 1 }] },

  { q: "Should carbon emissions be taxed?",
    facts: ["In 2019 over 3,500 US economists, including 28 Nobel laureates, signed a statement supporting a carbon tax with revenue returned to citizens.",
      "France's 2018 fuel tax increase helped spark the large Yellow Vest protests, and the increase was suspended."],
    sides: [
      { name: "Tax carbon", pts: ["It makes polluters pay for damage they currently push onto others.", "It lets markets find the cheapest ways to cut emissions, instead of governments picking technologies.", "Revenue can be returned to households as a dividend, leaving most lower-income families better off."] },
      { name: "Not a tax", pts: ["Energy costs hit poorer and rural people hardest.", "Industry may move to countries without the tax, shifting emissions instead of cutting them.", "Innovation and clean-tech investment may cut emissions with less political backlash."] }],
    crux: "Can a carbon price be designed to be fair and politically durable, and does it work better than subsidies and rules?",
    check: [
      { s: "Someone who drives 60 km to work has no train to switch to.", side: 1 },
      { s: "Returning the revenue as equal checks means most low-income households come out ahead.", side: 0 },
      { s: "Factories could relocate to countries with looser rules.", side: 1 }] },

  { q: "Are tariffs good for a country?",
    facts: ["Studies of the 2018–2019 US tariffs found the costs were mostly passed on to US buyers rather than paid by foreign exporters.",
      "Research on the 'China shock' found rising Chinese imports cost about a million US manufacturing jobs between 1999 and 2011, concentrated in specific towns."],
    sides: [
      { name: "Use tariffs", pts: ["They protect strategic industries and supply chains, important in a crisis or conflict.", "Free trade's gains spread thinly while its losses devastate particular communities.", "They give leverage against countries that subsidize industries or steal technology."] },
      { name: "Favor free trade", pts: ["Tariffs are a tax paid largely by domestic consumers and businesses.", "Other countries retaliate, hurting exporters like farmers.", "Trade has lowered prices and lifted hundreds of millions out of poverty worldwide."] }],
    crux: "Are the concentrated harms of open trade and the security risks worth the broader price and growth costs of tariffs?",
    check: [
      { s: "During the pandemic, countries couldn't get enough masks because production was overseas.", side: 0 },
      { s: "Soybean farmers lost buyers when other countries retaliated.", side: 1 },
      { s: "Tariffs raise the price of parts for domestic manufacturers too.", side: 1 }] },

  { q: "Should governments fund school choice and vouchers?",
    facts: ["Research is mixed: some voucher programs showed drops in test scores, while others showed higher graduation or college enrollment rates.",
      "Effects differ a lot by program design, location, and which students take part."],
    sides: [
      { name: "Support choice", pts: ["Families stuck in failing schools deserve options that wealthier families already have by moving.", "Competition pushes all schools to improve.", "Parents know their children's needs better than school districts do."] },
      { name: "Strengthen public schools", pts: ["Vouchers can drain funding from public schools that serve most children.", "Private schools may not have to follow the same accountability and admissions rules.", "Some major programs showed worse test results for students who used them."] }],
    crux: "Does choice improve outcomes for the students who use it without hurting the ones who stay?",
    check: [
      { s: "Rich families already choose schools by choosing where to buy a house.", side: 0 },
      { s: "Public schools have fixed costs, so losing students doesn't shrink costs equally.", side: 1 },
      { s: "Schools that must compete for students have reason to improve.", side: 0 }] },

  { q: "Should there be a universal basic income?",
    facts: ["Finland's 2017–2018 trial paid unemployed people a monthly sum with no conditions. Employment rose slightly and wellbeing improved noticeably.",
      "Paying every US adult $1,000 a month would cost roughly $3 trillion a year, before any savings from replacing other programs."],
    sides: [
      { name: "Try it", pts: ["It gives a floor of security, which trials link to better mental health and less stress.", "It's simple and avoids the costly bureaucracy and benefit traps of means-tested programs.", "It could cushion workers if automation displaces many jobs."] },
      { name: "Skeptical", pts: ["A meaningful amount for everyone is extremely expensive and would need large tax increases.", "Sending money to people who don't need it is less efficient than targeting help.", "It could weaken the incentive to work, especially at larger amounts."] }],
    crux: "Do the benefits of unconditional cash justify the cost, compared to targeted programs?",
    check: [
      { s: "People lose benefits when they earn more, which can discourage taking a job.", side: 0 },
      { s: "A millionaire would receive the same check as a cashier.", side: 1 },
      { s: "Pilots so far were small and temporary, so they can't show long-run effects.", side: 1 }] },

  { q: "Should the death penalty exist?",
    facts: ["Since 1973, around 200 people sentenced to death in the US have later been exonerated.",
      "A 2012 US National Research Council review concluded that existing studies can't tell us whether the death penalty deters murder."],
    sides: [
      { name: "Keep it", pts: ["Some crimes are so terrible that death is the only proportionate punishment.", "It gives a sense of justice to victims' families.", "It permanently removes the most dangerous offenders."] },
      { name: "Abolish it", pts: ["Innocent people have been sentenced to death, and an execution can't be undone.", "There's no clear evidence it deters crime better than life imprisonment.", "It's applied unevenly, and in the US it often costs more than life in prison due to appeals."] }],
    crux: "Is the risk of executing an innocent person acceptable, and does justice require it for the worst crimes?",
    check: [
      { s: "DNA evidence has freed people who spent decades on death row.", side: 1 },
      { s: "A punishment should match the severity of the crime.", side: 0 },
      { s: "Long appeals make a death sentence more expensive than life imprisonment.", side: 1 }] },

  { q: "Should drug possession be decriminalized?",
    facts: ["Portugal decriminalized personal possession of all drugs in 2001, combined with treatment. Its overdose death rate stayed among the lowest in Western Europe.",
      "Oregon decriminalized possession in 2020, then reversed the policy in 2024 amid rising public drug use and overdoses, which were also rising nationwide."],
    sides: [
      { name: "Decriminalize", pts: ["Addiction is a health problem, and criminal records make recovery and employment harder.", "Money spent on arrests can go to treatment.", "People are more likely to seek help if they don't fear arrest."] },
      { name: "Keep penalties", pts: ["The threat of legal consequences can push people into treatment.", "Open drug use can make public spaces unsafe and drive away residents and businesses.", "Without strong treatment systems, decriminalization can increase harm, as Oregon's experience suggests."] }],
    crux: "Do results depend on the treatment system that comes with decriminalization, and can that be built quickly enough?",
    check: [
      { s: "Drug courts give people the choice of treatment instead of jail.", side: 1 },
      { s: "A drug conviction can block someone from jobs and housing for years.", side: 0 },
      { s: "Portugal paired decriminalization with heavy investment in treatment.", side: 0 }] },

  { q: "Should social media be banned for under-16s?",
    facts: ["Australia passed a law banning social media accounts for under-16s, taking effect in late 2025.",
      "Researchers disagree on the evidence: some argue social media drove a rise in teen anxiety and depression; others say most studies are correlational with small effect sizes."],
    sides: [
      { name: "Ban or restrict", pts: ["Teen mental health worsened sharply around when smartphones and social media spread.", "Platforms are designed to be addictive, and kids are least able to resist.", "A shared rule removes the pressure that 'everyone else has it'."] },
      { name: "Don't ban", pts: ["The evidence for harm is mixed, and the average effects found are small.", "Age checks are easy to dodge and may require everyone to hand over ID data.", "Online communities help isolated teens, including those with rare interests or identities."] }],
    crux: "How strong is the causal evidence of harm, and can a ban be enforced without big privacy costs?",
    check: [
      { s: "If every classmate is on an app, one family saying no leaves a child excluded.", side: 0 },
      { s: "Verifying age may mean collecting ID documents from adults too.", side: 1 },
      { s: "Feeds are engineered to maximize time spent.", side: 0 }] },

  { q: "Should very large fortunes be taxed every year?",
    facts: ["According to the OECD, 12 member countries had annual wealth taxes in 1990, but only 4 still did by 2017. Norway, Spain, and Switzerland are among those that kept them.",
      "Wealth in many countries is more concentrated than income: the top 1% often hold a much larger share of wealth than of yearly income."],
    sides: [
      { name: "Tax wealth", pts: ["Very rich people can pay low taxes because their fortunes grow through untaxed gains rather than salary.", "Extreme concentration of wealth can turn into concentrated political power.", "Revenue could fund public services or reduce taxes on workers."] },
      { name: "Don't", pts: ["Wealth is hard to value, especially private companies and art, making it complex and costly to enforce.", "The rich can move themselves or their assets abroad, and many countries dropped these taxes for raising little.", "Taxing the same savings every year can discourage investment."] }],
    crux: "Can a wealth tax raise significant money without capital flight and valuation problems?",
    check: [
      { s: "Founders often hold shares in private companies that have no market price.", side: 1 },
      { s: "A billionaire can borrow against their shares instead of selling and paying tax.", side: 0 },
      { s: "Several European countries abolished wealth taxes after they raised little revenue.", side: 1 }] },

  { q: "Should military service be mandatory?",
    facts: ["Several European countries, including Finland, Estonia, Norway, and Switzerland, keep some form of conscription. Sweden and Latvia reintroduced it in recent years.",
      "Most large militaries, like those of the US and UK, are all-volunteer."],
    sides: [
      { name: "Mandatory service", pts: ["It gives a country a large trained reserve that can deter attack.", "It mixes people from different backgrounds and builds a shared sense of duty.", "Defense is everyone's responsibility, not just volunteers'."] },
      { name: "All-volunteer", pts: ["Modern militaries need skilled specialists who serve long-term, not short-term conscripts.", "Forcing people to serve limits personal freedom and costs young people time in education and work.", "Volunteers tend to be more motivated."] }],
    crux: "Given a country's security threats, is a large reserve worth the cost to individual freedom and the economy?",
    check: [
      { s: "A small country next to a large hostile neighbor needs many trained citizens.", side: 0 },
      { s: "Running advanced drones and cyber systems takes years of training.", side: 1 },
      { s: "Serving alongside people from every background builds trust across society.", side: 0 }] },

  { q: "Are genetically modified foods a good idea?",
    facts: ["A major 2016 US National Academies review found no substantiated evidence that approved GM crops are less safe to eat than conventional crops.",
      "Heavy use of herbicide-tolerant crops has contributed to the spread of herbicide-resistant weeds."],
    sides: [
      { name: "Embrace them", pts: ["They can raise yields and resist pests, drought, and disease.", "Crops like Golden Rice can address nutritional deficiencies.", "The scientific consensus is that approved GM foods are safe to eat."] },
      { name: "Be cautious", pts: ["A few large companies control patented seeds, which can squeeze farmers.", "Over-reliance on certain herbicides creates resistant weeds and ecological effects.", "People have a right to know what's in their food through labeling."] }],
    crux: "Separate questions are often mixed together: food safety (largely settled) versus corporate control and farming practices (genuinely debated).",
    check: [
      { s: "Seed patents mean farmers can't save seeds for next season.", side: 1 },
      { s: "Pest-resistant crops can reduce the amount of insecticide sprayed.", side: 0 },
      { s: "Shoppers deserve labels so they can choose.", side: 1 }] },

  { q: "Do more police reduce crime?",
    facts: ["Several studies find that adding police officers in US cities reduces homicides, with especially large reductions in Black victims, while also increasing arrests for low-level offenses.",
      "Trust in police differs greatly between communities, and low trust can make residents less willing to report crimes or testify."],
    sides: [
      { name: "More police", pts: ["Evidence suggests more officers prevent serious violent crime and save lives.", "Visible patrols deter crime in hot spots.", "Communities with the most crime often ask for more protection, not less."] },
      { name: "Shift resources", pts: ["More police also means more arrests for minor offenses, which harm people's lives and trust.", "Mental health crises and homelessness may be better handled by trained specialists.", "Investing in lighting, youth programs, and housing also reduces crime."] }],
    crux: "How to get the crime reduction from policing while reducing its costs, and which alternatives work as well?",
    check: [
      { s: "A social worker may handle a mental health call better than an armed officer.", side: 1 },
      { s: "Police patrols in high-crime hot spots measurably reduce violence.", side: 0 },
      { s: "Better street lighting reduced crime in a large New York City experiment.", side: 1 }] }
];
