/* Cosmos: one short lesson a day. Each lesson: title, tag, body (paragraphs), fact, quiz (a = index of the right option), watch (YouTube search). */
window.COSMOS = [
  { title: "What a black hole actually is", tag: "Black holes",
    body: ["A black hole is a region of space where gravity is so strong that nothing that crosses its boundary, not even light, can get back out.",
      "That boundary is the event horizon. It isn't a surface you could stand on. It's a point of no return: inside it, every possible path leads further in.",
      "Most black holes we know of form when a very massive star runs out of fuel and its core collapses under its own weight."],
    fact: "A black hole isn't a cosmic vacuum cleaner. If the Sun were swapped for a black hole of the same mass, Earth's orbit wouldn't change at all.",
    quiz: [
      { q: "What is the event horizon?", o: ["The solid surface of a black hole", "The point of no return around a black hole", "The glowing disk of gas around it", "The jet shooting out of it"], a: 1, why: "It's a boundary in spacetime, not a physical surface. Past it, escape is impossible." },
      { q: "If the Sun became a black hole with the same mass, Earth would…", o: ["Get pulled in", "Keep orbiting the same way", "Fly off into space", "Speed up a lot"], a: 1, why: "Gravity far away depends on mass, not on how compact the object is. Same mass, same orbit (but it would get very cold)." }],
    watch: "black hole explained Kurzgesagt" },

  { title: "How small would Earth need to be?", tag: "Black holes",
    body: ["Any mass becomes a black hole if you squeeze it inside a certain size, called its Schwarzschild radius: r = 2GM / c².",
      "For the Sun that radius is about 3 km. The Sun is actually about 700,000 km in radius, so it's nowhere close.",
      "For Earth the Schwarzschild radius is about 9 mm, roughly the size of a marble. Squeeze the whole planet that small and it would become a black hole."],
    fact: "The Schwarzschild radius grows in step with mass: double the mass, double the radius. Very big black holes are surprisingly not dense on average.",
    quiz: [
      { q: "Roughly how small would Earth need to be squeezed to become a black hole?", o: ["About 9 mm", "About 9 km", "About 900 km", "It never could"], a: 0, why: "Earth's Schwarzschild radius is about 9 millimeters." },
      { q: "If you double a black hole's mass, its Schwarzschild radius…", o: ["Stays the same", "Doubles", "Halves", "Quadruples"], a: 1, why: "r = 2GM/c², so radius scales directly with mass." }],
    watch: "Schwarzschild radius explained" },

  { title: "Spaghettification", tag: "Black holes",
    body: ["Gravity gets stronger the closer you are. Fall feet-first toward a black hole and your feet are pulled harder than your head. That difference is a tidal force.",
      "Near a small, stellar-mass black hole the tidal force is brutal well outside the horizon, stretching anything into a thin strand. Physicists really do call it spaghettification.",
      "Near a supermassive black hole it's the opposite: the horizon is so large that tides there are gentle, and you could cross it without feeling anything special at that moment."],
    fact: "Astronomers have watched stars get torn apart by supermassive black holes. These flares are called tidal disruption events.",
    quiz: [
      { q: "What causes spaghettification?", o: ["Extreme heat", "The difference in gravity between your head and feet", "Radiation from the black hole", "Running out of air"], a: 1, why: "Tidal forces come from gravity changing over a short distance." },
      { q: "Where would you be spaghettified sooner?", o: ["Near a small stellar black hole", "Near a supermassive black hole", "Both the same", "Neither"], a: 0, why: "Smaller black holes have much stronger tides near their horizon." }],
    watch: "spaghettification tidal forces black hole" },

  { title: "Gravity slows time", tag: "Relativity",
    body: ["Einstein's general relativity says clocks deeper in a gravitational field run slower. This is gravitational time dilation, and it's been measured many times.",
      "GPS satellites feel weaker gravity than we do, so their clocks gain about 45 microseconds a day. Their speed slows them by about 7. The net is about 38 microseconds a day fast.",
      "Uncorrected, that would make GPS positions drift by kilometers per day. Engineers build the correction into the system."],
    fact: "Optical clocks are now precise enough to detect time running differently when one is raised just a few centimeters higher than another.",
    quiz: [
      { q: "A clock on a mountain compared to one at sea level runs…", o: ["Slower", "Faster", "Exactly the same", "Backward"], a: 1, why: "Weaker gravity higher up means time passes slightly faster." },
      { q: "Without relativity corrections, GPS would…", o: ["Work perfectly", "Drift by kilometers a day", "Be off by a few centimeters a year", "Stop working instantly"], a: 1, why: "About 38 microseconds a day times the speed of light adds up to roughly 10 km a day of error." }],
    watch: "GPS relativity time dilation explained" },

  { title: "Black holes evaporate", tag: "Black holes",
    body: ["In 1974 Stephen Hawking showed that, once quantum physics is included, black holes should give off faint radiation and slowly lose mass. This is Hawking radiation.",
      "The bigger the black hole, the colder it is. One with the Sun's mass would be about 60 billionths of a degree above absolute zero, far colder than the 2.7 K glow of the universe around it.",
      "So today real black holes absorb more than they emit. Evaporating a solar-mass black hole would take around 10^67 years."],
    fact: "Hawking radiation has never been observed directly. It's too faint for any black hole we know of.",
    quiz: [
      { q: "Compared to a small black hole, a big black hole's Hawking radiation is…", o: ["Hotter", "Colder", "The same", "Visible to the eye"], a: 1, why: "Temperature is inversely proportional to mass." },
      { q: "Has Hawking radiation been directly detected?", o: ["Yes, by LIGO", "Yes, by the Event Horizon Telescope", "No, it's far too faint", "Yes, in 1974"], a: 2, why: "It's a strong theoretical prediction, but too weak to see from real black holes." }],
    watch: "Hawking radiation PBS Space Time" },

  { title: "The information paradox", tag: "Black holes",
    body: ["Quantum physics says information is never truly destroyed: in principle you could run the universe backward and recover any past state.",
      "But if a black hole swallows a book and then evaporates into featureless Hawking radiation, where did the book's information go?",
      "This is the black hole information paradox. Most physicists now suspect the information comes back out, subtly encoded in the radiation, but exactly how is still an open question."],
    fact: "Hawking bet that information is lost. In 2004 he conceded and gave the winner, John Preskill, a baseball encyclopedia, from which information can easily be retrieved.",
    quiz: [
      { q: "The information paradox is a conflict between general relativity and…", o: ["Newton's laws", "Quantum mechanics", "Thermodynamics of engines", "Electromagnetism"], a: 1, why: "Quantum mechanics says information is preserved; naive black hole evaporation seems to destroy it." },
      { q: "Is the paradox fully solved?", o: ["Yes, completely", "No, it's still being worked out", "It was proven unsolvable", "It was a math mistake"], a: 1, why: "There's progress and growing agreement information escapes, but no complete accepted mechanism." }],
    watch: "black hole information paradox explained" },

  { title: "Monsters at galaxy centers", tag: "Black holes",
    body: ["Nearly every large galaxy seems to have a supermassive black hole at its center, millions to billions of times the Sun's mass.",
      "Ours is Sagittarius A*, about 4 million solar masses. We know because we've tracked stars whipping around an invisible point, work that won the 2020 Nobel Prize.",
      "The Event Horizon Telescope linked radio dishes across Earth into one planet-sized telescope and imaged M87* in 2019 and Sagittarius A* in 2022."],
    fact: "M87* is about 6.5 billion solar masses. Its event horizon is larger than our entire solar system's planetary orbits.",
    quiz: [
      { q: "What is Sagittarius A*?", o: ["A nearby star", "The black hole at the center of the Milky Way", "A constellation", "A neutron star"], a: 1, why: "It's our galaxy's central supermassive black hole, about 4 million solar masses." },
      { q: "How did the Event Horizon Telescope get enough resolution?", o: ["One giant dish in space", "Linking radio telescopes across Earth", "Using a gravitational lens", "Sending a probe"], a: 1, why: "Combining dishes thousands of kilometers apart acts like one Earth-sized telescope." }],
    watch: "Event Horizon Telescope black hole image explained" },

  { title: "Ripples in spacetime", tag: "Relativity",
    body: ["When massive objects accelerate they send out gravitational waves, ripples that stretch and squeeze space itself as they pass.",
      "On 14 September 2015 the LIGO detectors caught waves from two black holes, about 36 and 29 times the Sun's mass, merging 1.3 billion light-years away.",
      "About three Suns' worth of mass turned into pure gravitational-wave energy in a fraction of a second. LIGO measured a stretch far smaller than the width of a proton."],
    fact: "In 2017 a neutron star merger was seen in both gravitational waves and light, showing such collisions forge heavy elements like gold.",
    quiz: [
      { q: "What did LIGO first detect in 2015?", o: ["A supernova", "Two black holes merging", "The Big Bang", "A pulsar"], a: 1, why: "GW150914 came from two black holes merging." },
      { q: "Gravitational waves are…", o: ["Sound waves in space", "Ripples in spacetime itself", "Radio signals", "Light from black holes"], a: 1, why: "They stretch and squeeze distances as they pass." }],
    watch: "LIGO gravitational waves explained" },

  { title: "The brightest things in the universe", tag: "Black holes",
    body: ["Gas spiraling into a black hole forms an accretion disk. Friction heats it to millions of degrees, and it glows fiercely before falling in.",
      "This is an incredibly efficient engine: feeding a black hole can turn roughly 10% or more of the matter's mass into energy. Nuclear fusion in stars manages about 0.7%.",
      "When a supermassive black hole feeds heavily, it becomes a quasar, which can outshine its whole galaxy of hundreds of billions of stars."],
    fact: "Black holes themselves are dark, but the matter around them can be the brightest light source in the universe.",
    quiz: [
      { q: "What makes a quasar shine?", o: ["The black hole itself glows", "Super-hot gas falling into a black hole", "A giant star", "Dark matter"], a: 1, why: "The light comes from the accretion disk, before matter crosses the horizon." },
      { q: "Which turns more of its mass into energy?", o: ["Fusion in stars", "Matter falling into a black hole", "Burning coal", "They're all about equal"], a: 1, why: "Accretion releases around 10% or more, versus about 0.7% for fusion." }],
    watch: "quasars accretion disk explained" },

  { title: "Neutron stars", tag: "Stars",
    body: ["When a massive star collapses but isn't quite heavy enough to form a black hole, its core becomes a neutron star.",
      "It packs more mass than the Sun into a ball about 20 km across. A teaspoon of it would weigh around a billion tonnes on Earth.",
      "Some spin hundreds of times per second and sweep beams of radio waves across space like a lighthouse. These are pulsars."],
    fact: "The first pulsar was found by Jocelyn Bell Burnell in 1967. The signal was so regular it was jokingly labeled LGM-1, for Little Green Men.",
    quiz: [
      { q: "About how wide is a neutron star?", o: ["20 km", "2,000 km", "The size of Earth", "The size of the Sun"], a: 0, why: "Over a solar mass crammed into a city-sized sphere." },
      { q: "A pulsar is…", o: ["A pulsing nebula", "A spinning neutron star sweeping beams", "A black hole that blinks", "A variable red giant"], a: 1, why: "We see a pulse each time its beam points at us." }],
    watch: "neutron stars explained" },

  { title: "Nothing beats light", tag: "Relativity",
    body: ["Special relativity rests on one surprising fact: every observer measures the same speed of light, about 300,000 km per second, no matter how they move.",
      "To keep that true, time and space must flex. Moving clocks tick slower and moving objects shrink along their direction of travel.",
      "Real proof: muons made high in the atmosphere live so briefly they shouldn't reach the ground. They do, because from our view their clocks run slow."],
    fact: "To a photon, if you could ride along, no time would pass at all between leaving a star and hitting your eye.",
    quiz: [
      { q: "Why do muons from the upper atmosphere reach the ground?", o: ["They move faster than light", "Time dilation stretches their lifetime", "Gravity pulls them", "They're constantly recreated"], a: 1, why: "Their fast motion slows their clocks from our point of view." },
      { q: "If you chase a light beam at half light speed, you measure its speed as…", o: ["Half the speed of light", "The full speed of light", "1.5× the speed of light", "Zero"], a: 1, why: "Light's speed is the same for every observer." }],
    watch: "special relativity time dilation explained" },

  { title: "E = mc²", tag: "Relativity",
    body: ["Mass and energy are two forms of the same thing. Because c² is enormous, a tiny bit of mass equals a huge amount of energy.",
      "The Sun fuses hydrogen into helium, and the helium weighs slightly less. That missing mass, about 4 million tonnes every second, leaves as sunlight.",
      "Most of your own mass isn't the mass of quarks. It's the energy binding quarks together inside protons and neutrons."],
    fact: "The Sun has been converting 4 million tonnes per second for 4.6 billion years and has still used only a tiny fraction of its mass.",
    quiz: [
      { q: "Where does the Sun's energy come from?", o: ["Burning like a fire", "Mass converted to energy in fusion", "Gravity heating alone", "Radioactive decay"], a: 1, why: "Fused helium weighs less than the hydrogen that made it; the difference is released as energy." },
      { q: "Most of the mass of a proton comes from…", o: ["The quarks' own mass", "Binding energy holding the quarks together", "Electrons", "Dark matter"], a: 1, why: "Quark masses add up to only about 1% of the proton's mass." }],
    watch: "E=mc2 explained what it really means" },

  { title: "Looking back in time", tag: "Universe",
    body: ["Light takes time to travel. So when you look at anything, you see it as it was when the light left it.",
      "The Sun you see is about 8 minutes 20 seconds old. The Andromeda Galaxy, visible by eye on a dark night, is about 2.5 million years old.",
      "Telescopes like James Webb see galaxies as they were over 13 billion years ago, a few hundred million years after the Big Bang."],
    fact: "If the Sun vanished, Earth would keep orbiting for about 8 minutes, because gravity also travels at the speed of light.",
    quiz: [
      { q: "Andromeda as you see it tonight is how it looked…", o: ["Tonight", "8 minutes ago", "About 2.5 million years ago", "13 billion years ago"], a: 2, why: "Its light has traveled about 2.5 million years to reach you." },
      { q: "If the Sun disappeared, how soon would Earth's orbit change?", o: ["Instantly", "About 8 minutes later", "A year later", "Never"], a: 1, why: "Changes in gravity travel at light speed." }],
    watch: "James Webb telescope looking back in time" },

  { title: "The expanding universe", tag: "Universe",
    body: ["In the 1920s astronomers found that distant galaxies are moving away from us, and the farther they are, the faster they recede.",
      "It's not that we're at the center. Space itself is stretching, so every galaxy sees the others moving away, like dots on an inflating balloon.",
      "The universe is about 13.8 billion years old, yet the observable universe is about 46 billion light-years in radius, because space kept stretching while the light traveled."],
    fact: "Expansion doesn't pull apart galaxies, stars, or you. Gravity and other forces hold bound things together.",
    quiz: [
      { q: "Why do distant galaxies move away from us?", o: ["We're at the center of an explosion", "Space itself is expanding", "They're fleeing our gravity", "An illusion of light"], a: 1, why: "Every point sees all others receding, so there's no special center." },
      { q: "Can the observable universe's radius be bigger than 13.8 billion light-years?", o: ["No, impossible", "Yes, about 46 billion, because space stretched", "Only in theory", "It's exactly 13.8"], a: 1, why: "Light's source moved farther away as space expanded during the journey." }],
    watch: "expanding universe explained" },

  { title: "The Big Bang's afterglow", tag: "Universe",
    body: ["For its first 380,000 years the universe was a hot, glowing fog that light couldn't cross. When it cooled enough for atoms to form, light finally flew free.",
      "That light is still everywhere. Stretched by expansion, it's now microwaves at about 2.7 degrees above absolute zero: the cosmic microwave background.",
      "Its tiny ripples, about 1 part in 100,000, are the seeds that later grew into galaxies."],
    fact: "A small part of the static on an old analog TV came from the cosmic microwave background.",
    quiz: [
      { q: "The cosmic microwave background was released when…", o: ["The first stars formed", "Atoms formed and the universe became transparent", "The Sun formed", "Galaxies collided"], a: 1, why: "About 380,000 years after the Big Bang." },
      { q: "What is its temperature today?", o: ["About 2.7 K", "About 270 K", "About 3,000 K", "Absolute zero"], a: 0, why: "It cooled from about 3,000 K as the universe expanded." }],
    watch: "cosmic microwave background explained" },

  { title: "Dark matter", tag: "Universe",
    body: ["Stars at the edges of galaxies orbit far too fast. With only the matter we can see, galaxies should fly apart.",
      "Something unseen adds gravity. We call it dark matter: it doesn't emit or absorb light, but it does pull.",
      "Measurements suggest about 85% of all matter is dark. We still don't know what it is, despite decades of searching."],
    fact: "In the Bullet Cluster, two galaxy clusters collided. The hot gas slowed down, but most of the mass, mapped by bent light, kept going: strong evidence for dark matter.",
    quiz: [
      { q: "What first suggested dark matter?", o: ["Black hole images", "Stars orbiting galaxies too fast", "The Big Bang", "Comets"], a: 1, why: "Galaxy rotation curves need more mass than we can see." },
      { q: "Roughly what share of all matter is dark matter?", o: ["5%", "25%", "50%", "85%"], a: 3, why: "Ordinary matter is only about 1 in 6 parts of all matter." }],
    watch: "dark matter explained" },

  { title: "Dark energy", tag: "Universe",
    body: ["In 1998, two teams measuring exploding stars expected to find the universe's expansion slowing down. It was speeding up.",
      "Whatever drives this acceleration is called dark energy. It seems to make up about 68% of the energy content of the universe.",
      "Its nature is one of the biggest open questions in physics. Recent surveys even hint it may change over time."],
    fact: "Ordinary matter, everything made of atoms, is only about 5% of the universe.",
    quiz: [
      { q: "Dark energy explains…", o: ["Why galaxies spin fast", "Why the expansion is speeding up", "Black hole jets", "Why stars shine"], a: 1, why: "Galaxy spin points to dark matter; accelerating expansion points to dark energy." },
      { q: "About how much of the universe is ordinary atomic matter?", o: ["5%", "27%", "50%", "95%"], a: 0, why: "Roughly 5% atoms, 27% dark matter, 68% dark energy." }],
    watch: "dark energy accelerating universe explained" },

  { title: "The double-slit experiment", tag: "Quantum",
    body: ["Fire single electrons, one at a time, at a wall with two slits. Each lands as a single dot on the screen behind, like a particle.",
      "But after thousands, the dots build an interference pattern, as if each electron passed through both slits like a wave.",
      "Check which slit each electron goes through and the pattern disappears. Measuring changes the outcome. This is the heart of quantum weirdness."],
    fact: "The experiment has been done with molecules of more than 2,000 atoms, and they still interfere.",
    quiz: [
      { q: "What happens when you measure which slit the electron uses?", o: ["Nothing changes", "The interference pattern disappears", "The electron splits", "It goes through neither"], a: 1, why: "Gaining which-path information destroys interference." },
      { q: "Each single electron hits the screen as…", o: ["A spread-out wave", "A single dot", "Two dots", "Nothing"], a: 1, why: "The wave-like pattern only appears from many hits." }],
    watch: "double slit experiment explained" },

  { title: "Uncertainty", tag: "Quantum",
    body: ["Heisenberg's uncertainty principle: the more precisely you know a particle's position, the less precisely its momentum can be known, and vice versa.",
      "It's not about clumsy instruments. Particles simply don't have exact values of both at once.",
      "It explains why atoms don't collapse: an electron squeezed into the nucleus would have a huge spread of momentum, so it stays spread out around it."],
    fact: "Even empty space jiggles with energy because of uncertainty. This vacuum energy produces measurable effects like the Casimir force.",
    quiz: [
      { q: "The uncertainty principle exists because…", o: ["Our instruments are imperfect", "Particles don't have exact position and momentum at once", "Light is too slow", "Of gravity"], a: 1, why: "It's a feature of nature, not of measuring tools." },
      { q: "Uncertainty helps explain why…", o: ["Atoms don't collapse", "The sky is blue", "Planets orbit", "Ice floats"], a: 0, why: "Confining an electron too tightly costs a lot of energy." }],
    watch: "Heisenberg uncertainty principle explained" },

  { title: "Quantum tunneling powers the Sun", tag: "Quantum",
    body: ["Protons repel each other. Even at the Sun's 15-million-degree core, they mostly don't have enough energy to get close enough to fuse.",
      "Quantum mechanics lets particles sometimes pass through barriers they can't climb over. This is tunneling.",
      "Without tunneling the Sun couldn't shine the way it does. The same effect is used in flash memory and scanning tunneling microscopes."],
    fact: "A given proton in the Sun's core waits on average billions of years before fusing. There are just so many that the Sun still shines brightly.",
    quiz: [
      { q: "Quantum tunneling lets particles…", o: ["Move faster than light", "Pass through energy barriers", "Become invisible", "Stop time"], a: 1, why: "There's a small probability of appearing on the other side of a barrier." },
      { q: "Without tunneling, the Sun would…", o: ["Shine the same", "Not fuse hydrogen the way it does", "Be hotter", "Become a black hole"], a: 1, why: "Classical physics says protons in the core mostly can't get close enough to fuse." }],
    watch: "quantum tunneling sun fusion explained" },

  { title: "We are made of star stuff", tag: "Stars",
    body: ["The Big Bang made almost only hydrogen and helium. Nearly everything else came later, from stars.",
      "Stars fuse light elements into heavier ones, up to iron. Massive stars that explode as supernovae scatter these elements into space.",
      "Many of the heaviest elements, like gold and platinum, are thought to come largely from neutron star collisions."],
    fact: "The calcium in your bones and the iron in your blood were made inside stars that died before the Sun was born.",
    quiz: [
      { q: "Where did most of the carbon and oxygen in your body come from?", o: ["The Big Bang", "Inside stars", "Earth's core", "Comets"], a: 1, why: "The Big Bang made mostly hydrogen and helium; stars made the rest." },
      { q: "Much of the universe's gold likely comes from…", o: ["Ordinary stars", "Neutron star collisions", "Black hole jets", "The Sun"], a: 1, why: "The 2017 neutron star merger showed these events forge heavy elements." }],
    watch: "where do elements come from stars supernova" },

  { title: "The Sun's future", tag: "Stars",
    body: ["The Sun is about 4.6 billion years old and roughly halfway through its life on hydrogen.",
      "In about 5 billion years it will swell into a red giant, possibly engulfing Mercury and Venus. Earth's fate is uncertain.",
      "Then it will shed its outer layers into a glowing planetary nebula and leave behind a white dwarf about the size of Earth. It's far too light to become a black hole."],
    fact: "The Sun slowly brightens over time. In about a billion years it may be hot enough to boil away Earth's oceans, long before the red giant phase.",
    quiz: [
      { q: "Will the Sun become a black hole?", o: ["Yes", "No, it's not massive enough", "Only if it collides", "It already is"], a: 1, why: "It will end as a white dwarf." },
      { q: "What comes after the Sun's red giant phase?", o: ["Supernova", "A white dwarf with a planetary nebula", "A neutron star", "It just goes dark immediately"], a: 1, why: "Sun-like stars shed their outer layers gently." }],
    watch: "what will happen when the sun dies" },

  { title: "Spinning black holes drag space", tag: "Black holes",
    body: ["Real black holes spin, some at close to the maximum speed theory allows.",
      "A spinning mass drags spacetime around with it, called frame dragging. Near a spinning black hole there's a region, the ergosphere, where nothing can stay still relative to distant stars.",
      "Frame dragging has been measured even around Earth, by the Gravity Probe B satellite."],
    fact: "In theory you could extract energy from a spinning black hole's ergosphere. This idea is called the Penrose process.",
    quiz: [
      { q: "What is frame dragging?", o: ["Black holes pulling in light", "Rotating mass twisting spacetime", "Gas friction", "A camera effect"], a: 1, why: "Spacetime itself is dragged around by rotation." },
      { q: "The ergosphere is…", o: ["Inside the horizon", "A region outside a spinning black hole where you must rotate", "The accretion disk", "The jet"], a: 1, why: "It lies outside the event horizon, so escape is still possible from it." }],
    watch: "rotating black hole ergosphere explained" },

  { title: "Wormholes", tag: "Relativity",
    body: ["General relativity allows, on paper, tunnels connecting distant parts of space: wormholes.",
      "The simple versions would pinch shut too fast for anything, even light, to cross.",
      "Keeping one open would need exotic matter with negative energy in large amounts. We've never seen such matter, so wormholes remain purely theoretical."],
    fact: "Einstein and Nathan Rosen described a wormhole-like bridge in 1935, which is why they're sometimes called Einstein–Rosen bridges.",
    quiz: [
      { q: "Have wormholes been observed?", o: ["Yes, many", "No, they're theoretical", "Yes, one near Earth", "Yes, by LIGO"], a: 1, why: "They're allowed mathematically but never observed." },
      { q: "Keeping a wormhole open would need…", o: ["A lot of normal matter", "Exotic matter with negative energy", "A spinning black hole", "Dark energy only"], a: 1, why: "Without it, the throat pinches shut." }],
    watch: "wormholes explained physics" },

  { title: "The scale of the galaxy", tag: "Universe",
    body: ["The Milky Way is about 100,000 light-years across and holds somewhere around 100 to 400 billion stars.",
      "The Sun sits about 26,000 light-years from the center and takes around 230 million years to orbit once.",
      "Most stars appear to have planets. Thousands of planets around other stars have been confirmed since the first ones in the 1990s."],
    fact: "The last time the Sun was in its current spot in the galaxy, the first dinosaurs hadn't appeared yet.",
    quiz: [
      { q: "How long does the Sun take to orbit the galaxy?", o: ["1 year", "230 thousand years", "About 230 million years", "13.8 billion years"], a: 2, why: "One galactic year is about 230 million years." },
      { q: "How wide is the Milky Way, roughly?", o: ["100 light-years", "100,000 light-years", "100 million light-years", "1 light-year"], a: 1, why: "About 100,000 light-years across." }],
    watch: "how big is the milky way" },

  { title: "Black holes and entropy", tag: "Black holes",
    body: ["Entropy measures disorder, roughly how many ways a system's parts can be arranged. It never decreases overall: the second law of thermodynamics.",
      "Throw something into a black hole and its entropy seems to vanish. Jacob Bekenstein argued black holes must have entropy themselves.",
      "Remarkably, a black hole's entropy depends on the area of its horizon, not its volume. This clue led to the holographic principle: a region's information may be stored on its boundary."],
    fact: "A black hole holds the most entropy that can be packed into any region of space of its size.",
    quiz: [
      { q: "A black hole's entropy is proportional to its…", o: ["Volume", "Horizon area", "Temperature", "Spin only"], a: 1, why: "The Bekenstein–Hawking entropy scales with the horizon's area." },
      { q: "Which law led Bekenstein to give black holes entropy?", o: ["Newton's first law", "The second law of thermodynamics", "Hubble's law", "Ohm's law"], a: 1, why: "Otherwise dropping things in would decrease the universe's entropy." }],
    watch: "black hole entropy holographic principle" }
];
