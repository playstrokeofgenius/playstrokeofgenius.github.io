// Stroke of Genius question bank. One per line: difficulty 1-5 | question | accepted answers, split by /
// The first answer is the one shown. (Words in brackets) are optional: "(Isaac) Newton" takes Newton or Isaac Newton.
// Spelling slips, "the", plurals and number words are handled in engine.js, so only list truly different answers.
// 1 warm-up, 2 easy, 3 medium, 4 hard, 5 brutal.
const CATS = {
  geo: "Geography", sci: "Science and body", ani: "Animals and nature", his: "History and civics", wrd: "Words and phrases",
  fod: "Food and drink", scr: "Movies and TV", mus: "Music", spo: "Sports", brd: "Brands and tech", hom: "Everyday life", art: "Books and art", gam: "Games and internet",
};
const BANK_TEXT = {
geo: `
1|Which country is famously shaped like a boot?|Italy
1|Which U.S. state is shaped like a mitten?|Michigan
1|Which country has a maple leaf on its flag?|Canada
1|How many continents are there?|7
1|What is the capital of France?|Paris
1|Which is the largest ocean?|Pacific (Ocean)
1|In which country are the pyramids of Giza?|Egypt
1|What is the capital of Japan?|Tokyo
1|What is the tallest mountain in the world?|(Mount) Everest/Mt Everest
1|How many states are in the USA?|50
1|What is the currency of Japan?|yen
1|What is the largest U.S. state by area?|Alaska
1|Which ocean is the Bermuda Triangle in?|Atlantic (Ocean)
1|What country is home to the Eiffel Tower?|France
1|What country has a capital called London?|England/United Kingdom/UK/Great Britain/Britain
1|What ocean is off the coast of California?|Pacific (Ocean)
1|What country sits directly north of the United States?|Canada
1|What country sits directly south of the United States?|Mexico
1|Which continent is also a country?|Australia
2|Which river runs through London?|(River) Thames
2|Which U.S. city is nicknamed the Windy City?|Chicago
2|What do you call land surrounded by water on three sides?|peninsula
2|Which U.S. state would you visit to see the Everglades?|Florida
3|Machu Picchu is in which country?|Peru
4|Which strait separates Spain from Morocco?|(Strait of) Gibraltar
4|What is the capital of Australia?|Canberra
2|What is the largest hot desert in the world?|Sahara
3|What is the capital of Canada?|Ottawa
3|Which language has the most native speakers?|Mandarin (Chinese)/Chinese
3|Which ocean contains the Mariana Trench?|Pacific (Ocean)
2|What is the smallest U.S. state by area?|Rhode Island
2|What is the smallest country in the world by area?|Vatican (City)/the Vatican
4|What is the currency of Switzerland?|(Swiss) franc/francs
2|Which country has the largest population?|India
2|What is the longest river in South America?|Amazon (River)
2|Which U.S. city is nicknamed the Big Apple?|New York City/New York/NYC
2|Which U.S. city is nicknamed Sin City?|Las Vegas/Vegas
2|Which U.S. city is nicknamed the Mile High City?|Denver
3|Which U.S. city is nicknamed the Motor City?|Detroit
3|Which U.S. city is nicknamed the Emerald City?|Seattle
2|Which U.S. city is nicknamed the City of Angels?|Los Angeles/LA
3|Which U.S. city is nicknamed Music City?|Nashville
2|Which U.S. state is nicknamed the Sunshine State?|Florida
2|Which U.S. state is nicknamed the Lone Star State?|Texas
2|Which U.S. state is nicknamed the Golden State?|California
2|Which U.S. state is nicknamed the Aloha State?|Hawaii
2|What is the capital of Italy?|Rome
2|What is the capital of Spain?|Madrid
2|What is the capital of Germany?|Berlin
2|What is the capital of Egypt?|Cairo
2|What is the capital of Ireland?|Dublin
2|What is the capital of China?|Beijing
2|What is the capital of Russia?|Moscow
2|What is the capital of Cuba?|Havana
2|What is the capital of Texas?|Austin
2|What is the capital of Hawaii?|Honolulu
2|What is the capital of Georgia, the U.S. state?|Atlanta
2|What is the capital of Massachusetts?|Boston
2|What is the capital of Arizona?|Phoenix
2|Name a U.S. state that starts with the letter O.|Ohio/Oklahoma/Oregon
2|Name a U.S. state that starts with the letter W.|Washington/West Virginia/Wisconsin/Wyoming
4|Which Great Lake sits entirely inside the United States?|(Lake) Michigan
4|Thailand used to be known by what name?|Siam
4|What is a narrow strip of land joining two bigger pieces of land?|Isthmus
5|Which country completely surrounds Lesotho?|South Africa
4|Which country has the only national flag that isn't a rectangle or square?|Nepal
5|What is the capital of Morocco?|Rabat
4|Dubrovnik's old walled city is in which country?|Croatia
3|Haiti shares an island with which country?|Dominican Republic/the DR/DR
5|Which mountains form the traditional border between Europe and Asia in Russia?|Urals/Ural Mountains/Ural
4|What is the capital of Turkey?|Ankara
4|What is the capital of Brazil?|Brasília
4|What is the capital of New Zealand?|Wellington
5|What is the deepest lake in the world?|(Lake) Baikal
3|Which country has the longest coastline?|Canada
4|Which is the only U.S. state with a one-syllable name?|Maine
3|Which U.S. state is nicknamed the Garden State?|New Jersey
3|Which U.S. state is nicknamed the Peach State?|Georgia
4|Which U.S. state is nicknamed the Hoosier State?|Indiana
4|Which U.S. state is nicknamed the Silver State?|Nevada
4|Which U.S. state is nicknamed the Show Me State?|Missouri
2|Which U.S. state is nicknamed the Empire State?|New York
1|Which U.S. state is nicknamed the Grand Canyon State?|Arizona
3|What is the capital of California?|Sacramento
3|What is the capital of Florida?|Tallahassee
3|What is the capital of New York State?|Albany
3|What is the capital of Louisiana?|Baton Rouge
4|What is the capital of Michigan?|Lansing
4|What is the capital of Illinois?|Springfield
4|What is the capital of Alaska?|Juneau
3|What is the capital of Tennessee?|Nashville
4|What is the capital of Norway?|Oslo
4|What is the capital of Austria?|Vienna
4|What is the capital of Poland?|Warsaw
4|What is the capital of Portugal?|Lisbon
4|What is the capital of Hungary?|Budapest
3|What is the capital of India?|New Delhi/Delhi
4|What is the capital of Kenya?|Nairobi
4|What is the capital of Argentina?|Buenos Aires
4|What is the capital of Peru?|Lima
3|What is the capital of Thailand?|Bangkok
4|What is the capital of the Philippines?|Manila
4|What is the capital of Finland?|Helsinki
3|What is the capital of Ukraine?|Kyiv/Kiev
2|What famous canal connects the Atlantic and Pacific in Central America?|Panama (Canal)
2|What river carved the Grand Canyon?|Colorado (River)
3|What river runs through Paris?|Seine
2|What river runs through Cairo?|Nile
3|What two countries share the world's longest border?|Canada and the United States/US and Canada/Canada and US/USA and Canada/United States and Canada/America and Canada
4|Greenland is a self-governing territory of what kingdom?|Denmark/Kingdom of Denmark
2|What country has cities called Osaka and Kyoto?|Japan
4|What country is the island of Bali part of?|Indonesia
3|What country is the island of Sicily part of?|Italy
4|What country is the city of Marrakesh in?|Morocco
3|What country is the city of Istanbul in?|Turkey/Turkiye
5|What country would you visit to see Angkor Wat?|Cambodia
4|What country would you visit to see Petra, the city carved in rock?|Jordan
2|What country would you visit to see Stonehenge?|England/United Kingdom/UK
2|What country is Mount Fuji in?|Japan
4|What country is Mount Kilimanjaro in?|Tanzania
3|What mountain range is Mount Everest in?|Himalayas/Himalaya
3|What mountain range runs down the west side of South America?|Andes
2|What mountain range runs through Colorado?|Rockies/Rocky Mountains
2|Name a U.S. state that starts with the letter K.|Kansas/Kentucky
2|Name one of the four U.S. states that meet at the Four Corners.|Colorado/Utah/Arizona/New Mexico
2|Name one of the five Great Lakes.|Superior/Michigan/Huron/Erie/Ontario/Lake Superior/Lake Michigan/Lake Huron/Lake Erie/Lake Ontario
2|Name one of the countries in the United Kingdom.|England/Scotland/Wales/Northern Ireland
5|What is the capital of Vermont?|Montpelier
5|What is the capital of Slovenia?|Ljubljana
5|Dutch is the official language of which South American country?|Suriname
5|Which country was once known as Abyssinia?|Ethiopia
5|Which U.S. state has the city of Truth or Consequences?|New Mexico
4|Which letter does not appear in any U.S. state name?|Q
5|What is the capital of Mongolia?|Ulaanbaatar/Ulan Bator
5|Which country has the most time zones, including territories?|France
5|What is the largest country in Africa by area?|Algeria
4|Which U.S. state is nicknamed the Beehive State?|Utah
3|Which U.S. state is nicknamed the Buckeye State?|Ohio
4|Which U.S. state is nicknamed the Volunteer State?|Tennessee
4|Which U.S. state is nicknamed the Badger State?|Wisconsin
4|Which U.S. state is nicknamed the Granite State?|New Hampshire
4|Which U.S. state is nicknamed the Pelican State?|Louisiana
5|What is the capital of South Dakota?|Pierre
5|What is the capital of Kentucky?|Frankfort
4|What is the capital of Nevada?|Carson City
5|What is the capital of Maine?|Augusta
5|What is the capital of Romania?|Bucharest
5|What is the capital of Croatia?|Zagreb
4|What is the capital of Colombia?|Bogota
5|What is the capital of Venezuela?|Caracas
4|What is the capital of Vietnam?|Hanoi
5|What is the capital of Lebanon?|Beirut
5|What is the capital of Ethiopia?|Addis Ababa
5|What is the capital of Nepal?|Kathmandu/Katmandu
4|What tiny country sits between France and Spain?|Andorra
3|What country is an island city-state at the tip of Malaysia?|Singapore
3|What country is shaped long and thin along South America's Pacific coast?|Chile
3|What country's capital is Reykjavik?|Iceland
5|What U.S. state touches eight other states, along with Missouri?|Tennessee
3|What U.S. state is famous for growing Kona coffee?|Hawaii
3|What U.S. state has the most coastline?|Alaska
4|What sea is so salty you can float in it easily?|Dead Sea
5|What do you call a ring-shaped coral island?|atoll
3|What do you call a group or chain of islands?|archipelago
2|What do you call the imaginary line at zero degrees latitude?|equator
3|What do you call the line at zero degrees longitude?|prime meridian/greenwich meridian
3|What do you call a triangle of land where a river meets the sea?|delta/river delta
5|Name one of the three Baltic countries.|Estonia/Latvia/Lithuania
3|Name a country that borders Switzerland.|France/Germany/Austria/Italy/Liechtenstein
5|What is the capital of Burkina Faso?|Ouagadougou
5|The breakaway region of Transnistria lies inside which country?|Moldova
5|What is the capital of Kyrgyzstan?|Bishkek
5|In which city is the Alhambra palace?|Granada
5|Which country has the most islands?|Sweden
5|Which U.S. state is nicknamed the Treasure State?|Montana
5|Which U.S. state is nicknamed the Nutmeg State?|Connecticut
5|What is the capital of Senegal?|Dakar
5|What is the capital of Uruguay?|Montevideo
5|What is the capital of Laos?|Vientiane
5|What is the capital of Azerbaijan?|Baku
5|What is the capital of Estonia?|Tallinn
5|What is the capital of Zambia?|Lusaka
5|What do you call a winding bend in a river, starting with M?|meander
4|What do you call a deep, narrow sea inlet carved by a glacier?|fjord/fiord
4|Name one of the two landlocked countries in South America.|Bolivia/Paraguay
4|What country used to be called Persia?|Iran
5|What country used to be called Ceylon?|Sri Lanka
5|What country used to be called Burma?|Myanmar
3|What city used to be called Constantinople?|Istanbul
3|Which South American country is named after the equator?|Ecuador
5|What is the smallest country on the African mainland?|(The) Gambia
4|What is the only U.S. state you can type using one row of a keyboard?|Alaska
5|What is the only sea in the world with no coastline?|Sargasso (Sea)
4|What is the only country whose name starts with the letter O?|Oman
3|What is the only continent with land in all four hemispheres?|Africa
5|Which country's flag is this?|Bhutan|flag-bt
5|Which country's flag is this?|Cyprus|flag-cy
2|Which country is this?|Japan|map-japan
3|Which country is this?|United Kingdom/UK/Great Britain/Britain|map-uk
2|Which country is this?|Mexico|map-mexico
4|Which country is this?|Norway|map-norway
4|Which country is this?|Cuba|map-cuba
2|Which U.S. state is this?|Michigan|map-michigan
2|Which U.S. state is this?|Louisiana|map-louisiana
2|Which U.S. state is this?|Oklahoma|map-oklahoma
5|Which European country has a town called Hell that freezes over most winters?|Norway
3|Which state has a city called North Pole, where letters to Santa get answered?|Alaska
`,
sci: `
1|What do you call an animal that only eats plants?|herbivore/vegetarian/vegan
1|What is H2O better known as?|water
2|What is the largest planet in our solar system?|Jupiter
1|At what temperature does water freeze in Fahrenheit?|32
1|Which planet is known as the Red Planet?|Mars
1|What is the hardest natural substance?|Diamond
1|Which gas do plants absorb from the air?|carbon dioxide/CO2
3|What is the longest bone in the human body?|Femur
1|What star is at the center of our solar system?|the Sun/Sol
1|What planet do we live on?|Earth
1|What do you call frozen water?|ice
1|How many senses do people traditionally have?|5
1|What organ pumps blood around your body?|heart
1|What organ do you think with?|brain
1|What do your lungs breathe in that keeps you alive?|oxygen/air
2|What tool measures air pressure?|Barometer
2|Which part of the cell is called its powerhouse?|mitochondria/mitochondrion
4|What is the medical name for the kneecap?|Patella
3|What do you call a scientist who studies earthquakes?|Seismologist
2|Which gas makes balloons float and voices squeaky?|Helium
3|What is the chemical symbol for gold?|Au
2|Which planet is closest to the Sun?|Mercury
3|How many bones are in the adult human body?|206
2|Which element has atomic number 1?|Hydrogen
3|What is the smallest prime number?|2
3|Which organ produces insulin?|Pancreas
3|What is the hottest planet in our solar system?|Venus
3|What is the most abundant gas in Earth's atmosphere?|Nitrogen
2|Which planet has the Great Red Spot?|Jupiter
2|Which vitamin does your body make from sunlight?|vitamin D/D
2|Which metal is a liquid at room temperature?|Mercury
2|What is the chemical symbol for sodium?|Na
2|Which scientist proposed the three laws of motion?|(Isaac) Newton/Sir Isaac Newton
2|What planet has the most famous rings?|Saturn
2|What planet is farthest from the Sun?|Neptune
2|What used to be the ninth planet?|Pluto
2|What galaxy do we live in?|Milky Way
2|What force pulls things toward the ground?|gravity
3|What do you call a scientist who studies stars and planets?|astronomer
2|What do you call molten rock once it reaches the surface?|lava
3|What do you call molten rock while it's still underground?|magma
2|What is the largest organ of the human body?|skin
2|What are the colored parts of your eyes called?|iris/irises
2|What do you call the black dot in the middle of your eye?|pupil
2|What do you call a doctor who works on teeth?|dentist
3|What do you call a doctor for children?|pediatrician
3|What is the green stuff in plants called?|chlorophyll
2|What do you call the process where plants make food from sunlight?|photosynthesis
3|What is the chemical symbol for iron?|Fe
4|What is the chemical symbol for silver?|Ag
2|What is the chemical symbol for oxygen?|O
2|What is the chemical symbol for carbon?|C
3|What is table salt's chemical name?|sodium chloride/NaCl
3|What is the medical term for high blood pressure?|hypertension
4|What is the process of a solid turning straight into a gas?|Sublimation
3|What is a liquid with a pH of 7 called?|Neutral
2|Which mineral do your bones store the most of?|Calcium
4|What is the clear front window of the eye called?|cornea
5|Which scale rates the hardness of minerals?|Mohs (scale)
4|What metal is mixed with copper to make bronze?|Tin
4|What is the medical name for the collarbone?|Clavicle
3|Which body part contains the hammer, anvil and stirrup?|Ear
3|Which blood type is the universal donor?|O negative/O-/O neg
5|What is the chemical symbol for tungsten?|W
4|Which planet rotates on its side?|Uranus
3|Which element has the symbol K?|Potassium
5|What is the largest moon of Saturn?|Titan
4|What is the largest internal organ in the human body?|Liver
4|Which planet has the most known moons?|Saturn
5|What does the 'D' in DNA stand for?|deoxyribonucleic/deoxyribose/deoxyribo/deoxy
4|How many teeth does an adult human usually have?|32
4|What is the chemical symbol for lead?|Pb
4|What is the chemical symbol for copper?|Cu
2|What is the chemical symbol for helium?|He
4|What element's symbol is Hg?|mercury
3|What element is diamond made of?|carbon
3|What gas gives soda its fizz?|carbon dioxide/CO2/carbonation
2|What gas do we breathe out?|carbon dioxide/CO2
2|What element do we use in old glowing signs, starting with N?|neon
2|What instrument lets you see tiny things?|microscope
3|What instrument do doctors use to listen to your heart?|stethoscope
2|What is normal body temperature in Fahrenheit, traditionally?|98.6/98/99
2|What temperature does water boil at in Celsius?|100
3|What temperature does water boil at in Fahrenheit?|212
3|What is the medical name for the thigh bone?|femur
4|What is the medical name for the shoulder blade?|scapula
4|What is the medical name for the jawbone?|mandible
4|What is the medical name for the breastbone?|sternum
5|What is the medical name for your belly button?|navel/umbilicus
4|What is the medical name for the windpipe?|trachea
3|What tube carries food from your mouth to your stomach?|esophagus/oesophagus
3|What do you call the muscle under your lungs that helps you breathe?|diaphragm
4|What tissue connects muscle to bone?|tendon/tendons
4|What tissue connects bone to bone?|ligament/ligaments
2|What is the large muscle on the front of your upper arm?|bicep/biceps
2|What muscle is on the back of your lower leg?|calf/gastrocnemius
2|What is the heel tendon named after a Greek hero?|Achilles (tendon)
3|What cells in your blood fight infection?|white (blood cells)/white blood cell/leukocytes
4|What part of blood carries oxygen, starting with H?|hemoglobin/haemoglobin
4|What do you call the tiny cells that help blood clot?|platelets/platelet
2|What disease makes blood sugar run too high and is often treated with insulin?|diabetes
2|What do you call a broken bone in medical terms?|fracture
3|What do you call an injury where a joint pops out of place?|dislocation/dislocated
4|What disease do you get from not enough vitamin C?|scurvy
3|What vitamin are carrots known for?|vitamin A/A
2|What vitamin are oranges known for?|vitamin C/C
2|What hormone gets you ready for "fight or flight"?|adrenaline/epinephrine
3|What do you call the hormone that helps you sleep?|melatonin
3|What sleep stage has the most vivid dreams, in three letters?|REM/rapid eye movement
3|What do you call a loud nighttime breathing problem that stops airflow?|sleep apnea/apnea
5|What is the medical word for hiccups?|Singultus
5|Which element is named after the Greek word for the Sun?|Helium
5|What is the smallest bone in the human body?|stapes/stirrup
4|Which part of the brain is most linked with balance and coordination?|Cerebellum
5|What is the point in an orbit where a planet is closest to the Sun?|Perihelion
5|What is the rarest of the 8 main blood types?|AB negative/AB-/AB neg
5|Which planet has the shortest day?|Jupiter
3|How many chambers does the human heart have?|4
5|How many pairs of ribs do most people have?|12
3|How many chromosomes does a typical human cell have?|46
3|What is the largest artery in the body?|aorta
4|What big vein runs down the side of your neck?|jugular (vein)
3|What do you call the largest muscle in the human body?|gluteus maximus/glute/glutes/butt
3|What do you call the bone at the very bottom of your spine?|tailbone/coccyx
2|What do you call the center of an atom?|nucleus
2|What particle in an atom has a negative charge?|electron/electrons
3|What particle in an atom has no charge?|neutron/neutrons
3|What do you call a positively or negatively charged atom?|ion
4|What do you call atoms of the same element with different numbers of neutrons?|isotope/isotopes
3|What do you call a substance that speeds up a reaction without being used up?|catalyst/enzyme
4|What unit measures electrical resistance?|ohm/ohms
4|What unit measures electric current?|amp/amps/ampere/amperes
3|What unit measures sound volume?|decibel/decibels
3|What unit measures power, as on a light bulb?|watt/watts
4|What unit measures frequency?|hertz/Hz
4|What scale measures tornado strength?|Fujita (scale)/enhanced Fujita/EF scale
4|What do you call fluffy white fair-weather clouds?|cumulus
5|What do you call the thin, wispy, high clouds?|cirrus
5|What layer of the atmosphere do we live in?|troposphere
3|What layer of gas protects us from the Sun's UV rays?|ozone (layer)
3|What do you call rock formed from cooled lava?|igneous (rock)
3|What do you call rock formed from layers of sand and mud?|sedimentary (rock)
3|What do you call the supercontinent all land was once part of?|Pangaea/Pangea
2|What do you call the Moon passing between Earth and the Sun?|solar eclipse
4|What planet spins backward compared to most, and is the brightest in our sky?|Venus
4|What comet returns about every 76 years?|Halley's (Comet)/Halley/Halleys Comet
5|Which element was first called wolfram?|Tungsten
5|What is the study of fungi called?|Mycology
5|What do you call the speed something needs to leave Earth's gravity?|escape velocity
5|What do you call the edge of a black hole you can't escape from?|event horizon
4|What is the coldest possible temperature called?|absolute zero
3|What law of motion says every action has an equal and opposite reaction?|third/Newton's third (law)/3rd/3
5|What do you call the study of insects?|entomology
4|What do you call the study of birds?|ornithology
5|What do you call the fluid in your joints?|synovial (fluid)
4|What is the hardest substance in the human body?|enamel/tooth enamel
3|Which organ can grow back after part of it is removed?|liver
4|Which planet has a day that lasts longer than its year?|Venus
4|What is the only letter that never appears on the periodic table?|J
5|Which particle carries the electromagnetic force?|photon/photons
4|Which common fruit is very slightly radioactive because of its potassium?|banana/bananas
5|What is the only planet in our solar system not named after a god or goddess?|Earth
3|What is this?|sundial/sun dial|thing-sundial
5|What is this desk toy called?|Newton's cradle|thing-newtonscradle
3|What is this?|protractor|thing-protractor
3|What does the "SPF" on sunscreen stand for?|sun protection factor/sunburn protection factor
3|How many sides does a snowflake usually have?|6
`,
ani: `
2|What is a group of lions called?|Pride
2|What is a baby frog called?|tadpole/polliwog
1|Which bird is known for repeating human words?|Parrot/myna/parakeet/mynah
1|How many legs does a spider have?|8
1|What is the tallest animal?|Giraffe
1|What do bees make?|Honey
1|What is the largest mammal?|blue whale/whale
1|What is the fastest land animal?|Cheetah
1|How many legs does an insect have?|6
4|What is a baby kangaroo called?|Joey
1|What animal says "moo"?|cow/cows
1|What animal is known as man's best friend?|dog/dogs
1|What animal carries its baby in a pouch and hops?|kangaroo
1|What animal has a trunk and big ears?|elephant
1|What animal has black and white stripes and looks like a horse?|zebra
1|What does a caterpillar turn into?|butterfly/moth
3|What is a female deer called?|Doe
2|What do pandas eat almost all day?|bamboo
3|Which sea creature has a male that carries the babies?|seahorse/sea horse
2|What is a beaver's home called?|lodge/dam
4|What color is a flamingo when it hatches?|gray/grey/white/gray and white
3|What is a group of crows called?|murder
5|What is a baby swan called?|Cygnet
4|How many hearts does an octopus have?|3
2|What is the only mammal capable of true flight?|bat/bats
2|What is a baby cat called?|kitten
2|What is a baby cow called?|calf
2|What is a baby sheep called?|lamb
3|What is a baby goat called?|kid
3|What is a baby horse called?|foal/colt/filly
2|What is a baby bear called?|cub
4|What is a baby goose called?|gosling
4|What is a baby owl called?|owlet
2|What is a group of wolves called?|pack
2|What is a group of fish called?|school/shoal
3|What is a group of bees called?|swarm/hive/colony
2|What is a group of cattle called?|herd
4|What is a group of geese on the ground called?|gaggle
2|What is a male chicken called?|rooster/cock
2|What is a female chicken called?|hen
3|What is a female sheep called?|ewe
2|What is a male sheep called?|ram
2|What is a female lion called?|lioness
2|What is a male deer called?|buck/stag/hart
3|What is a female horse called?|mare
3|What is a male horse called?|stallion
3|What is the largest cat in the world?|tiger/siberian tiger
2|What bird is a symbol of peace?|dove
1|What bird is the national symbol of the United States?|bald eagle/eagle
2|What bird can turn its head almost all the way around?|owl
2|What bird is famous for pecking holes in trees?|woodpecker
2|What black and white bird can't fly but swims beautifully?|penguin
2|What slow animal carries its house on its back and leaves slime?|snail
2|What sea creature has five arms and can regrow them?|starfish/sea star
2|What sea creature has eight arms?|octopus
2|What animal builds dams?|beaver
2|What animal sprays a stinky smell when scared?|skunk
2|What animal is covered in long, sharp quills?|porcupine/hedgehog
2|What lizard changes color?|chameleon
2|What is the largest species of penguin?|emperor (penguin)
2|What kind of animal is a Komodo dragon?|lizard/reptile
5|What are trees that lose their leaves each year called?|Deciduous
2|Which bird lays the largest egg?|Ostrich
4|What is the national animal of Scotland?|Unicorn
3|What color is a polar bear's skin?|Black
4|What is a baby eagle called?|eaglet
5|What is a baby eel called?|elver
5|What is a baby turkey called?|poult
4|What is a group of owls called?|parliament
3|What is a group of dolphins or whales called?|pod
5|What is a group of kangaroos called?|mob/troop
4|What is a group of monkeys called?|troop/barrel/tribe
2|What is a group of ants called?|colony/army
4|What is a female pig called?|sow
4|What is a male pig called?|boar
4|What is a female fox called?|vixen
4|What is a male goose called?|gander
5|What is a male swan called?|cob
2|What animal is a cross between a horse and a donkey?|mule/hinny
2|What is the largest land animal?|elephant/african elephant
2|What is the slowest mammal, which hangs in trees?|sloth
4|What is the largest shark?|whale shark
2|What is the largest rodent in the world?|capybara
2|What marsupial eats almost nothing but eucalyptus?|koala/koala bear
2|What Australian mammal lays eggs and has a duck-like bill?|platypus
2|What armored animal is famous for rolling into a ball?|armadillo/pangolin/pill bug
2|What growling Australian animal is also a whirling Looney Tunes character?|Tasmanian devil/Taz
4|What bird is known for building the largest nests in North America?|bald eagle/eagle
3|What pink bird stands on one leg?|flamingo
3|What is the fastest bird in a dive?|peregrine falcon/falcon
2|What kind of animal is a black widow?|spider
3|What kind of animal is a mako?|shark
3|What do you call an animal with a backbone?|vertebrate
2|What do you call an animal that hunts others for food?|predator/carnivore
2|What do you call the long winter sleep of bears?|hibernation/hibernate/torpor
2|What do you call the yearly travel of birds?|migration/migrate
2|What do you call an animal that eats both plants and meat?|omnivore
2|What dog breed has spots and rides with firefighters?|dalmatian
2|What tiny dog breed is named after a Mexican state?|chihuahua
2|What wrinkly-faced dog breed is a symbol of Britain?|bulldog/english bulldog
3|What dog breed is Snoopy?|beagle
2|What long, low dog is nicknamed the wiener dog?|dachshund
3|What hairless cat breed has an Egyptian name but comes from Canada?|sphynx/sphinx
3|What cat breed has blue eyes and was in Lady and the Tramp?|siamese
5|Which animal's fingerprints look strikingly like a human's?|koala/koala bear
4|What do you call animals that are active at dawn and dusk?|Crepuscular
5|What is a group of rhinos called?|Crash
3|What shape is a wombat's poop?|Cube
5|What is a male duck called?|drake
5|What do you call a baby hedgehog?|Hoglet
3|Which mammal has the longest pregnancy?|Elephant
5|What is a group of giraffes called?|tower
5|What is a group of hippos called?|bloat
5|What is a group of ravens called?|unkindness/conspiracy
5|What is a group of jellyfish called?|smack/bloom/swarm
5|What is a group of peacocks called?|ostentation/muster/party
5|What is a female swan called?|pen
3|What is a rabbit's home called?|burrow/warren
5|What is an eagle's nest called?|aerie/eyrie
5|What is a squirrel's nest called?|drey/dray
5|What is an otter's den called?|holt
5|What do you call the big flap of skin hanging from a turkey's beak or neck?|wattle/snood
4|What do you call a horse's height measurement unit?|hand/hands
4|What do you call a mare and stallion's male foal?|colt
5|What do you call a neutered male horse?|gelding
3|What flower is the symbol of the Netherlands?|tulip
3|What tree do acorns come from?|oak
3|What is the tallest kind of tree in the world?|redwood/coast redwood/sequoia
2|What plant eats flies by snapping shut?|venus flytrap/venus fly trap
2|What flower turns its head to follow the Sun?|sunflower
2|What desert plant stores water in its stem?|cactus/cacti
5|What is a group of flamingos called?|Flamboyance
5|A leveret is the young of which animal?|Hare
3|What is the only bird known to fly backward with real control?|Hummingbird
5|What is a badger's home called?|sett/den/burrow
5|What do you call a scientist who studies reptiles and amphibians?|herpetologist
5|What is the only mammal with scales?|pangolin
4|What animal has the scientific name Canis lupus?|wolf/gray wolf/grey wolf
5|What do you call a female donkey?|jenny/jennet
5|What do you call a male bee whose job is to mate?|drone
4|Which animal's droppings come out shaped like cubes?|wombat/wombats
4|Besides the echidna, what is the only mammal that lays eggs?|platypus/duck-billed platypus
4|Which bird has eyes bigger than its brain?|ostrich/ostriches
3|What bird is in the pear tree in "The Twelve Days of Christmas"?|partridge
`,
his: `
1|Who was the first president of the United States?|(George) Washington
1|What ship did the Pilgrims sail to America?|Mayflower
1|Which country gave the Statue of Liberty to the USA?|France
2|How many stripes are on the U.S. flag?|13
1|Who was the first person to walk on the Moon?|(Neil) Armstrong
2|In what year did World War II end?|1945
1|Who is credited with inventing the telephone?|(Alexander Graham) Bell/Alexander Bell/Graham Bell
1|How many presidents are carved into Mount Rushmore?|4
1|What is the name of the building where the U.S. president lives?|White House
1|On what day of the year do Americans celebrate independence?|July 4/Fourth of July/July 4th/4th of July/4 July
1|Which U.S. president was known as Honest Abe?|(Abraham) Lincoln/Abe Lincoln
1|What do you call the person who rules a kingdom, if he's a man?|king
2|Which wall divided a European capital until 1989?|Berlin Wall/Berlin
2|How many justices sit on the U.S. Supreme Court?|9
2|Which president is on the U.S. penny?|(Abraham) Lincoln/Abe Lincoln
2|Who is next in line after the U.S. president?|vice president/VP
3|Which ancient city was buried by Mount Vesuvius?|Pompeii
3|In what year did the Titanic sink?|1912
2|In which country did the ancient Olympic Games begin?|Greece
4|In what year did the Berlin Wall fall?|1989
2|How many senators does each U.S. state have?|2
2|How many senators are in the U.S. Senate?|100
2|How long is a U.S. president's term, in years?|4
2|What is the minimum voting age in the United States?|18
1|Name one of the two chambers of the U.S. Congress.|Senate/House of Representatives/House
2|Which president is on the U.S. $1 bill?|(George) Washington
3|Which president is on the U.S. $5 bill?|(Abraham) Lincoln
2|Which founding father is on the U.S. $100 bill?|(Benjamin) Franklin/Ben Franklin
3|Which founding father is on the U.S. $10 bill?|(Alexander) Hamilton
2|What document begins with "We the People"?|(US) Constitution
2|What document did the colonies sign in 1776?|Declaration of Independence
3|Who wrote most of the Declaration of Independence?|(Thomas) Jefferson
2|What tea-throwing protest happened in 1773?|Boston Tea Party
2|Who refused to give up her bus seat in Montgomery, Alabama?|(Rosa) Parks
2|What woman led people to freedom on the Underground Railroad?|(Harriet) Tubman
2|What war was fought between the North and South of the United States?|Civil War/American Civil War
2|What ship hit an iceberg in 1912?|Titanic
2|What Egyptian queen was linked with Mark Antony and Julius Caesar?|Cleopatra
3|What boy king's tomb was found in Egypt in 1922?|Tutankhamun/King Tut/Tut/Tutankhamen
5|What wall in northern England was built by a Roman emperor?|Hadrian's (Wall)/Hadrian
3|How many amendments make up the Bill of Rights?|10
3|What was the name of the ban on alcohol in the 1920s U.S.?|Prohibition
3|Which queen is linked with the phrase "Let them eat cake"?|Marie Antoinette
5|What do you call a vote where citizens decide on a law directly?|Referendum
2|Who gave the "I Have a Dream" speech?|Martin Luther King (Jr)/MLK/Dr King/King
3|Which U.S. state did America buy from Russia?|Alaska
3|What tactic uses endless talking to delay a Senate vote?|Filibuster
4|Which explorer's expedition was first to sail around the world?|(Ferdinand) Magellan
4|Who was the first Roman emperor?|Augustus (Caesar)/Octavian
2|What was the codename for the plan to build the first atomic bomb?|Manhattan (Project)
3|Which president is on the U.S. $20 bill, in its long-running design?|(Andrew) Jackson
4|Which president went on the U.S. dime in 1946?|(Franklin) Roosevelt/Franklin D Roosevelt/FDR/Franklin Delano Roosevelt
4|Which president is on the U.S. nickel?|(Thomas) Jefferson
3|What do you call a king or queen's crowning ceremony?|coronation
3|Who was the first woman to fly solo across the Atlantic?|(Amelia) Earhart
2|What brothers made the first powered airplane flight?|Wright (brothers)/the Wright brothers
4|Near which North Carolina town did the first airplane flight happen?|Kitty Hawk/Kill Devil Hills
4|In which city was President Kennedy shot?|Dallas
2|Who shot Abraham Lincoln?|(John Wilkes) Booth
4|In which theater was Abraham Lincoln shot?|Ford's (Theatre)/Ford's Theater/Ford
3|Which president was a movie actor before politics?|(Ronald) Reagan
4|Which president was a peanut farmer?|(Jimmy) Carter
4|Which president served more than two terms?|(Franklin) Roosevelt/Franklin D Roosevelt/FDR/Franklin Delano Roosevelt
2|Who was the first Black president of the United States?|(Barack) Obama
3|Who was the second president of the United States?|(John) Adams
3|Which president is the teddy bear named after?|(Theodore) Roosevelt/Teddy Roosevelt
3|What scandal brought down President Nixon?|Watergate
2|What did the Emancipation Proclamation aim to end?|slavery
2|What amendment protects free speech?|first/1st/1/first amendment
2|What amendment protects the right to bear arms?|second/2nd/2/second amendment
3|What amendment gives you the right to stay silent in court?|fifth/5th/5/fifth amendment
3|What do you call a formal charge against a president by the House?|impeachment/impeach
2|What do you call a president rejecting a bill?|veto
3|What group of people formally picks the U.S. president after the popular vote?|electoral college
3|What do you call the leader of the House of Representatives?|speaker/speaker of the house
3|What purchase doubled the size of the United States in 1803?|Louisiana (Purchase)
2|What pair explored the American West starting in 1804?|Lewis and Clark
3|What Shoshone woman helped guide Lewis and Clark?|Sacagawea/Sacajawea
2|What rush brought people to California in 1849?|gold rush/gold
4|What short-lived mail service used horse riders across the West?|Pony Express
2|What do you call the 1930s economic collapse?|Great Depression
3|What do you call the 1930s drought that ruined the Great Plains?|Dust Bowl
2|What Hawaiian harbor was attacked on December 7, 1941?|Pearl (Harbor)
2|What dictator led Nazi Germany?|(Adolf) Hitler
3|Who was Britain's prime minister for most of World War II?|(Winston) Churchill
2|What teenager's diary describes hiding from the Nazis in Amsterdam?|Anne Frank
3|What female symbol of WWII factory work said "We Can Do It"?|Rosie the Riveter/Rosie
2|What do you call the 1944 Allied landing at Normandy, in one letter and word?|D-Day/D Day
2|What long, tense standoff between the U.S. and Soviet Union followed WWII?|Cold War
4|What was the first artificial satellite, launched in 1957?|Sputnik
2|Which Apollo mission first landed people on the Moon?|11/Apollo 11/eleven
4|What is drawing voting districts to favor one party called?|Gerrymandering
3|Who was the only U.S. president to resign?|(Richard) Nixon
4|Which stone helped scholars decode Egyptian hieroglyphs?|Rosetta (Stone)
5|The Magna Carta was sealed by which English king?|(King) John
4|Which president is on the U.S. $50 bill?|(Ulysses S.) Grant/Ulysses Grant
5|Which war ended with the Treaty of Ghent?|War of 1812/1812
4|What amendment gave American women the vote?|19/19th/nineteenth/19th amendment
4|What amendment ended slavery in the United States?|13/13th/thirteenth/13th amendment
3|Which Apollo mission had the line "Houston, we've had a problem"?|13/Apollo 13/thirteen
4|Who was the first human in space?|(Yuri) Gagarin
2|What nonviolent leader helped India win independence?|(Mahatma) Gandhi/Mohandas Gandhi
2|Who became South Africa's first Black president after 27 years in prison?|(Nelson) Mandela
2|What French emperor lost at Waterloo?|Napoleon (Bonaparte)/Bonaparte
3|What teenage girl led French armies and was burned at the stake?|Joan of Arc
3|What king of England had six wives?|Henry VIII/Henry the Eighth/Henry the 8th/Henry 8
3|Who was the longest-reigning British monarch?|Elizabeth II/Queen Elizabeth/Elizabeth/Queen Elizabeth II/Elizabeth the Second
3|What plague killed a huge share of Europe in the 1300s?|Black Death/bubonic plague/plague
3|What Mongol leader founded what became the largest connected land empire?|Genghis Khan/Genghis
3|What native empire was centered in Tenochtitlan?|Aztec/Aztecs
3|What South American empire built Machu Picchu?|Inca/Incas/Incan
2|What wooden gift ended a ten-year war in Greek legend?|Trojan Horse/horse/wooden horse
3|What Greek city-state was known above all for its warriors?|Sparta
3|In what month was Julius Caesar killed?|March/Ides of March
2|What trade route linked China to Europe?|Silk (Road)
2|What seafaring raiders came from Scandinavia?|Vikings/Norse/viking
4|What Viking is thought to have reached North America before Columbus?|Leif (Erikson)/Leif Ericson/Leif Eriksson/Erikson
2|Name one of Columbus's three ships.|Nina/Pinta/Santa Maria
2|What 1692 Massachusetts town held witch trials?|Salem
4|Which U.S. president served two non-consecutive terms in the 1800s?|(Grover) Cleveland
3|What lost English colony vanished in the late 1500s?|Roanoke
5|What battle is considered the turning point of the U.S. Civil War, fought in Pennsylvania?|Gettysburg
3|Who was the general who led the Confederate army?|(Robert E.) Lee/Robert Lee
3|What treaty ended World War I?|(Treaty of) Versailles
3|What archduke's killing sparked World War I?|(Franz) Ferdinand/Archduke Ferdinand/Archduke Franz Ferdinand
4|What was the name of the plane that dropped the first atomic bomb?|Enola Gay
5|What country did the U.S. buy the Virgin Islands from?|Denmark
5|Which U.S. president never married?|(James) Buchanan
4|What was the last name of the last Russian royal family?|Romanov/Romanovs/Romanoff
4|Which U.S. president was never elected president or vice president?|(Gerald) Ford
5|Which ship picked up the Titanic's survivors?|(RMS) Carpathia
4|Which empire did Suleiman the Magnificent rule?|Ottoman (Empire)/Turkish Empire
4|Cleopatra lived closer to the Moon landing than to the building of what?|(Great) Pyramids/(Great) Pyramid/Pyramids of Giza/Pyramid of Giza/Great Pyramid of Giza
5|Which African island lost a war to Britain in under an hour in 1896?|Zanzibar
4|Which U.S. president is in the National Wrestling Hall of Fame?|(Abraham) Lincoln/Abe Lincoln
4|Which U.S. state was its own country from 1836 to 1845?|Texas
4|Which country lost a "war" against emus in 1932?|Australia
4|Which war actually lasted 116 years?|(The) Hundred Years War/100 Years War
5|Which scientist was offered the presidency of Israel in 1952?|(Albert) Einstein
3|What is this tool a judge uses called?|gavel|thing-gavel
5|Which country was the first to give women the vote, in 1893?|New Zealand
3|Which general crossed the icy Delaware River on Christmas night in 1776?|(George) Washington
`,
wrd: `
1|Finish the phrase: "The early bird catches the..."|Worm
1|Finish the phrase: "Don't judge a book by its..."|Cover
1|Finish the phrase: "Actions speak louder than..."|words
1|Finish the phrase: "A picture is worth a thousand..."|words
1|Finish the phrase: "Better late than..."|never
1|Finish the phrase: "Curiosity killed the..."|cat
1|Finish the phrase: "An apple a day keeps the..."|doctor away/doctor
1|Finish the phrase: "Practice makes..."|perfect
1|Finish the phrase: "Easy come, easy..."|go
1|Finish the phrase: "Two peas in a..."|pod
2|Finish the phrase: "When in Rome, do as the..."|Romans do/Romans
2|What word can go before "light," "burn" and "flower"?|sun
2|What word can follow "tooth," "hair" and "paint"?|Brush
2|What can be a baseball player or a jug of water?|Pitcher
2|What can be a flying mammal or a piece of sports gear?|bat/bats
2|What does "piece of cake" mean?|easy/very easy/simple/super easy/really easy/something easy
3|What is the most common letter in English?|E
2|Finish the phrase: "Bite the..."|bullet/dust
2|Finish the phrase: "Barking up the wrong..."|tree
2|Finish the phrase: "Don't put all your eggs in one..."|basket
2|Finish the phrase: "Every cloud has a silver..."|lining
3|Finish the phrase: "The pen is mightier than the..."|sword
2|Finish the phrase: "You can't teach an old dog new..."|tricks
2|Finish the phrase: "Kill two birds with one..."|stone
2|Finish the phrase: "Let the cat out of the..."|bag
2|Finish the phrase: "It takes two to..."|tango
2|Finish the phrase: "Jack of all trades, master of..."|none
2|Finish the phrase: "Rome wasn't built in a..."|day
2|Finish the phrase: "Beating around the..."|bush
2|Finish the phrase: "The grass is always greener on the other..."|side
2|Finish the phrase: "Caught between a rock and a hard..."|place
3|Finish the phrase: "Burning the midnight..."|oil
2|Finish the phrase: "Costs an arm and a..."|leg
2|Finish the phrase: "Elephant in the..."|room
3|Finish the phrase: "Bull in a china..."|shop
2|What word can go after "sun," "eye" and "looking"?|glass/glasses
2|What word can go before "ball," "print" and "note"?|foot
2|What word can go after "book," "earth" and "tape"?|worm
2|What word can go before "fall," "melon" and "proof"?|water
2|What word can go before "man," "place" and "works"?|fire
2|What word can go before "room," "bug" and "time"?|bed
2|What can be a season or a trip down the stairs?|fall
2|What can be a writing tool or a place to keep pigs?|pen
2|What can be a type of dance or a dip for chips?|salsa
2|What can be jewelry or the sound a phone makes?|ring
2|What can be a place to save money or the side of a river?|bank
2|What can be a computer clicker or a small rodent?|mouse
2|What can be a piece of mail or part of the alphabet?|letter
2|What can be a car's warning sound or a rhino's feature?|horn
2|What can be a small bug on a dog or the sound of a clock?|tick
2|What do you call two words that mean the same thing?|synonym/synonyms
2|What do you call two words with opposite meanings?|antonym/antonyms/opposites
2|What part of speech describes a noun?|adjective
2|What part of speech is an action word?|verb
2|What do you call a joke that plays on words with similar sounds?|pun
2|What is the slang term for being sleepy after a big meal?|food coma
2|What slang word means a lie, and is also a hat?|cap
2|What is slang for someone who watches a lot of TV on the sofa?|couch potato
2|What do you call the big yearly tidy-up named after a season?|spring cleaning
3|What do you call a person who can't sleep?|insomniac
2|What do you call someone who loves to be alone and avoids people?|introvert/hermit/loner/recluse
2|What does "ASAP" stand for?|as soon as possible
2|What does "DIY" stand for?|do it yourself
2|What does "TBD" stand for?|to be determined/to be decided
2|What does "FAQ" stand for?|frequently asked questions
2|How do you say "goodbye" in Spanish, starting with A?|adios
2|How do you say "thank you" in French?|merci
2|How do you say "thank you" in Japanese, starting with A?|arigato/arigatou
2|What is Italian for "goodbye" or "hi," starting with C?|ciao
2|What is the punctuation mark ";" called?|semicolon
3|What word can go before "board," "mail" and "jack"?|Black
3|What is a word that reads the same forward and backward?|Palindrome
3|What do you call a word that sounds like the noise it makes?|Onomatopoeia
4|"Jumbo shrimp" is an example of what?|Oxymoron
2|If you "spill the beans," what have you done?|told a secret/revealed a secret/shared a secret/gave away a secret/told secrets/told the secret/secret/snitched
2|What can be a tree's outer layer or a dog's sound?|Bark
2|What is a fear of small, tight spaces called?|Claustrophobia
3|What word can follow "butter," "house" and "fire"?|Fly
3|What word means a person who can use both hands equally well?|Ambidextrous
4|Finish the phrase: "A stitch in time saves..."|nine
4|Finish the phrase: "Absence makes the heart grow..."|fonder
4|Finish the phrase: "A rolling stone gathers no..."|moss
4|Finish the phrase: "Necessity is the mother of..."|invention
2|Finish the phrase: "People in glass houses shouldn't throw..."|stones
3|Finish the phrase: "Imitation is the sincerest form of..."|flattery
5|Finish the phrase: "Discretion is the better part of..."|valor
5|Finish the phrase: "Familiarity breeds..."|contempt
2|What word can go after "note," "check" and "scrap"?|book
2|What word can go before "shake," "cuff" and "writing"?|hand
3|What word can go after "lip," "joy" and "candle"?|stick
2|What word can go after "pine," "crab" and "Adam's"?|apple
2|What word can go before "berry," "bell" and "print"?|blue
3|What word can go after "court," "back" and "ship"?|yard
2|What word can go after "head," "heart" and "belly"?|ache
3|What word can go before "fighter," "frog" and "dog"?|bull
2|What word can go before "cake," "burger" and "board" on a menu?|cheese
3|What word can go after "rattle," "garter" and "coral"?|snake
3|What word can go before "nap," "walk" and "fish"?|cat
2|What word completes the chain: door, blank, shell?|bell
3|What word completes the chain: rain, blank, tie?|bow
2|What word completes the chain: pop, blank, dog?|corn
2|What word completes the chain: tree, blank, boat?|house
2|What word completes the chain: finger, blank, polish?|nail
3|What connects a tree, an elephant and a car?|trunk/they have a trunk/trunks
5|What connects a guitar, a giraffe and a bottle?|neck/necks
4|What connects a river, a cave and a jar?|mouth/mouths
2|What connects a shoe and a mouth?|tongue
2|What connects a comb, a saw and a shark?|teeth
3|What connects a potato, a needle and a hurricane?|eye/eyes
2|What can be a chess piece or a church leader?|bishop
2|What can be a boxing move or a bowl of party drink?|punch
3|What can be a sour fruit or a car that keeps breaking down?|lemon
2|What can be a runny-nose illness or a chilly temperature?|cold
2|What can be a spinning toy or the opposite of bottom?|top
3|What do you call words that sound the same but are spelled differently?|homophone/homophones
4|What do you call a word made by rearranging the letters of another?|anagram
2|What figure of speech compares two things using "like" or "as"?|simile
3|What do you call an extreme exaggeration, like "I've told you a million times"?|hyperbole
4|What do you call a polite word used in place of a harsh one?|euphemism
3|What do you call giving human traits to an object or animal?|personification/anthropomorphism
3|What do you call the words carved on a gravestone?|epitaph/inscription
2|What slang term means ignoring someone's texts until they go away?|ghosting/ghost
2|What do you call out to claim the front passenger seat?|shotgun
2|What two-word phrase means a phone call you make by accident from your pocket?|butt dial/pocket dial
3|What is the slang term for a person who tags along on a couple's date?|third wheel/fifth wheel
3|What two-word term means a short nap that recharges you?|power nap/cat nap
2|What two-word term means a snack eaten late, around twelve?|midnight snack
3|What do you call a person who loves books?|bookworm/bibliophile
2|What do you call a person who eats no animal products at all?|vegan
4|What do you call someone who is new to something, starting with N?|novice/newbie/newcomer/noob/neophyte
2|What word, starting with N, means longing for the past?|nostalgia/nostalgic
2|What word, starting with P, means putting things off until later?|procrastination/procrastinate/procrastinating
4|What word, starting with S, means finding good things by lucky accident?|serendipity
2|What word, starting with E, means feeling what someone else feels?|empathy
2|What word, starting with D, is the feeling you've lived this moment before?|deja vu
3|What word, starting with C, means a repeated, overused phrase?|cliche
2|What word, starting with H, means someone who says one thing and does another?|hypocrite
3|What word, starting with G, means easily fooled?|gullible
4|What word, starting with K, means a person who steals because they can't stop?|kleptomaniac/klepto
2|What word, starting with V, means a person who controls a dummy and throws their voice?|ventriloquist
2|What does "RIP" stand for in English?|rest in peace
3|What does "BYOB" stand for?|bring your own booze/bring your own beer/bring your own bottle/bring your own beverage
2|What does "ETA" stand for?|estimated time of arrival
2|What is a fear of spiders called?|arachnophobia
4|What does the French phrase "bon appétit" wish you?|good appetite/enjoy your meal/a good meal
3|What does the Hawaiian word "aloha" mean, besides hello?|goodbye/love
3|What German word is said after a sneeze?|gesundheit
3|What Spanish phrase means "my house is your house"?|mi casa es su casa/mi casa es tu casa/mi casa su casa
3|What language does the word "kindergarten" come from?|German
5|What is the dot over a lowercase i called?|Tittle
5|What do you call a word invented by blending two others, like "brunch"?|Portmanteau
3|What does the Latin phrase "carpe diem" mean?|seize the day
3|What is a fear of heights called?|Acrophobia
5|"Schadenfreude" is joy at what?|someone else's misfortune/misfortune/pain/others pain/suffering/failure/other people's pain/other people's misfortune/others misfortune/other people's suffering
3|What is the "&" symbol called?|Ampersand
4|Finish the phrase: "Hell hath no fury like a woman..."|scorned
5|Finish the phrase: "Brevity is the soul of..."|wit
5|What word completes the chain: head, blank, house?|light
3|What word completes the chain: jelly, blank, tank?|fish
3|What word completes the chain: butter, blank, shake?|milk
4|What connects a mountain, a bed and a page?|foot
5|What can be a snake or someone good at sums?|adder
5|What do you call a word that is its own opposite, like "cleave" or "sanction"?|contronym/auto-antonym/janus word
4|What word, starting with U, means found absolutely everywhere?|ubiquitous
4|What word, starting with E, means lasting only a very short time?|ephemeral
5|What word, starting with Q, means a tricky situation?|quandary/quagmire
5|What word, starting with M, means a person who hates people in general?|misanthrope
5|What word, starting with S, means talking to yourself on a stage?|soliloquy
5|What word means throwing someone out of a window?|defenestration/defenestrate
4|What language does "RSVP" come from?|French
4|What does the abbreviation "e.g." mean in plain English?|for example/for instance
5|What does the abbreviation "i.e." mean in plain English?|that is/in other words
5|What is a fear of clowns called?|coulrophobia
4|What is a fear of flying called?|aerophobia/aviophobia
4|What is a fear of being out in open or crowded spaces called?|agoraphobia
5|What language does the word "ketchup" most likely come from?|Chinese/Hokkien
3|What does the Latin "et cetera" mean?|and so on/and the rest/and other things/and others
5|What does the Latin "caveat emptor" mean?|buyer beware/let the buyer beware
4|What Latin phrase, starting with "quid," means a favor for a favor?|quid pro quo
2|What do you call the main character's rival or enemy in a story?|antagonist/villain
4|What do you call the two dots over a letter, as in "naïve"?|umlaut/diaeresis/dieresis
5|What is the technical name for the # symbol?|Octothorpe
5|What is the day before yesterday called in old English?|Ereyesterday
4|What is the metal or plastic tip of a shoelace called?|Aglet
5|What is the name for the "?!" combined punctuation mark?|Interrobang
5|What is the fear of being without your phone called?|nomophobia
5|What Latin phrase means "I think, therefore I am"?|cogito ergo sum
5|What Yiddish word means bold nerve or gall?|chutzpah/chutzpa
5|What is the name for the squiggly line in "ñ"?|tilde
5|What do you call a sentence that uses every letter of the alphabet?|pangram
5|What do you call a mix-up of first sounds, like "belly jeans" for "jelly beans"?|spoonerism
5|What do you call using the wrong similar-sounding word by mistake, like "dance the flamingo"?|malapropism
4|Which five-letter word sounds the same if you drop its last four letters?|queue
4|What is the only number whose letters are in alphabetical order when spelled out?|40
4|What common English word ends in "mt"?|dreamt/undreamt/daydreamt
4|Which German word means joy at someone else's bad luck?|schadenfreude
4|What is the only number spelled with exactly as many letters as its value?|4
5|"Goodbye" began as a shorter way of saying what?|God be with you/God be with ye
5|Which English word for someone who tracks money has three double letters in a row?|bookkeeper
5|What is the only number whose letters are in reverse alphabetical order when spelled out?|1
5|What is this symbol called?|pilcrow/paragraph sign/paragraph mark/paragraph symbol|thing-pilcrow
2|What does the "DR" in "TL;DR" stand for?|didn't read/did not read/don't read
2|What does the X in "Xmas" stand for?|Christ/Jesus Christ/cross/the cross/a cross/chi/Greek letter chi/Jesus
`,
fod: `
1|What are French fries made from?|potatoes/potato
1|What is the main ingredient in guacamole?|avocado/avocados
1|What yellow fruit do monkeys famously love?|banana
1|What do you spread on toast with jelly, made from nuts?|peanut butter
1|What red sauce goes on French fries?|ketchup
1|What cheese usually goes on a pizza?|mozzarella
1|What fruit is wine made from?|grapes/grape
1|What do you call bread toasted with cheese melted inside?|grilled cheese/cheese toastie
1|What drink is made by steeping leaves in hot water?|tea
5|Which nut is used to make marzipan?|Almond
3|What bean curd is made from soy milk?|tofu/bean curd
2|What green paste is usually served with sushi?|Wasabi
5|Which spice comes from grinding a dried bark?|Cinnamon
3|What is dried plum called?|prune/prunes
5|What kind of pastry is used for an éclair shell?|choux (pastry)
3|What is the main ingredient in hummus?|chickpeas/chickpea/garbanzo beans/garbanzo
1|What country does sushi come from?|Japan
2|What country is the baguette from?|France
3|What country is feta cheese from?|Greece
2|What country does kimchi come from?|Korea/South Korea
3|What country does pierogi come from?|Poland
2|What vegetable makes you cry when you cut it?|onion/onions
2|What fruit has its seeds on the outside?|strawberry/strawberries
2|What fruit is dried to make raisins?|grapes/grape
2|What vegetable are pickles made from?|cucumber/cucumbers
2|What orange vegetable is carved at Halloween?|pumpkin
3|What do you call eggs cooked with the yolk up, not flipped?|sunny side up
2|What kind of pasta is long, thin and round?|spaghetti
2|What do you call a hot dog dipped in cornmeal on a stick?|corn dog
2|What do you call a Mexican-style melted cheese dip?|queso
2|What puffy white candy do you float in hot chocolate?|marshmallow/marshmallows
2|What campfire treat has chocolate, marshmallow and graham crackers?|s'more/smore/s'mores/smores
3|What frozen Italian dessert is denser than ice cream?|gelato
3|What meat comes from a deer?|venison
2|What meat is bacon made from?|pork/pig
3|What is the main ingredient of traditional pesto?|Basil
5|What is the main ingredient in tahini?|sesame (seeds)/sesame seed
4|Which country gave us gouda cheese?|Netherlands/Holland/the Netherlands
3|What is raw fish cured in citrus juice called?|Ceviche
2|Which flatbread is traditionally baked in a tandoor?|Naan
4|What is a chef's word for cutting vegetables into thin matchsticks?|julienne/julienned
3|What is the most expensive spice by weight?|Saffron
3|Which nut sits in the middle of a Ferrero Rocher?|hazelnut/hazelnuts
4|Which alcohol goes in a mojito?|Rum
3|What meat comes from a sheep under a year old?|lamb
3|What do you call meat from a young cow?|veal
3|What do you call meat from an adult sheep?|mutton
4|What do you call a cow's stomach when it's served as food?|tripe
3|What do you call squid on a menu?|calamari
3|What do you call snails on a French menu?|escargot
3|What do you call fish eggs served as a luxury?|caviar/roe
4|What do you call duck or goose liver spread in French cooking?|foie gras/pate
2|What country started Oktoberfest?|Germany
4|What dish of rice, seafood and saffron comes from Spain?|paella
2|What Vietnamese noodle soup is pronounced "fuh"?|pho
2|What Greek sandwich shares its name with a spinning motion?|gyro/gyros
3|What Middle Eastern fried ball is made from chickpeas?|falafel
2|What Japanese soup starts with fermented soybean paste?|miso (soup)
3|What Italian rice dish is stirred slowly with broth?|risotto
5|What Hungarian stew gets its color from paprika?|goulash
4|What Eastern European soup is bright red from beets?|borscht/borsch
5|What cold Spanish soup is made from tomatoes?|gazpacho
2|What Louisiana stew is thickened with okra or roux?|gumbo
3|What breakfast dish is a poached egg on an English muffin with hollandaise?|eggs benedict/egg benedict
3|What egg dish is baked in a pie crust?|quiche
2|What egg dish is folded around a filling?|omelet/omelette
4|What fluffy egg dish famously collapses if you open the oven?|souffle
3|What tube-shaped pasta has a diagonal cut?|penne
4|What pasta is shaped like a bow tie?|farfalle/bow tie
2|What flat, wide pasta is layered with sauce and cheese?|lasagna/lasagne
2|What small stuffed pasta squares are often filled with cheese?|ravioli
3|What Italian dumplings are made from potato?|gnocchi
4|What ring-shaped pasta is stuffed and pinched?|tortellini
4|What bread is boiled before it's baked?|bagel/bagels/pretzel/pretzels
5|What braided bread is eaten on the Jewish Sabbath?|challah
2|What long, thin loaf is a symbol of Paris?|baguette
3|What flat Italian bread is dimpled and topped with olive oil?|focaccia
2|What do you call the fungus that makes bread rise?|yeast
2|What grain is used to make sake?|rice
4|What drink is made from fermented honey?|mead
4|What spirit is flavored with juniper berries?|gin
2|What spirit is in a margarita?|tequila
3|What cocktail has vodka, tomato juice and often a celery stick?|bloody mary
2|What cocktail mixes orange juice and champagne?|mimosa
3|What cocktail is vodka and orange juice?|screwdriver
4|What spice gives curry its yellow color?|turmeric
2|What herb do some people say tastes like soap?|cilantro/coriander
2|What root is pickled pink and served with sushi?|ginger
4|What tropical fruit smells so bad it's banned in some hotels?|durian
2|What small green vegetable looks like a tiny cabbage?|brussels sprout/brussels sprouts
3|What purple vegetable is called an aubergine in Britain?|eggplant
5|What do the British call a zucchini?|courgette
3|What do the British call French fries?|chips
4|What do the British call potato chips?|crisps/crisp
5|What is the French term for having ingredients prepped and in place?|mise en place
3|What is plain sliced raw fish, served without rice, called?|Sashimi
4|Which cheese is traditionally used in tiramisu?|Mascarpone
3|What scale measures the heat of chili peppers?|Scoville (scale)
5|What are capers?|flower buds/buds/pickled flower buds/flower bud
4|What cocktail is vodka, ginger beer and lime in a copper mug?|moscow mule
3|What cocktail is whiskey, sugar, bitters and an orange twist, and sounds outdated?|old fashioned
3|What cocktail has rum, coconut cream and pineapple juice?|pina colada
2|What hard Italian cheese is named after Parma?|parmesan/parmigiano reggiano
4|What blue-veined Italian cheese starts with G?|gorgonzola
5|What Greek or Cypriot cheese is famous for not melting on a grill?|halloumi
3|What cheese is traditionally in a Greek salad?|feta
3|What soft French cheese has a white rind and starts with B?|brie
2|What fuzzy brown fruit is named after a flightless bird?|kiwi
5|What fruit is a cross between a tangerine and a grapefruit or pomelo, starting with T?|tangelo
2|What nut is used to make Nutella?|hazelnut/hazelnuts
3|What seed gives a bagel its most famous topping besides sesame?|poppy (seed)/poppy seeds
3|What bean is chocolate made from?|cocoa (bean)/cacao (bean)/cocoa beans/cacao
3|What thickener do you mix with cold water before adding it to sauce, starting with C?|cornstarch/corn starch
4|What do you call a mix of melted butter and flour used to thicken sauce?|roux
5|What do you call butter with the milk solids removed, used in Indian cooking?|ghee
3|What do you call cooking food in a vacuum bag in warm water?|sous vide
4|What do you call lighting alcohol on fire in a pan?|flambe/flambeing
3|What do you call cooking something slowly in liquid just below a boil?|simmer/simmering/poaching/poach
4|What do you call the browned bits you scrape off a pan with wine?|fond
2|What region of France gives its name to a sparkling wine?|Champagne
5|What is the wire cage on a champagne cork called?|muselet/cage
4|Which plant does tequila come from?|agave/blue agave
5|What French sauce is made from butter, egg yolk, vinegar and tarragon?|béarnaise (sauce)
5|Which pasta's name means "little ears"?|Orecchiette
3|What is the fifth taste, besides sweet, sour, salty and bitter?|umami/savory
4|What do you call a wine expert in a restaurant?|sommelier
3|What Japanese beef is famous for its marbling?|wagyu/kobe
5|What French dish is chicken cooked in red wine?|coq au vin
2|What fermented tea is fizzy and starts with K?|kombucha
4|What chewy balls are in bubble tea?|tapioca/tapioca pearls/boba
4|Which country was Hawaiian pizza invented in?|Canada
4|Which cocktail mixes vodka, coffee liqueur and cream?|White Russian
4|Which small fish is a key ingredient in Worcestershire sauce?|anchovy/anchovies
3|Which fruit was once known as the "love apple"?|tomato/tomatoes
4|Which root is dyed green to make most "wasabi" outside Japan?|horseradish
4|In the 1830s, tomato ketchup was sold as what?|medicine/medication/a medicine/pills
5|Which Mexican city was the Caesar salad invented in?|Tijuana
4|What is this pair of tools called?|mortar and pestle/pestle and mortar/mortar/mortar & pestle|thing-mortar
3|What is this?|colander/strainer|thing-colander
3|What bean is tofu made from?|soybean/soy/soybeans/soya/soya bean
4|What drink is matcha a powdered kind of?|(green) tea
3|Which candy is named after two men, Mars and Murrie?|M&M's/M&M/M and M's/M and Ms
3|What fast food chain is a Christmas tradition in Japan?|KFC/Kentucky Fried Chicken/Kentucky
`,
scr: `
1|What kind of fish is Nemo?|clownfish/clown fish/clown
1|What is the name of the snowman in Frozen?|Olaf
1|What is the name of the cowboy toy in Toy Story?|Woody
1|What color is Shrek?|green
1|What is the name of the toy space ranger in Toy Story?|Buzz (Lightyear)
1|What does SpongeBob SquarePants live in?|pineapple
1|What superhero is bitten by a spider?|Spider-Man/spiderman/Peter Parker
1|What is the name of Mickey Mouse's girlfriend?|Minnie (Mouse)
1|What kind of animal is Dumbo?|elephant
2|Which wizard school does Harry Potter attend?|Hogwarts
3|What is the name of the coffee shop in Friends?|Central Perk
2|In The Lion King, who is Simba's father?|Mufasa
3|Which movie features the line "I'll be back"?|The Terminator/Terminator/Terminator 2
2|What company do Michael, Jim and Dwight work for?|Dunder Mifflin
2|What is the name of the fictional country in Black Panther?|Wakanda
4|What is SpongeBob's best friend called?|Patrick (Star)
1|Where does SpongeBob work?|Krusty Krab
2|What is Batman's real name?|Bruce Wayne
2|What is Superman's human name?|Clark Kent
2|What is Superman weakened by?|kryptonite
2|What city does Batman protect?|Gotham (City)
3|What metal are Captain America's shield and Black Panther's suit made of?|vibranium
2|What is Iron Man's real name?|Tony Stark/Stark
3|What is the name of Thor's hammer?|Mjolnir
2|What color is Darth Vader's lightsaber?|red
2|What small green Jedi master talks backward?|Yoda
3|What is the name of Han Solo's ship?|Millennium Falcon
2|What tall, furry co-pilot flies with Han Solo?|Chewbacca/Chewie
2|What is the name of Harry Potter's owl?|Hedwig
2|What sport do wizards play on brooms?|Quidditch
2|What Hogwarts house is Harry Potter in?|Gryffindor
2|What is the villain's name in Harry Potter?|(Lord) Voldemort/Tom Riddle/He Who Must Not Be Named
2|What Disney princess loses a glass slipper?|Cinderella
2|What Disney princess has very long hair in Tangled?|Rapunzel
2|What Disney movie has a genie in a lamp?|Aladdin
2|What Disney movie has a candlestick called Lumière?|Beauty and the Beast
2|What Pixar movie is about a rat who cooks?|Ratatouille
2|What Pixar movie has emotions named Joy and Sadness?|Inside Out
2|What Pixar movie is about a house lifted by balloons?|Up
2|What Pixar movie is about a little trash robot?|Wall-E/WallE
2|What cartoon family lives in Springfield?|The Simpsons/Simpsons
4|What is Homer Simpson's favorite beer?|Duff (beer)
2|Which actor played Jack in Titanic?|(Leonardo) DiCaprio/Leo DiCaprio/Leo
3|What is Walter White's alias in Breaking Bad?|Heisenberg
3|Who directed Jaws and E.T.?|(Steven) Spielberg
3|What is the name of Sherlock's street in London?|Baker Street/Baker/221B Baker Street
3|In The Matrix, what color pill does Neo take?|red
4|What is the hotel called in The Shining?|(The) Overlook (Hotel)/Overlook
2|Which show takes place in the town of Hawkins, Indiana?|Stranger Things
2|What does Forrest Gump say life is like?|box of chocolates/chocolates/box of chocolate
3|What was the first feature film with fully computer-made animation?|Toy Story
4|What is the name of the bartender on The Simpsons?|Moe (Szyslak)
2|What cartoon family has a talking dog named Brian?|Family Guy/Griffins/the Griffins/Griffin
2|What town is home to Cartman, Kyle, Stan and Kenny?|South Park
2|What is Scooby-Doo's human best friend called?|Shaggy
2|What is the name of the van in Scooby-Doo?|Mystery Machine
2|What does Popeye eat to get strong?|spinach
2|What does Bugs Bunny say while chewing a carrot?|what's up doc/eh what's up doc
2|What cat is always chasing Jerry?|Tom
3|What bird does Sylvester the cat chase?|Tweety (Bird)
4|What 1990s sitcom was called a show about nothing?|Seinfeld
3|What is the last name of Ross and Monica in Friends?|Geller
3|What is Joey's pickup line in Friends?|how you doin/how you doing/how are you doing
4|What sitcom is set in a Boston bar where everybody knows your name?|Cheers
3|What medical drama is set at Grey Sloan Memorial?|Grey's Anatomy
2|What show follows meth cooks in Albuquerque?|Breaking Bad
2|What is the prequel to Breaking Bad about a lawyer?|Better Call Saul
2|What show has houses called Stark, Lannister and Targaryen?|Game of Thrones/House of the Dragon
3|What do Game of Thrones fans call the ice zombies, in two words?|White Walkers/White Walker
2|What show has a deadly game of Red Light, Green Light?|Squid Game
2|What show follows Eleven, Mike, Dustin and Lucas?|Stranger Things
2|What reality show strands contestants on an island and votes them off?|Survivor
2|What reality show hands out roses?|The Bachelor/Bachelor/Bachelorette/The Bachelorette
2|What game show has contestants spin a big wheel and buy vowels?|Wheel of Fortune
2|What game show makes you answer in the form of a question?|Jeopardy
3|What game show says "Come on down"?|The Price Is Right/Price Is Right
2|What game show asks "Survey says"?|Family Feud
5|What movie has the line "Here's looking at you, kid"?|Casablanca
5|What movie has the line "You can't handle the truth"?|A Few Good Men
4|What movie has the line "I see dead people"?|The Sixth Sense/Sixth Sense
4|What movie has the line "Life moves pretty fast"?|Ferris Bueller's Day Off/Ferris Bueller
3|What movie has the line "You're gonna need a bigger boat"?|Jaws
3|What movie has the line "Say hello to my little friend"?|Scarface
2|What movie has the line "On Wednesdays we wear pink"?|Mean Girls
3|What movie has the line "Houston, we have a problem"?|Apollo 13
2|What movie is about dinosaurs in a theme park?|Jurassic Park/Jurassic World
3|What movie has a man reliving the same February day?|Groundhog Day
5|What movie has Arnold Schwarzenegger teaching little kids?|Kindergarten Cop
2|What movie has a boy left behind at Christmas?|Home Alone
2|What movie has Will Ferrell raised at the North Pole?|Elf
2|What movie has a DeLorean time machine?|Back to the Future
2|What movie features a creepy clown named Pennywise?|It
2|What horror villain wears a hockey mask?|Jason (Voorhees)/Friday the 13th
3|What horror villain has knives for fingers and attacks in dreams?|Freddy (Krueger)
2|What boxer runs up the steps in Philadelphia?|Rocky (Balboa)
2|What is James Bond's code number?|007/7
3|What is the name of the volleyball in Cast Away?|Wilson
3|Which movie won the very first Best Animated Feature Oscar?|Shrek
4|What was the last name of the family in Home Alone?|McCallister
4|Which actor voiced Darth Vader in the original Star Wars?|(James Earl) Jones
5|What is Indiana Jones's real first name?|Henry
3|How does James Bond like his martini?|shaken not stirred/shaken
3|What archaeologist is afraid of snakes?|Indiana Jones/Indy
3|What is the name of the killer doll in Child's Play?|Chucky
4|What is Forrest Gump's great love called?|Jenny
3|What shrimp company does Forrest Gump start?|Bubba Gump (Shrimp)
2|What actor played Forrest Gump?|(Tom) Hanks
4|What actor played Neo in The Matrix?|(Keanu) Reeves
2|What actor played Captain Jack Sparrow?|(Johnny) Depp
2|What actress played Katniss in The Hunger Games?|(Jennifer) Lawrence
3|What actress played Hermione Granger?|(Emma) Watson
3|What actor played the Joker in The Dark Knight?|(Heath) Ledger
2|What wrestler-turned-actor voices Maui in Moana?|(Dwayne) Johnson/The Rock/Dwayne The Rock Johnson/Rock
3|Who directed Pulp Fiction and Kill Bill?|(Quentin) Tarantino
3|Who directed Inception and Oppenheimer?|(Christopher) Nolan
3|Who directed Titanic and Avatar?|(James) Cameron
4|Who directed Psycho and The Birds?|(Alfred) Hitchcock
3|What is the name of the pirate ship in Pirates of the Caribbean?|Black Pearl
4|What is the name of the fictional motel in Psycho?|Bates (Motel)
3|What is the name of the kingdom in Frozen?|Arendelle
5|What is the sled called in Citizen Kane?|Rosebud
2|What is the nickname for the film awards called Academy Awards?|Oscars/Oscar
4|What is the name of the computer in 2001: A Space Odyssey?|HAL (9000)
5|Which film did Orson Welles direct and star in at 25?|Citizen Kane
4|What award honors the best of Broadway theater?|Tony/Tonys/Tony Award
5|What award honors the worst movies of the year?|Razzie/Razzies/Golden Raspberry
4|What do you call winning an Emmy, Grammy, Oscar and Tony?|EGOT
5|What is the most famous scream sound effect in movies called?|Wilhelm (scream)
3|In The Office, what does Kevin spill all over the floor?|chili
5|What did the crew of Jaws nickname the mechanical shark?|Bruce
4|In Home Alone, which city does the family fly to without Kevin?|Paris
4|Which horror movie killer's mask began as a Captain Kirk mask?|Michael Myers/Myers
5|Which candy did E.T. eat after M&M's turned the movie down?|Reese's (Pieces)
3|What subject did Walter White teach in Breaking Bad?|chemistry
3|Which streaming service started out mailing DVDs to people?|Netflix
3|In Elf, the four main food groups are candy, candy canes, candy corn and what?|syrup/maple syrup
`,
mus: `
1|How many strings does a standard guitar have?|6
3|Which singer is known as the Queen of Pop?|Madonna
1|What instrument do you hit with sticks?|drum/drums/xylophone
1|What singer had a hit with "Shake It Off"?|(Taylor) Swift
2|Which band recorded "Bohemian Rhapsody"?|Queen
3|What is the stick a conductor waves called?|Baton
2|What was the name of Michael Jackson's 1982 smash album?|Thriller
3|Which city were The Beatles from?|Liverpool
2|Which singer's fans are called Swifties?|(Taylor) Swift
3|How many lines are on a standard music staff?|5
3|How many keys does a standard piano have?|88
2|What singer is known as the King of Pop?|(Michael) Jackson
2|What singer is known as the King of Rock and Roll?|Elvis (Presley)/Presley
2|What was Elvis Presley's Memphis home called?|Graceland
2|What singer is nicknamed Queen Bey?|Beyonce (Knowles)
2|What singer had hits called "Hello" and "Someone Like You"?|Adele
2|What singer is known for "Bad Guy" and green hair?|(Billie) Eilish
2|What singer is known for "Thank U, Next"?|(Ariana) Grande
2|What singer is known for "Firework" and "Roar"?|(Katy) Perry
2|What singer is known for "Uptown Funk" with Mark Ronson?|(Bruno) Mars
2|What singer is known for "Shape of You"?|(Ed) Sheeran
2|What singer is known for "Umbrella" and "Diamonds"?|Rihanna
3|What singer is known for "Like a Virgin"?|Madonna
2|What rapper is known for "Lose Yourself"?|Eminem
2|What rapper is known for "Hotline Bling"?|Drake
3|What rapper is known for "Gin and Juice"?|Snoop (Dogg)
2|What group had a hit with "Dancing Queen"?|ABBA
3|What group had a hit with "Stayin' Alive"?|Bee Gees/the Bee Gees
3|What group had a hit with "Wannabe"?|Spice Girls/the Spice Girls
2|What boy band had a hit with "I Want It That Way"?|Backstreet Boys/the Backstreet Boys
2|What does it mean to sing "a cappella"?|without instruments/no instruments/without music/no music/just voices/voices only/only voices/with no instruments
2|Which instrument did Louis Armstrong famously play?|trumpet/cornet
3|What is the highest female singing voice?|Soprano
2|Which band was Kurt Cobain the lead singer of?|Nirvana
2|What do you call a group of three musicians?|trio
2|Which composer kept writing music after going deaf?|(Ludwig van) Beethoven
2|What small, four-stringed instrument is linked with Hawaii?|Ukulele/uke
2|Which rapper's real name is Marshall Mathers?|Eminem
4|Dolly Parton wrote which song later made huge by Whitney Houston?|I Will Always Love You
5|Which note is a standard orchestra tuned to?|A
4|Who composed The Four Seasons?|(Antonio) Vivaldi
3|What boy band had a hit with "Bye Bye Bye"?|NSYNC/N Sync
2|What boy band did Harry Styles start in?|One Direction
3|What group did Beyoncé start in?|Destiny's Child
3|What band had a hit with "Sweet Child o' Mine"?|Guns N' Roses/Guns and Roses
3|What band had a hit with "Livin' on a Prayer"?|Bon Jovi
3|What band had a hit with "Hotel California"?|Eagles/the Eagles
3|What band had a hit with "Don't Stop Believin'"?|Journey
3|What band had a hit with "Stairway to Heaven"?|Led Zeppelin
3|What band had a hit with "Back in Black"?|AC-DC/ACDC
3|What band had a hit with "Enter Sandman"?|Metallica
4|What band had a hit with "Every Breath You Take"?|The Police/Police
2|What band had a hit with "Mr. Brightside"?|The Killers/Killers
3|What band had a hit with "Wonderwall"?|Oasis
2|What band had a hit with "Yellow" and "Viva la Vida"?|Coldplay
3|What band has a logo with lips and a tongue?|Rolling Stones/the Rolling Stones/Stones
3|What band made the albums Rumours and Tusk?|Fleetwood Mac
3|What band made the album The Dark Side of the Moon?|Pink Floyd
2|What band made the album Abbey Road?|The Beatles/Beatles
2|What was the first name of Beatles drummer Starr?|Ringo
2|Name one of the four Beatles.|John Lennon/Paul McCartney/George Harrison/Ringo Starr/John/Paul/George/Ringo/Lennon/McCartney/Harrison/Starr
3|What singer wrote "Imagine"?|(John) Lennon
3|What singer is known as the Piano Man?|(Billy) Joel
2|What singer is known for "Rocket Man" and big glasses?|(Elton) John
3|What singer is known for "Purple Rain"?|Prince
3|What singer is known for "Space Oddity" and Ziggy Stardust?|(David) Bowie
3|What country singer is known for "Ring of Fire"?|(Johnny) Cash
4|What country singer is known for "On the Road Again"?|(Willie) Nelson
2|What country singer runs a theme park called Dollywood?|(Dolly) Parton
2|What reggae singer is known for "Three Little Birds"?|(Bob) Marley
3|What singer is known as the Queen of Soul?|(Aretha) Franklin
2|What lead singer of Queen was born Farrokh Bulsara?|(Freddie) Mercury
3|What guitarist played the national anthem at Woodstock?|(Jimi) Hendrix
2|What wind instrument is Lizzo known for playing on stage?|flute
2|What instrument do Scots famously play with a bag?|bagpipes/bagpipe
2|What string instrument is bigger than a violin, smaller than a bass, and played sitting down?|cello
3|What instrument has black and white keys and is squeezed?|accordion
2|What tiny instrument do you blow into, common in blues?|harmonica/mouth organ
3|What instrument has strings and is played by angels in cartoons?|harp
2|What do you call a group of four musicians?|quartet
2|What do you call the words of a song?|lyrics
3|What do you call the speed of a piece of music?|tempo
4|What Italian word tells musicians to play loudly?|forte/fortissimo
3|Which music festival took place on a New York dairy farm in 1969?|Woodstock
3|Which instrument family does the oboe belong to?|woodwind/woodwinds
3|Which artist's real name is Stefani Germanotta?|(Lady) Gaga
4|Who wrote the opera The Magic Flute?|(Wolfgang Amadeus) Mozart
3|What do you call a group of five musicians?|quintet
3|What do you call music written for one performer alone?|solo
3|What do you call the lowest male singing voice?|bass
3|What do you call the highest male singing voice, commonly?|tenor/countertenor
4|What Italian word means to play softly?|piano/pianissimo
3|What Italian word means getting gradually louder?|crescendo
2|What musical is about Alexander, a founding father?|Hamilton
3|What musical has the songs "Memory" and lots of felines?|Cats
3|What musical is set in a Paris opera house with a masked man?|Phantom of the Opera/The Phantom of the Opera
2|What musical tells the story of the witches of Oz?|Wicked
4|What musical has the song "Seasons of Love"?|Rent
2|What musical is set to ABBA songs?|Mamma Mia
2|What music awards hand out a little golden gramophone?|Grammys/Grammy
4|What city is home to the Rock and Roll Hall of Fame?|Cleveland
2|What music style began in Jamaica and has an offbeat rhythm?|reggae/ska
1|What music style is New Orleans known for?|jazz
4|What Spanish dance is performed with castanets and stomping?|flamenco
3|What Austrian wrote music as a child and died at 35?|(Wolfgang Amadeus) Mozart/Wolfgang Mozart
5|What musical term means gradually getting faster?|accelerando
5|Which band was originally called The Warlocks?|(The) Grateful Dead
4|What Russian composed Swan Lake and The Nutcracker?|(Pyotr) Tchaikovsky/Tchaikovsky
5|What composer wrote the Brandenburg Concertos?|(Johann Sebastian) Bach/JS Bach
3|What do you call the clef used for higher notes?|treble (clef)/G clef
5|What do you call a note raised by a half step?|sharp
4|Which rock band has a drummer with one arm?|Def Leppard
4|Which Beatle was the youngest?|George (Harrison)
4|Which instrument usually has 47 strings and seven pedals?|harp/concert harp/pedal harp
4|What was the first music video ever played on MTV?|Video Killed the Radio Star
3|Which pop star's real name is Peter Hernandez?|(Bruno) Mars
5|Which ZZ Top member was known for not having a long beard?|(Frank) Beard
4|What is the best-selling single of all time?|White Christmas
5|Which Southern rock band was named after its members' gym teacher?|Lynyrd Skynyrd
3|What is this?|metronome|thing-metronome
4|What is this?|gramophone/phonograph/record player/victrola|thing-gramophone
4|What is this?|tuning fork|thing-tuningfork
4|What is this symbol called?|treble clef/G clef|thing-trebleclef
3|Which rapper's real name is Aubrey Graham?|Drake
5|Which band was first called Kara's Flowers?|Maroon 5/Maroon Five
4|What was the first song played in space?|Jingle Bells
`,
spo: `
1|How many points is a basketball free throw worth?|1
1|In which sport do you try to get a strike or a spare?|bowling
1|Which sport do you play at Wimbledon?|Tennis
1|How many players does a soccer team have on the field?|11
1|Which sport has a 'home run'?|Baseball
1|How many players per team are on a basketball court?|5
2|How long is a regulation soccer match (without stoppage time)?|90
1|How many points is a touchdown worth in American football?|6
1|What sport is played with a bat, a ball and four bases?|baseball/softball
1|What sport do you play with a racket and a yellow fuzzy ball?|tennis
1|What sport has a hoop and a backboard?|basketball
2|What is a score of zero called in tennis?|love
2|Which sport uses a puck?|hockey/ice hockey
3|What is it called when a bowler throws three strikes in a row?|Turkey
2|How many holes are on a standard golf course?|18
3|Which country invented judo?|Japan
2|How many players does a baseball team have on the field?|9
2|How many points is a three-pointer worth plus a free throw?|4
2|How many points is a field goal worth in football?|3
3|How many points is a safety worth in football?|2
2|How many bases do you touch on a home run, counting home plate?|4
2|How many innings are in a regular baseball game?|9
2|How many strikes make an out in baseball?|3
2|How many balls make a walk in baseball?|4
1|How many outs does each team get per inning in baseball?|3
2|How many quarters are in a football game?|4
2|How many periods are in a hockey game?|3
2|How many players from one team are on the ice in hockey, counting the goalie?|6
2|How many pins are there in bowling?|10
2|What do you call the championship game of the NFL?|Super Bowl
2|What do you call the championship of Major League Baseball?|World Series
2|What do you call college basketball's big spring tournament?|March Madness/NCAA tournament
2|What color card gets you thrown out of a soccer game?|red
2|What color card is a warning in soccer?|yellow
2|What do you call the only soccer player who can use their hands?|goalkeeper/goalie/keeper
2|What do you call hitting a baseball out of the park with the bases loaded?|grand slam
2|What do you call the person who carries a golfer's bag?|caddie/caddy
2|What do golfers yell to warn people of a flying ball?|fore
2|What do golfers put the ball on before the first shot?|tee
2|What do you call getting the ball in with one shot in golf?|hole in one/ace
2|What do golfers call one stroke under par?|Birdie
3|What are the three legs of a triathlon?|swim bike run/swimming biking running/swim bike and run/swimming cycling running/run bike swim/bike run swim/bike swim run/swim run bike
2|How long is a marathon, to the nearest mile?|26/26.2
2|What do you call three goals by one player in a game?|hat trick
2|Which boxer was born Cassius Clay?|(Muhammad) Ali
4|What color jersey does the leader of the Tour de France wear?|yellow
2|In football, how many yards do you need for a first down?|10
2|Which position in baseball crouches behind home plate?|catcher
3|What do golfers call one stroke over par?|bogey
2|What do golfers call the short grass around the hole?|green/putting green
3|What do golfers call a sand trap?|bunker/sand trap
2|What golf club do you use on the green?|putter
3|What do you call a tied score of 40-40 in tennis?|deuce
2|What do you call a serve in tennis that isn't touched?|ace
3|What tennis tournament is played on clay in Paris?|French Open/Roland Garros
3|What tennis tournament is famous for strawberries and white clothes?|Wimbledon
2|What do you call getting double digits in three stats in basketball?|triple double
2|What do you call bouncing the ball while moving in basketball?|dribbling/dribble
2|What do you call walking with the ball without dribbling?|traveling/travel
2|What do you call a missed shot you grab off the rim?|rebound
2|What basketball player's shoes have a "Jumpman" logo?|(Michael) Jordan
2|What NBA team did Michael Jordan win six titles with?|(Chicago) Bulls
2|What city do the NBA's Lakers and Clippers share in their names?|Los Angeles/LA
2|What NBA team plays in Boston?|Celtics/Boston Celtics
2|What NBA team plays in Denver?|Nuggets/Denver Nuggets
2|What NBA team plays in Miami?|Heat/Miami Heat
2|What NBA team plays in San Antonio?|Spurs/San Antonio Spurs
2|What NFL team plays in Denver?|Broncos/Denver Broncos
1|What NFL team plays in Green Bay?|Packers/Green Bay Packers
2|What NFL team plays in Dallas?|Cowboys/Dallas Cowboys
2|What NFL team plays in Pittsburgh?|Steelers/Pittsburgh Steelers
2|What NFL team plays in Chicago?|Bears/Chicago Bears
2|What NFL team plays in Kansas City?|Chiefs/Kansas City Chiefs
2|What NFL team plays in New Orleans?|Saints/New Orleans Saints
3|What NFL team has fans called the 12s?|Seahawks/Seattle Seahawks/Seattle
3|What baseball team plays at Fenway Park?|(Boston) Red Sox
2|What baseball team plays at Wrigley Field?|(Chicago) Cubs
2|What baseball team wears pinstripes and plays in the Bronx?|(New York) Yankees
3|What baseball team plays in Denver?|(Colorado) Rockies
3|What baseball team plays in St. Louis?|(St. Louis) Cardinals
3|What NHL team plays in Detroit?|Red Wings/Detroit Red Wings
3|What NHL team plays in Pittsburgh?|Penguins/Pittsburgh Penguins
2|What quarterback won seven Super Bowls?|(Tom) Brady
2|What golfer is known for red shirts on Sunday?|(Tiger) Woods
2|What swimmer has the most Olympic gold medals ever?|(Michael) Phelps
2|What Jamaican is the fastest man ever timed?|(Usain) Bolt
2|What gymnast has won the most world championship medals?|(Simone) Biles
3|What sisters named Venus and Serena dominated tennis?|Williams/the Williams sisters/Williams sisters
2|What hockey player is called "The Great One"?|(Wayne) Gretzky
3|What baseball legend was called the Sultan of Swat?|(Babe) Ruth
2|What player broke baseball's color barrier in 1947?|(Jackie) Robinson
3|What cyclist was stripped of seven Tour de France titles?|(Lance) Armstrong
2|What do you call a fight-ending punch, in two letters?|KO/knockout
2|What boxer bit Evander Holyfield's ear?|(Mike) Tyson
2|What does MMA stand for?|mixed martial arts
2|What belt color is highest for most karate students?|black/black belt
2|What race is 26.2 miles?|marathon
2|What race is 13.1 miles long?|half marathon/half
3|In which city were the first modern Olympics held in 1896?|Athens/Greece
2|How many rings are on the Olympic flag?|5
3|What is the term for two strokes under par on a hole?|Eagle
2|What is the trophy awarded to the NHL champion?|Stanley Cup
3|Which sport features a scrum?|rugby
3|What is the maximum score in ten-pin bowling?|300
5|How long is the bike leg of a full Ironman, in miles?|112
5|How many total miles are in a half Ironman?|70.3/70
5|What Hawaiian town hosts the famous Ironman championship?|Kona/Kailua-Kona
3|What horse race is called the Run for the Roses?|Kentucky Derby
3|Name one of the three Triple Crown horse races.|Kentucky Derby/Preakness/Belmont/Preakness Stakes/Belmont Stakes
4|What horse still holds the Kentucky Derby record from 1973?|Secretariat
3|What track event has you jump over barriers?|hurdles/steeplechase
3|What track event uses a long bendy stick?|pole vault
3|What Olympic event has ten events in two days?|decathlon
5|What Olympic event has seven events, traditionally for women?|heptathlon
4|What winter sport combines skiing and rifle shooting?|biathlon
2|What winter sport has people sweeping ice in front of a stone?|curling
4|What winter sport goes headfirst down an ice track on a small sled?|skeleton
3|What swimming stroke is done on your back?|backstroke
3|What swimming stroke is named after an insect?|butterfly
2|What do you call the wooden stick-and-net sport with Native American roots?|lacrosse
2|What sport uses a shuttlecock?|badminton
2|What sport uses a paddle and a wiffle-style ball on a small court?|pickleball
3|What sport has a wicket and overs?|cricket
2|What sport uses horses and mallets?|polo
5|What New Zealand rugby team performs the haka?|All Blacks
3|What do you call the player who snaps the football?|center
2|What do you call tackling the quarterback behind the line?|sack
3|What do you call the area where touchdowns are scored?|end zone
5|What is a perfect score in a single game of snooker, without fouls?|147
5|Which martial art's name means "empty hand"?|karate
5|How many inches across is a basketball hoop?|18
5|What trophy goes to the Super Bowl winner?|(Vince) Lombardi (Trophy)/Lombardi Trophy/Vince Lombardi Trophy
2|What trophy goes to the best college football player?|Heisman (Trophy)
3|What award goes to the best pitcher in baseball?|Cy Young (Award)
5|What do you call three under par on one hole?|albatross/double eagle
4|What fencing weapon starts with E?|epee
3|What sport has been played on the Moon?|golf/gold
4|Which country has played in every men's soccer World Cup?|Brazil
4|Which country was curling invented in?|Scotland
5|What state is NFL star Christian McCaffrey from?|Colorado
2|In football, what is the name for a kickoff that goes into the end zone and isn't returned?|touchback/touch back/a touchback
5|Which sport was first called mintonette?|volleyball
2|What did the first basketball players shoot the ball into?|peach baskets/peach basket/a peach basket/baskets/fruit baskets
4|What is this climbing clip called?|carabiner/karabiner|thing-carabiner
4|What do the five Olympic rings stand for?|(the) continents/five continents/parts of the world
2|Which streaming service started showing NFL games on Christmas Day in 2024?|Netflix
`,
brd: `
1|Which company has a logo of golden arches?|McDonald's
1|Which company makes the iPhone?|Apple
1|Which company makes the PlayStation?|Sony
1|What company has a bitten fruit as its logo?|Apple
1|What search engine's name became a verb?|Google
1|What fast food chain has a red-haired girl with pigtails?|Wendy's
2|Which company uses a green mermaid logo?|Starbucks
2|Which brand's slogan is "Just Do It"?|Nike
2|What does the "A" in "AI" stand for?|artificial/artificial intelligence
2|Which furniture store sells meatballs?|IKEA
2|Which insurance company uses a talking gecko?|GEICO
2|Which car company makes the Civic?|Honda
3|In what year was the first iPhone released?|2007
2|What does 'www' stand for in a web address?|world wide web
2|What fast food chain has a king as its mascot?|Burger King
2|What fast food chain sells "finger lickin' good" chicken?|KFC/Kentucky Fried Chicken
2|What fast food chain has cows that say "Eat Mor Chikin"?|Chick-fil-A/chick fil a
2|What fast food chain is known for tacos and a bell?|Taco Bell
2|What sandwich chain says "Eat Fresh"?|Subway
2|What pizza chain has a domino in its logo?|Domino's
2|What pizza chain has a red roof?|Pizza Hut
2|What donut chain does "America run on"?|Dunkin (Donuts)
2|What store has a red bullseye logo?|Target
2|What big-box chain was founded by Sam Walton?|Walmart
2|What warehouse store is famous for its $1.50 hot dog and soda deal?|Costco
2|What home store is orange and sells lumber?|Home Depot/The Home Depot
2|What company has a smile-shaped arrow from A to Z?|Amazon
2|What company makes the Xbox?|Microsoft
2|What company makes the Switch?|Nintendo
2|What company makes the Galaxy phone?|Samsung
2|What company makes the Mustang?|Ford
2|What company makes the Corvette?|Chevrolet/Chevy
1|What company makes the Wrangler?|Jeep
2|What company makes the Model 3 and Cybertruck?|Tesla
2|What company makes the Prius?|Toyota
2|What company made the Beetle?|Volkswagen/VW
2|What drink "gives you wings"?|Red Bull
2|What candy says "Taste the Rainbow"?|Skittles
2|What candy "melts in your mouth, not in your hand"?|M&M's/M&Ms/M and Ms/MMs
2|What candy bar asks you to "Have a Break"?|Kit Kat/KitKat
2|What cereal has a tiger who says "They're great"?|Frosted Flakes
2|What cereal has a leprechaun and marshmallows?|Lucky Charms
2|What cereal has a rabbit who can never have any?|Trix
2|What is Apple's voice assistant called?|Siri
2|Which car brand's logo is a prancing horse?|Ferrari
3|How many rings are in the Audi logo?|4
4|What does USB stand for?|universal serial bus
2|Which company was co-founded by Bill Gates and Paul Allen?|Microsoft
5|What does "PDF" stand for?|Portable Document Format
3|Which toy company's name comes from the Danish for "play well"?|LEGO
2|Which candy bar shares its name with a planet?|Mars
3|Which country is Samsung from?|South Korea/Korea
3|What does the "GPS" in your phone stand for?|global positioning system/global positioning satellite
2|Which brand's name is short for "Bayerische Motoren Werke"?|BMW
2|What home store is blue and is Home Depot's rival?|Lowe's
3|What company makes the 911?|Porsche
3|What company makes the Altima?|Nissan
3|What company makes the Outback and Forester?|Subaru
2|What car brand has a raging bull logo?|Lamborghini
2|What car brand has a three-pointed star logo?|Mercedes (Benz)/Mercedes-Benz
3|What car brand has a trident logo?|Maserati
2|What cereal has Snap, Crackle and Pop?|Rice Krispies
2|What cereal has a toucan?|Froot Loops/fruit loops
2|What cereal has a captain?|Cap'n Crunch/Captain Crunch
3|What chip brand says "Betcha can't eat just one"?|Lay's
3|What chips come in a tall can?|Pringles
2|What snack has a cheetah in sunglasses?|Cheetos
2|What cookie do you twist, lick and dunk?|Oreo/Oreos
2|What soda is Coke's biggest rival?|Pepsi
2|What soda has 23 flavors?|Dr Pepper/Doctor Pepper
3|What battery brand has a pink bunny?|Energizer/Duracell
2|What cleaning brand has a bald man with an earring?|Mr. Clean/Mister Clean
2|What tissue brand name do people use for all tissues?|Kleenex
2|What brand of cotton swab do people use as the name for all of them?|Q-tip/Q-tips/qtip
2|What brand of plastic bag has a zipper seal and a famous name?|Ziploc/Ziplock
2|What brand of permanent marker is most famous?|Sharpie
2|What brand of colored wax sticks do kids draw with?|Crayola
2|What tire company's mascot is a puffy white man?|Michelin
2|What insurance company has a duck?|Aflac
2|What insurance company has Flo?|Progressive
2|What shoe brand has three stripes?|Adidas
2|What shoe brand has a leaping cat?|Puma
2|What shoe brand makes Chuck Taylors?|Converse
2|What shoe brand is full of holes and foam?|Crocs
3|What jewelry store is known for its light blue box?|Tiffany (& Co)/Tiffany's/Tiffany and Co
2|What watch brand has a crown logo?|Rolex
2|What luxury brand has interlocking Cs?|Chanel
2|What luxury brand has interlocking Gs?|Gucci
2|What luxury brand has LV on its bags?|Louis Vuitton
3|What motorcycle brand is from Milwaukee?|Harley (Davidson)/Harley-Davidson
2|What social app is known for disappearing photos?|Snapchat
2|What social app is known for short dance videos?|TikTok
2|What app has you swipe right?|Tinder/Bumble/Hinge
2|What app has a green owl that teaches languages?|Duolingo
2|What music app has a green circle logo?|Spotify
2|What was Twitter renamed?|X
2|What was Facebook's parent company renamed?|Meta
2|Who founded Facebook?|(Mark) Zuckerberg
2|Who co-founded Apple and wore black turtlenecks?|(Steve) Jobs
2|Who founded Amazon?|(Jeff) Bezos
2|What do you call unwanted email?|spam/junk/junk mail
2|What do you call a fake email that tries to steal your password?|phishing
4|What was Google's original name?|BackRub
3|Which company made the 2600 game console in the 1970s?|Atari
4|Which company invented the Post-it Note?|3M
5|What French car brand has a lion for a logo?|Peugeot
3|What luxury brand does Toyota own?|Lexus
3|What luxury brand does Honda own?|Acura
3|What luxury brand does Nissan own?|Infiniti
3|What do you call the little pictures you click to open apps?|icon/icons
2|What key combo copies text on a Windows PC?|Control C/Ctrl C/Ctrl+C/Control+C
3|What key combo undoes a mistake on a Windows PC?|Control Z/Ctrl Z/Ctrl+Z/Control+Z
4|What does CPU stand for?|central processing unit
4|What does RAM stand for?|random access memory
4|What does HTML stand for?|hypertext markup language
3|What does VPN stand for?|virtual private network
4|What does ATM stand for at a bank?|automated teller machine/automatic teller machine
2|What does CEO stand for?|chief executive officer
2|What does IPO stand for in business?|initial public offering
3|What stock market is on Wall Street, in four letters?|NYSE/New York Stock Exchange
5|What was Nike's original company name?|Blue Ribbon Sports
4|Which company did Jeff Bezos almost name "Cadabra"?|Amazon
5|What early internet company was famous for "You've Got Mail"?|AOL/America Online
4|What popular 1990s web browser starts with N?|Netscape (Navigator)
3|Which delivery company hides an arrow in its logo?|FedEx/Federal Express
3|Which video game company started out making playing cards in 1889?|Nintendo
4|Which soda was first sold as "Brad's Drink"?|Pepsi/Pepsi-Cola/Pepsi Cola
4|Which car brand is named after a businessman's daughter?|Mercedes (Benz)
5|Which electronics giant's first product was a rice cooker that didn't work?|Sony
4|Which company's search engine was first called BackRub?|Google
4|Which toy began as a wallpaper cleaner?|Play-Doh/Play Dough/Playdough/Play Doh
5|Which lemon-lime soda once contained lithium?|7UP/7 Up/Seven Up
5|What is Barbie's last name?|Roberts
3|Which tire company hands out stars to restaurants?|Michelin
4|Which sneaker company was first called Blue Ribbon Sports?|Nike
3|What did Amazon sell when it first opened?|books
4|Which app was first called Picaboo?|Snapchat/Snap
4|Which company's first logo showed Isaac Newton sitting under a tree?|Apple
5|What two words did the first text message say, in 1992?|Merry Christmas
`,
hom: `
1|What do you use to boil water for tea?|kettle/tea kettle/pot/teapot/tea pot
1|How many hours are in two days?|48
1|What is the part of a car that turns gas into motion?|engine/motor
1|How many sides does a hexagon have?|6
1|How many days are in a leap year?|366
1|How many sides does a stop sign have?|8
1|What do you put on a cut to cover it, sold in little strips?|(adhesive) bandage/band-aid/plaster
1|What do you open to keep dry in the rain?|umbrella
1|What machine washes your clothes?|washing machine/washer
1|What do you use to brush your teeth, along with a brush?|toothpaste
1|How many minutes are in an hour?|60
1|How many days are in a week?|7
1|How many months are in a year?|12
1|What do you call the top covering of a house?|roof
1|What do you wear on your wrist to tell time?|watch/wristwatch
1|What do you use to unlock a door?|key/keys
1|What room do you cook in?|kitchen
1|What do you call the day after Thursday?|Friday
1|How many zeros are in one million?|6
3|What kitchen tool do you use to drain pasta?|colander/strainer/sieve
4|What do you call the wooden trim along the bottom of a wall?|baseboard/skirting board/baseboards
2|Which tool do you use to tighten a nut?|wrench/spanner/ratchet
3|What device cuts the power when a circuit is overloaded?|breaker/circuit breaker/fuse
2|What does "RSVP" ask you to do?|reply/respond/say if you are coming/answer
3|How many inches are in a yard?|36
4|What is the traditional gift for a 25th wedding anniversary?|Silver
2|What is the square root of 144?|12
3|How many teaspoons are in a tablespoon?|3
2|How many seconds are in five minutes?|300
2|How many weeks are in a year?|52
2|How many years are in a decade?|10
1|How many years are in a century?|100
2|How many inches are in a foot?|12
3|How many ounces are in a pound?|16
2|How many quarters make ten dollars?|40
2|How many nickels are in a dollar?|20
2|If it is 3 p.m., what is that in 24-hour time?|15:00/1500/15
2|If something is half off of $80, what do you pay?|40
2|What is 15 percent of 200?|30
2|What tool do you use to drive a nail?|hammer
2|What tool has a bubble in it to check that something is straight?|level/spirit level
2|What tool cuts wood with a toothed blade?|saw
2|What kind of paper smooths wood?|sandpaper
2|What kind of tape is gray and fixes almost anything?|duct (tape)
2|What do you call the hole-making power tool?|drill
2|What kind of screwdriver has a cross-shaped tip?|Phillips (head)
2|What bill do you pay every month to live in someone else's place?|rent
2|What do you call a loan used to buy a house?|mortgage
3|What do you call the person who rents an apartment from a landlord?|tenant/renter
2|What do you call money left for a waiter?|tip/gratuity
2|What light on the back of a car tells people you are stopping?|brake light/brake lights/brakes
2|What do you call the round thing you steer a car with?|steering wheel/wheel
2|What do you call the car pedal that makes it go?|gas/accelerator/gas pedal/throttle
2|What holiday falls on October 31?|Halloween
2|What holiday do Americans celebrate on the fourth Thursday of November?|Thanksgiving
2|What month has the fewest days?|February
2|What do you call the night before a new year begins?|New Year's Eve
2|What do people hide and hunt for on Easter?|eggs/easter eggs
2|What do you call pants cut above the knee?|shorts
2|What do you call the strap that holds up your pants?|belt
2|What do you call a hat with no brim, knitted for winter?|beanie/toque/knit cap
4|What does APR stand for on a credit card?|annual percentage rate/interest rate/interest
4|What is the vertical wood board that frames a wall called?|stud/studs
2|What tool tells you if a shelf is perfectly flat?|level/spirit level
3|What is the paste between bathroom tiles called?|grout
3|What do you call the person who officiates a wedding?|officiant/minister/priest/pastor/celebrant
2|What is a legal document that says who gets your things when you die?|will/last will and testament/last will
3|What do you pay out of pocket before insurance kicks in?|Deductible
3|How many months have exactly 30 days?|4
4|How many cups are in a gallon?|16
3|What car part recharges the battery while you drive?|alternator
4|How many sides does a dodecagon have?|12
2|What is 7 times 12?|84
2|What is 9 times 8, plus 3?|75
2|If a triangle has angles of 90 and 45, what is the third angle?|45
3|How many feet are in a mile?|5280
3|How many ounces are in a cup?|8
4|How many pints are in a quart?|2
3|How many quarts are in a gallon?|4
2|How many items are in a baker's dozen?|13
3|How many years are in a millennium?|1000
2|How many degrees are in a right angle?|90
3|What is the Roman numeral for 50?|L
3|What is the Roman numeral for 100?|C
3|What six-sided L-shaped tool comes with flat-pack furniture?|allen (wrench)/allen key/hex key/hex wrench
3|What is the kitchen or bathroom sealant you squeeze from a gun?|caulk/caulking/silicone
3|What do you call the sheets of plaster that make up inside walls?|drywall/sheetrock/plasterboard
2|What do you call the fluffy stuff inside walls that keeps heat in?|insulation
4|What is the decorative strip where a wall meets the ceiling called?|crown molding/molding/cornice
5|What U-shaped pipe sits under a sink and keeps smells out?|p-trap/trap/s-trap
2|What cup-shaped tool unclogs a toilet?|plunger
2|What do you call the ditch or pipe along a roof that catches rain?|gutter/gutters
3|What do you call a window that sits in the roof?|skylight
4|What do you call the small hole you drill before the screw goes in?|pilot (hole)
3|What gray mix of cement, sand and gravel do sidewalks use?|concrete
2|What do you call the money you put down first when you buy a house?|down payment/deposit
2|What three-digit number rates how well you pay your debts?|credit score/fico (score)
2|What do you call the tax form most U.S. workers get from their job each January?|W-2/w2
2|What do you call the contract you sign to rent an apartment?|lease
2|What retirement savings plan is named after a section of the tax code?|401k/401(k)
3|What do you call losing value over time, like a new car does?|depreciation/depreciate
3|What do you call the spare small tire some cars carry?|donut/doughnut/spare
3|What cools a car's engine, sitting behind the grille?|radiator
2|What do you call the stick that checks your oil?|dipstick
3|What does a flashing yellow traffic light mean?|caution/slow down/proceed with caution
2|What do you call a car that runs on both gas and electricity?|hybrid
3|What do you call the party thrown for someone about to have a baby?|baby shower
2|What do you call the party for a groom before his wedding?|bachelor (party)/stag party/stag do
2|What small green plant do couples kiss under at Christmas?|mistletoe
2|What holiday is on the first Monday of September in the U.S.?|Labor Day
4|What is the birthstone for January?|garnet
3|What wedding anniversary is called golden?|50/50th
4|What do you call the piece of cloth men tuck into a suit's chest pocket?|pocket square/handkerchief
2|What do you call formal men's jackets worn with a bow tie?|tuxedo/tux
2|What do you call shoes with a strap between your toes?|flip flops/flip-flops/thongs/sandals
3|What sturdy blue cotton fabric are jeans made of?|denim
4|What do you call the crisscross pattern on Scottish kilts?|tartan/plaid
2|What do you call the fancy buttons that hold a shirt cuff together?|cufflinks/cuff links/cufflink
2|Which hand do people usually wear a wedding ring on in the U.S.?|left
2|What do you call the person who sells houses for a living?|realtor/real estate agent
2|What do you call a person who fixes pipes?|plumber
3|What do you call a person who arranges flowers for a living?|florist
3|What do you call a foot doctor?|podiatrist
3|What is the handrail and its posts on a staircase called?|banister/balustrade/railing/bannister
5|What do you call the horizontal beam above a door?|lintel/header
4|What birthstone goes with May?|Emerald
5|What is the vertical face of a stair step called?|riser
4|What is the traditional first anniversary gift?|Paper
4|What is the Roman numeral for 500?|D
3|What number is the Roman numeral XL?|40
3|How many years are in a score?|20
4|How many items are in a gross?|144
3|How many nights are in a fortnight?|14
5|What do you call the triangular part of a wall under a pitched roof?|gable
4|What do you call the horizontal beams that hold up a floor?|joists/joist
4|What do you call the sloped beams that hold up a roof?|rafters/rafter
5|What do you call the vertical side piece of a door frame?|jamb/door jamb
5|What is the waterproof metal strip where a roof meets a chimney called?|flashing
5|What wood joint has fan-shaped fingers that lock together in drawers?|dovetail (joint)
3|What do you call the short wall around a kitchen counter that protects from splashes?|backsplash
3|What do you call interest that earns interest?|compound (interest)
3|What do you call the document that proves you own a car?|title
3|What kind of house shares one wall with its neighbor?|duplex/semi-detached/townhouse/townhome
3|What part of a car cleans up its exhaust and often gets stolen?|catalytic (converter)
2|What do you use to connect a dead battery to a live one?|jumper cables/jumper cable/jump leads
4|What is the birthstone for February?|amethyst
4|What is the birthstone for September?|sapphire
4|What wedding anniversary is called diamond?|60/60th/75/75th
3|What teardrop pattern is common on ties and bandanas?|paisley
3|What do you call pants that flare out from the knee down?|bell bottoms/bell-bottoms/flares/bootcut
4|What wide sash is worn at the waist with a tuxedo?|cummerbund
5|What do you call a person who shoes horses?|farrier/blacksmith
5|What do you call a person who makes candles?|chandler
3|What do you call a doctor who treats skin?|dermatologist
2|What do you call the dentist who straightens teeth?|orthodontist
5|What do you call the little posts that hold up a stair handrail?|balusters/baluster/spindles/spindle
5|What do you call a small dome on top of a roof, often with windows?|cupola
3|What do you call a person who studies or makes maps?|cartographer
4|What do you call a person who stuffs animals?|taxidermist
4|What is the birthstone for July?|ruby
5|How many minutes are in a week?|10080
3|Which month has the shortest name?|May
4|Which U.S. bill has Independence Hall on the back?|100/hundred/hundred dollar bill
5|Which king in a deck of cards has no mustache?|(King of) hearts/heart
4|What is this?|abacus|thing-abacus
2|What is this?|anvil|thing-anvil
4|What is this?|weather vane/weathervane/wind vane/weathercock/weather cock|thing-weathervane
2|What is this?|lava lamp|thing-lavalamp
2|What is this?|hourglass/sand timer/sandglass/egg timer|thing-hourglass
5|What shiny, stringy tree decoration was once made of real silver?|tinsel
`,
art: `
1|Who wrote Romeo and Juliet?|(William) Shakespeare
1|Name one of the three primary colors of paint.|red/yellow/blue
1|What color do you get by mixing blue and yellow?|green
1|Who painted the Mona Lisa?|(Leonardo) da Vinci/Leonardo
1|What wooden puppet's nose grows when he lies?|Pinocchio
1|What girl in a red hood meets a wolf?|Little Red Riding Hood/Red Riding Hood
1|What girl eats the three bears' porridge?|Goldilocks
1|Who is Juliet's true love?|Romeo
1|What color do you get by mixing red and white?|pink
2|Which Dr. Seuss character stole Christmas?|The Grinch/Grinch
2|Who wrote the Harry Potter books?|(J.K.) Rowling/JK Rowling
3|What is the name of the lion in The Chronicles of Narnia?|Aslan
2|Who painted The Starry Night?|(Vincent) van Gogh/Gogh
3|Who wrote Pride and Prejudice?|(Jane) Austen
2|Which artist famously cut off part of his own ear?|(Vincent) van Gogh/Gogh
2|What boy never grows up and lives in Neverland?|Peter Pan
3|What bear loves honey and lives in the Hundred Acre Wood?|(Winnie the) Pooh/Pooh Bear
3|What gloomy donkey is friends with Winnie the Pooh?|Eeyore
3|What girl falls down a rabbit hole?|Alice
2|What detective lives on Baker Street?|(Sherlock) Holmes
2|What is Sherlock Holmes's partner called?|(Dr.) Watson/John Watson/Doctor Watson
2|What vampire count lives in Transylvania?|(Count) Dracula
2|What Dr. Seuss book is about breakfast and Sam-I-Am?|Green Eggs and Ham
2|What Dr. Seuss character speaks for the trees?|The Lorax/Lorax
2|What monkey is friends with the Man with the Yellow Hat?|Curious George/George
2|What spider writes words in her web to save a pig?|Charlotte
3|What is the pig's name in Charlotte's Web?|Wilbur
2|What chocolate maker hides golden tickets?|(Willy) Wonka
2|What color do you get by mixing red and blue?|purple/violet
4|Who painted The Scream?|(Edvard) Munch
2|Which museum is home to the Mona Lisa?|The Louvre/Louvre
2|What is the Japanese art of folding paper?|Origami
3|Who wrote The Great Gatsby?|(F. Scott) Fitzgerald/Scott Fitzgerald
3|What is the name of the whale in the novel by Herman Melville?|Moby Dick
3|Which book's society is watched by Big Brother?|1984/nineteen eighty four
2|What is a story of someone's life written by that same person?|autobiography/memoir
5|Who created the detective Hercule Poirot?|(Agatha) Christie
3|Which artist is famous for painting soup cans?|(Andy) Warhol
3|Who carved the statue of David in Florence?|Michelangelo
4|Who wrote Frankenstein?|(Mary) Shelley
4|What art style was Salvador Dalí known for?|surrealism/surrealist
2|What is the first name of the kid in Diary of a Wimpy Kid?|Greg/Gregory
3|What Shakespeare play has the line "To be or not to be"?|Hamlet
3|What Shakespeare play has three witches?|Macbeth
3|What was William Shakespeare's theater called?|Globe/The Globe/Globe Theatre
3|What novel has a character named Atticus Finch?|To Kill a Mockingbird
3|What novel has boys stranded on an island with a conch?|Lord of the Flies
2|What novel has pigs that take over a farm?|Animal Farm
3|What novel by John Steinbeck features George and Lennie?|Of Mice and Men
2|What novel has a wealthy man named Jay throwing parties?|The Great Gatsby/Great Gatsby
3|What novel stars Holden Caulfield?|The Catcher in the Rye/Catcher in the Rye
2|What Dickens character says "Bah! Humbug!"?|(Ebenezer) Scrooge
3|What Dickens orphan asks for more?|Oliver (Twist)
3|What Mark Twain boy tricks friends into painting a fence?|Tom Sawyer
3|What Louisa May Alcott novel follows the March sisters?|Little Women
3|What Jane Austen man wins over Elizabeth Bennet?|(Mr.) Darcy/Mister Darcy
2|Who wrote The Cat in the Hat?|Dr. Seuss/Doctor Seuss/Theodor Geisel
3|Who wrote Charlie and the Chocolate Factory?|(Roald) Dahl
3|Who wrote The Lord of the Rings?|(J.R.R.) Tolkien/JRR Tolkien
2|What is the name of the hobbit who carries the ring?|Frodo (Baggins)
3|Who wrote The Shining and It?|(Stephen) King
3|Who wrote The Raven?|(Edgar Allan) Poe/Edgar Poe
4|Who wrote The Old Man and the Sea?|(Ernest) Hemingway
3|Who wrote A Christmas Carol?|(Charles) Dickens
2|What do you call a three-line Japanese poem?|haiku
2|What do you call a story of made-up events?|fiction/novel
2|What do you call a book of maps?|atlas
3|What do you call a book of synonyms?|thesaurus
3|What do you call the person who writes plays?|playwright/dramatist
4|What Italian city has Michelangelo's David?|Florence
3|What chapel ceiling did Michelangelo paint?|Sistine (Chapel)
2|What Dutch painter made many paintings of sunflowers?|(Vincent) van Gogh/Gogh
3|What Spanish painter co-founded Cubism?|(Pablo) Picasso
4|What French painter is famous for water lilies?|(Claude) Monet
2|What Mexican painter is famous for self-portraits and her eyebrows?|(Frida) Kahlo/Frida
3|What TV painter loved happy little trees?|(Bob) Ross
4|What is painting on wet plaster called?|Fresco
3|Which novel opens with "Call me Ishmael"?|Moby-Dick
5|How many lines are in a sonnet?|14
4|Which Shakespeare play features the character Shylock?|The Merchant of Venice
5|Who wrote One Hundred Years of Solitude?|(Gabriel) García Márquez/Marquez
3|What Greek poet wrote the Iliad and the Odyssey?|Homer
2|What Greek hero had one weak spot, his heel?|Achilles
2|What Greek god ruled the sea?|Poseidon
2|What Greek god threw lightning bolts?|Zeus
2|What Greek god ruled the underworld?|Hades
2|What Greek monster had snakes for hair?|Medusa/Gorgon
3|What Greek inventor's son flew too close to the Sun?|Icarus
3|What Roman god is the match for Ares, god of war?|Mars
3|What Roman goddess of love matches Aphrodite?|Venus
2|What Norse god has one eye and rules Asgard?|Odin
2|What horse with wings appears in Greek myth?|Pegasus
2|What bird rises from its own ashes?|phoenix
3|What king pulled a sword from a stone?|(King) Arthur
3|What was King Arthur's sword called?|Excalibur
3|What wizard advised King Arthur?|Merlin
2|What outlaw robbed the rich to give to the poor?|Robin Hood
5|What artist painted melting clocks?|(Salvador) Dali
4|What artist painted Girl with a Pearl Earring?|(Johannes) Vermeer/Jan Vermeer
5|What artist painted The Kiss in gold?|(Gustav) Klimt
5|What artist painted The Birth of Venus?|(Sandro) Botticelli
5|What artist painted American Gothic, the couple with the pitchfork?|(Grant) Wood
4|What artist dripped paint all over giant canvases?|(Jackson) Pollock
3|What secretive street artist made Girl with Balloon?|Banksy
4|What do you call a painting of bowls of fruit and objects?|still life
3|What do you call a picture an artist makes of themselves?|self-portrait/self portrait
3|What do you call art made of small colored tiles?|mosaic
4|What do you call the stand that holds a canvas?|easel
3|What do you call the board a painter mixes colors on?|palette/pallet
3|What do you call colors opposite each other on the color wheel?|complementary (colors)
5|Which painter founded pointillism?|(Georges) Seurat
5|What is the strong contrast of light and dark in painting called?|Chiaroscuro
5|Who wrote The Divine Comedy?|Dante (Alighieri)/Alighieri
5|What was George Orwell's real name?|(Eric) Blair
5|What Japanese artist made The Great Wave?|(Katsushika) Hokusai
5|What artist sculpted The Thinker?|(Auguste) Rodin
5|What museum in Florence holds The Birth of Venus?|Uffizi/The Uffizi/Uffizi Gallery
4|Which Dr. Seuss book uses only 50 different words?|Green Eggs and Ham
5|What was the painter Caravaggio's first name?|Michelangelo
3|Which Shakespeare play says something is rotten in the state of Denmark?|Hamlet
3|Which museum was the Mona Lisa stolen from in 1911?|(The) Louvre
4|In the novel 1984, what is the number of the torture room?|101/Room 101
4|In the original book, what color are Dorothy's magic shoes in Oz?|silver
5|What food did people use to erase pencil marks before rubber erasers?|bread/bread crumbs/breadcrumbs
2|What town does the Grinch steal Christmas from?|Whoville/Who-ville/Who ville
`,
gam: `
1|What color is Pac-Man?|yellow
1|What is the name of Mario's brother?|Luigi
1|How many squares do you need in a row to win tic-tac-toe?|3
2|What animal is Sonic?|Hedgehog
1|How many cards are in a standard deck (no jokers)?|52
1|What game has you hide while someone counts?|hide and seek
2|Which chess piece can move in an L shape?|knight/horse
2|What does "LOL" stand for?|laughing out loud/laugh out loud
2|Which game has properties, houses, hotels and a jail?|Monopoly
3|In U.S. Monopoly, which property costs the most?|Boardwalk
4|How many dots are on a standard six-sided die in total?|21
2|What beats scissors in rock, paper, scissors?|rock
2|What beats rock in rock, paper, scissors?|paper
2|What do you yell when you are down to one card in a colorful card game?|Uno
2|What game has a wobbly tower of wooden blocks?|Jenga
2|What party game has a mat of colored dots and a spinner?|Twister
2|What game has you guess grid squares to find a hidden navy?|Battleship
2|Finish the name of the board game: Chutes and...|Ladders
2|What word game has letter tiles worth points?|Scrabble
2|What game has a patient whose nose lights up?|Operation
3|What game has little plastic marble-eating animals?|Hungry Hungry Hippos/Hungry Hippos
2|What candy-themed board game has a winding, colorful path and gingerbread-man pieces?|Candy Land/Candyland
3|What world-conquest board game uses little armies?|Risk
2|What piece is the most powerful in chess?|queen
2|What piece must be protected in chess?|king
2|What do you call a win in chess?|checkmate/mate
2|How many squares wide is a chessboard?|8
2|How many pieces does each chess player start with?|16
2|What does "BRB" mean in a text?|be right back
2|What does "IDK" mean in a text?|I don't know/I do not know
2|What does "TTYL" mean in a text?|talk to you later
2|What does "OMG" mean in a text?|oh my god/oh my gosh/oh my goodness
2|Which game asks you to work out who did it, where and with what?|Clue/Cluedo
3|What is the highest-value letter tile, tied with Z, in Scrabble?|Q
2|What is the best possible hand in poker?|royal flush
3|What is the name of the princess Link rescues?|Zelda
2|What does "GOAT" mean online?|Greatest of all time
2|What does "FOMO" stand for?|Fear of missing out
3|What do you call a character the computer controls in a game?|NPC/non-player character/non playable character/bot
2|Which block-building game features Creepers?|Minecraft
3|How many dice do you roll in Yahtzee?|5
3|Which country created Tetris?|Soviet Union/Russia/USSR
3|How many squares are on a chessboard?|64/204
2|How many pawns does each chess player start with?|8
2|What chess piece looks like a castle?|rook/castle
2|What chess piece only moves diagonally?|bishop
2|What playing card ranks just below the queen?|jack
2|What do you call the four groups in a deck of cards?|suits/suit
2|Name one of the four suits in a deck of cards.|hearts/diamonds/clubs/spades/heart/diamond/club/spade
2|What card game tries to reach 21?|blackjack/21/twenty one
4|What card do you never want to take in Hearts?|queen of spades
2|What poker hand has five cards of the same suit?|flush
3|What poker hand has three of one kind and two of another?|full house
3|What poker hand has five cards in a row?|straight
2|What do you call bluffing with a blank expression?|poker face
2|What casino game has a spinning wheel and a little ball?|roulette
3|What casino game is played by rolling two dice?|craps
2|What do you call two ones on dice?|snake eyes
4|What is the total of opposite sides on a die?|7
2|What twisting color puzzle was invented in Hungary in the 1970s?|Rubik's Cube/Rubik/Rubiks
2|What spring toy walks down stairs?|Slinky
2|What drawing toy has two white knobs and a red frame?|Etch A Sketch/Etch-a-Sketch
2|What toy goes up and down on a string?|yo-yo/yoyo
2|What toy is Barbie's boyfriend?|Ken
3|What handheld digital pet was a '90s craze?|Tamagotchi
2|What plumber jumps on turtles?|Mario/Super Mario
2|What princess does Mario rescue?|(Princess) Peach/Princess Toadstool
2|What spiky turtle is Mario's enemy?|Bowser/King Koopa
2|What dinosaur does Mario ride?|Yoshi
2|What item makes Mario grow big?|mushroom/super mushroom
2|What type of Pokémon is Pikachu?|electric
2|What do you throw to catch a Pokémon?|Pokeball/Poke Ball
4|What is Ash's hometown in Pokémon?|Pallet Town/Pallet
2|What color is the Pokémon Charizard, mostly?|orange/red
2|What pink puffball swallows enemies and copies powers?|Kirby
2|What game has little ghosts named Blinky, Pinky, Inky and Clyde?|Pac-Man/pacman
2|What game has falling blocks you fit into rows?|Tetris
2|What game has you tend a farm in Pelican Town?|Stardew Valley/Stardew
3|What island game stars Tom Nook?|Animal Crossing
2|What game has you control little people's lives and remove their pool ladders?|The Sims/Sims
2|What battle royale game has a Battle Bus?|Fortnite
2|What game asks who among the crew is "sus"?|Among Us
2|What game series stars Master Chief?|Halo
3|What game series stars Lara Croft?|Tomb Raider
2|What game series has you steal cars in Los Santos?|Grand Theft Auto/GTA
3|What game series stars Kratos?|God of War
2|What does "SMH" mean in a text?|shaking my head/shake my head
2|What does "TL;DR" mean?|too long didn't read/too long did not read
4|What does "ICYMI" mean?|in case you missed it
2|What does "AFK" mean in gaming?|away from keyboard
2|What does "NSFW" mean?|not safe for work
2|What does "DM" mean on social media?|direct message
2|What do you call a funny picture that spreads online?|meme
2|What do you call a photo you take of yourself?|selfie
2|What do you call the # when it's used on social media?|hashtag
2|What do you call a person who posts just to make others angry?|troll
2|What do you call a headline made to trick you into clicking?|clickbait
2|What free online encyclopedia can anyone edit?|Wikipedia
4|How many spaces are on a Monopoly board?|40
3|Which chess move lets the king and rook move together?|castling/castle
4|What was Mario called in the original Donkey Kong?|Jumpman
3|What was the first commercially successful arcade video game?|Pong
2|What game series has Link and Ganon?|Zelda/The Legend of Zelda/Legend of Zelda
2|What Nintendo fighting game puts all the characters together?|Super Smash Bros/Smash Bros/Super Smash Brothers/Smash
2|What ape throws barrels at Mario?|Donkey Kong
3|What 1997 Nintendo 64 shooter starred James Bond?|GoldenEye/GoldenEye 007
2|What two-tailed fox is Sonic's friend?|Tails
4|What game's villain AI promises you cake?|Portal/Portal 2
2|What dice game shouts its name when you roll five of a kind?|Yahtzee
2|What tabletop role-playing game uses a 20-sided die?|Dungeons and Dragons/D&D/DND/Dungeons & Dragons
4|What do you call the person who runs a Dungeons & Dragons game?|Dungeon Master/DM/Game Master
2|What do you call a hidden joke or secret in a game or movie?|Easter egg
2|What do you call beating a game as fast as possible?|speedrun/speedrunning/speed run
2|What daily word game gives you six guesses in green and yellow?|Wordle
5|How many pockets are on an American roulette wheel?|38
3|What chess opening starts with the queen's pawn to d4, then c4?|Queen's Gambit
2|What famous internet prank links to a Rick Astley song?|Rickroll/rickrolling/rick roll
3|What cheat code starts up, up, down, down?|Konami (code)
5|What was the first home video game console, released in 1972?|(Magnavox) Odyssey
3|Which puzzle video game was invented in Moscow in the 1980s?|Tetris
5|Which Pac-Man ghost is orange?|Clyde
4|What kind of animal is Knuckles from the Sonic games?|echidna
4|What is the best-selling video game of all time?|Minecraft
5|What was the first toy advertised on TV?|Mr. Potato Head/Potato Head/Mister Potato Head
4|What was the first video game played in space?|Tetris
`,
};
// real but wrong answers that sit close to a right one, so the spelling checker never waves them through
const DECOYS = `100°F|1905|1918|1939|1944|1946|1985|1987|2005|2008|212°F|A bus ride|A feather|A negative|AB positive|Abolition|Acidic|Acronym|Albania|Allstate|Aloe|Altai|Altamont|Altimeter|Alto|Andy|Angola|Antalya|Anthology|Antimony|Antz|Aphelion|Applied|Argon|Arkansas|Armenia|Ashley|Astana|Asterisk|Asteroids|Astraphobia|Auckland|Author|Avery|B negative|Badger|Bahamas|Bamako|Banjo|Basic|Batter|Beaufort|Being alone|Belgium|Bernini|Berries|Best man|Bhutan|Black Sabbath|Black beans|Blank|Blender|Blue tang|Boat|Boccaccio|Bosch|Botswana|Brass|Brazil|Brix|Brown|Bryology|Bulgaria|Burlington|Butter|Béchamel|Caliper|Capsule|Card|Caret|Carrots|Carthage|Cashew|Caspian|Caucus|Ceylon|Chain|Charm|Cher|China|Chisel|Chuck|Claim|Clarinet|Coleco|Collage|Columbus|Condensation|Condor|Contralto|Cotton|Cuba|Cumin|Cuvée|Córdoba|Daisy|Danube|Dark|Darts|Date|Denali|Deposition|Dexterous|Dice|Dimmer|Dominica|Dormant|Duck|Duckling|Duet|Durmstrang|Ecuador|English|Equinox|Euro|Evergreen|Exaltation|Eyelet|Ferrule|Filibustering|Filo|Finland|Fleet Street|Flock|Football|Fortnight|Gambia|Geologist|Gerrymander|Golden eagle|Goldfish|Golf|Gouache|Granite|Grater|Greyhound|Griswold|Grommet|Handball|Hans|Hasbro|Hindi|Homonym|Horton|Howl|Humerus|Hungary|Husk|Hygrometer|Hypotension|Ikebana|In-N-Out|Incus|Indian|Intel|Iraq|Iron|Iron Wall|Jackpot|Jamaica|John Glenn|Jolene|Jonathan|Kelvin|Krone|Krypton|Ladle|Landing|Latveria|Lead|Lebanon|Legato|Lentils|Leveret|Lien|Life|Lime|Line|Lion|Lobbying|Lobster|Lomé|London|Lungs|Lute|Lyon|MU-TH-UR|Macadamia|Maki|Mali|Mallet|Malleus|Malta|Manchester|Mandolin|Manet|Mark|Marseille|Matcha|Mattel|Membrane|Mince|Monaco|Monk's|Montenegro|Montreal|Moon|Moose|Mortar|Mr. Pipe|Muffler|Mustang|Nero|New Zealand|Niamey|Nice|Nickel|Niger|Nigeria|Nigiri|North Korea|Nosing|O positive|Oracle|Osaka|Otter|Outlet|Pages|Paprika|Paraná|Parsley|Paste|Peanut|Peas|Pequod|Percussion|Persia|Perth|Pesto|Phycology|Pied Piper|Pigeon|Pine nuts|Pinkie|Pita|Plateau|Plumb bob|Poke|Polka dot|Portugal|Premium|Promotion|Puff|Punt|Putty|Qatar|Quartz|Raccoon|Racket|Rafiki|Raisin|Raphael|Retina|Richter|Ricotta|Rider|Ringgit|Riverdale|Roblox|Romania|Rotini|Row, bike, run|Roy Lichtenstein|Ruby|Rutland|Rwanda|Saline|Salt|Samus|San Marino|Saul|Saxophone|Scar|Sega|Seitan|Seoul|Serif|Severn|Seville|Sill|Sleuth|Snickers|Sorry!|South Sudan|Spain|Spalding|Spanish|Spatula|Spiral|Springtime|Square|Staccato|Stanley|Staples|Star|Starter|Sternutation|Stile|Strait|String|Stringer|Swallow|Swim, bike, row|Swim, ski, run|Syrup|Taiwan|Tashkent|Tempeh|Terraria|Thalamus|The Doors|The Giver|The Max|The Met|The Odyssey|Thermometer|Titanium|Toledo|Tomato|Toronto|Tortilla|Toy Story 2|Train|Trombone|Tron|Troy|Uganda|Ukraine|Ulysses S. Grant|Umpire|Uranium|Uruguay|Usher|Vanilla|Velouté|Verdi|Vermont|Vitamin B12|Vodka|Voit|Wagner|Walnut|Walter|Wand|Wario|Water polo|Weasel|West Elm|Whisk|Wild|Yahoo|Yucca|Zamunda|artery|concave|contralto|convex|fission|fusion|meiosis|positron|proton|radius|sextet|ureter|À la carte`;
