
(function (root) {
  'use strict';

  const SHOW_SAVINGS = true;
  const FEES_EXCLUDE_VAT = true;
  const VAT = 0.2;
  const VILLAGE_DISCOUNT = 0;
  const feeYearOf = fee => fee == null ? null : Math.round(fee * (FEES_EXCLUDE_VAT ? 1 + VAT : 1) * (1 - VILLAGE_DISCOUNT));
  const ROOM_EXTRAS = ['A home office', 'A guest room for grandparents', 'Room for a nanny or au pair'];

  const OPTS = {
    children: ['None yet', '1', '2', '3', '4', '5 or more'],
    plan_kids: ['Yes, in the next few years', 'Maybe one day', 'Not sure yet', 'No, we\u2019re not planning to'],
    rooms: ['A home office', 'A guest room for grandparents', 'A playroom or snug', 'Room for a nanny or au pair', 'Nothing more'],
    ages: ['Under 4', '4 to 6', '7 to 10', '11 to 12', '13 to 15', '16 to 17', '18 or over'],
    school_now: ['Independent school', 'State school', 'A mix of both', 'Not at school yet', 'Taught at home'],
    school_planned: ['An independent school', 'A state school', 'A great education, private or state', 'Not sure yet'],
    live_as: ['Our main family home', 'A second home, for weekends and holidays', 'Not sure yet'],
    move_far: ['Up to an hour away', 'Up to two hours away', 'Anywhere in England', 'From abroad'],
    live_now: ['In a city', 'In a town or suburb', 'In a village or the country', 'Abroad'],
    estate_charge: ['Under £3,000', '£3,000 to £6,000', '£6,000 to £10,000', '£10,000 to £15,000', 'Over £15,000',
      'I wouldn\u2019t pay a yearly charge', 'Not sure yet'],
    loves: ['The playground', 'The lake', 'Climb, high ropes and zip wire', 'Mountain bike trails', 'Go swimming',
      'Play football or team sport', 'Build dens in the woods', 'Indoor sports', 'Padel, bowling and laser tag', 'Kids club and holiday clubs'],
    fees_now: ['None', 'Under £15,000', '£15,000 to £30,000', '£30,000 to £45,000', '£45,000 to £70,000', '£70,000 to £100,000', 'Over £100,000'],
    city_days: ['Every day', 'Two or three days a week', 'About once a week', 'A few times a month', 'Rarely, we work from home'],
    region: ['London', 'South East', 'Midlands', 'North West', 'Yorkshire and North East', 'South West', 'Wales, Scotland or Northern Ireland', 'Outside the UK'],
    budget: ['Under £500,000', '£500,000 to £700,000', '£700,000 to £900,000', '£900,000 to £1.2 million', '£1.2 million to £1.5 million', '£1.5 million to £2 million',
      '£2 million to £3 million', 'Over £3 million', 'Not sure yet'],
    own_home: ['Yes, with over £500,000 equity', 'Yes, with under £500,000', 'I rent', 'Something else', 'Prefer not to say'],
    priorities: ['Independent school', 'Nature and fresh air', 'Car-free streets', 'Time together', 'Friends and community',
      'Privacy and calm', 'Safety and security', 'Village traditions', 'The club, pool and spa', 'Lower energy bills'],
    childhood: ['More time together as a family', 'A great education, a walk away', 'Safe to roam free, with no cars', 'Friends next door',
      'Sport, clubs and adventure', 'Independence, plenty to do'],
    weekend_now: ['Driving between clubs and parties', 'Indoors, mostly on screens', 'Out in nature when we can', 'Seeing family',
      'Catching up on work or jobs at home', 'Busy in the city'],
    heard: ['Instagram', 'Facebook', 'Google', 'A friend or family', 'News or a magazine', 'Somewhere else'],
    kids_love: ['Football and team sport', 'Swimming and water', 'Bikes and cycling', 'Woods, den-building and forest school',
      'Climbing and adventure', 'Art, music and drama', 'Cooking and gardening', 'Making friends on the green'],
    adults_love: ['Friends and dinners out', 'Gym, padel or sport', 'Spa and a calm pool', 'A pub and a coffee with a view',
      'Working from home or the club', 'Quiet time', 'Run club or cycling', 'Clay shooting or a driving range', 'A night off cooking',
      'Friends round the corner', 'A real village community', 'Coffee with neighbours', 'Drinks at the pub'],
    worry: ['Feeling gated or cut off', 'Leaving friends and family', 'Schools and the move', 'The price and the charge',
      'Selling our home first', 'Resale value later', 'Holiday guests close by', 'Rules about how we live', 'The location',
      'The quality of the school', 'Few shops nearby', 'Hidden extra costs', 'Busy, crowded facilities', 'Nothing yet'],
    timing: ['Within a year', 'In 1 to 2 years', 'In 2 to 3 years', 'Just exploring for now']
  };

  const HOMES = [
    { key: 'cottage2', name: '2-bed cottage', beds: 2, sqm: 85, price: 522000, priceText: 'about £522,000', needBand: 1 },
    { key: 'lodge3', name: '3-bed woodland home', beds: 3, sqm: 115, price: 714000, priceText: 'about £714,000', needBand: 2 },
    { key: 'lodge4', name: '4-bed family home', beds: 4, sqm: 160, price: 995000, priceText: 'about £995,000', needBand: 3 },
    { key: 'lake5', name: '5-bed lakeside home', beds: 5, sqm: 190, price: 1472400, priceText: 'about £1.47 million', needBand: 4 }
  ];

  const STAGES = {
    'Under 4':    { stage: 'Pre-school', fee: null },
    '4 to 6':     { stage: 'Pre-prep (Reception to Year 2)', fee: 15000 },
    '7 to 10':    { stage: 'Prep (Years 3 to 6)', fee: 19500 },
    '11 to 12':   { stage: 'Senior (Years 7 to 8)', fee: 24000 },
    '13 to 15':   { stage: 'Senior (Years 9 to 11)', fee: 24000 },
    '16 to 17':   { stage: 'Sixth Form (Years 12 to 13)', fee: 24000 },
    '18 or over': { stage: 'Not at school', fee: null }
  };

  const HOME_LIST = [
    { key: 'cottage2', name: '2-bed cottage', price: 522000, sqft: 915, charge: 7450 },
    { key: 'lodge3', name: '3-bed home', price: 714000, sqft: 1238, charge: 10450 },
    { key: 'lodge4', name: '4-bed family home', price: 995000, sqft: 1722, charge: 13450 },
    { key: 'lake5', name: '5-bed lakeside home', price: 1472400, sqft: 2045, charge: 19450 }
  ];
  const HOME_PICKS = { '2-bed cottage': ['cottage2', '£500,000 to £700,000'], '3-bed home': ['lodge3', '£700,000 to £900,000'],
    '4-bed family home': ['lodge4', '£900,000 to £1.2 million'], '5-bed lakeside': ['lake5', '£1.2 million to £1.5 million'],
    'More than £1.5 million': ['lake5', '£1.5 million to £2 million'], 'Less than £522,000': ['cottage2', 'Under £500,000'] };
  const INCOME = { 'Under £75,000': [0, 75000], '£75,000 to £100,000': [75000, 100000], '£100,000 to £150,000': [100000, 150000],
    '£150,000 to £250,000': [150000, 250000], '£250,000 to £400,000': [250000, 400000], 'Over £400,000': [400000, Infinity] };
  const DEPOSIT = { 'Under £100,000': 0, '£100,000 to £250,000': 100000, '£250,000 to £500,000': 250000,
    '£500,000 to £1 million': 500000, 'Over £1 million': 1000000 };
  const CALC = { rate: 4.5, term: 30, mult: 4.5, tax: 42 };
  const STATE_NO = 'No, we\u2019d want a state school';
  const CHARGE_HIGH = 'More than we expected';
  function costOf(home, a) {
    a = a || {};
    const dep = DEPOSIT[a.deposit] == null ? home.price * 0.25 : Math.min(DEPOSIT[a.deposit], home.price);
    const loan = home.price - dep, r = CALC.rate / 1200, n = CALC.term * 12;
    const pay = loan <= 0 ? 0 : loan * r / (1 - Math.pow(1 + r, -n));
    const fees = a.consider_school === STATE_NO ? 0 : schoolRows(a).reduce((t, x) => t + (x.feeYear || 0), 0);
    return { home, pay, fees, charge: home.charge, month: pay + home.charge / 12 + fees / 12,
      income: loan / CALC.mult + (fees + home.charge) / (1 - CALC.tax / 100) };
  }
  function afford(a) {
    a = a || {};
    const pick = HOME_PICKS[a.home_pick], picked = pick ? HOME_LIST.find(h => h.key === pick[0]) : null;
    const band = INCOME[a.income];
    let t, home, msg = null;
    if (!band) { t = 'unk'; home = picked || HOME_LIST[0]; }
    else {
      let lo = -1, hi = -1;
      HOME_LIST.forEach((h, i) => { const x = costOf(h, a).income; if (x <= band[0]) lo = i; if (x <= band[1]) hi = i; });
      t = lo >= 0 ? 'yes' : hi >= 0 ? 'mid' : 'no';
      home = HOME_LIST[t === 'yes' ? lo : t === 'mid' ? hi : 0];
      const pi = picked ? HOME_LIST.indexOf(picked) : -1;
      if (pi >= 0 && pi <= lo) { home = picked; t = 'yes'; }
      else if (pi >= 0 && pi <= hi) { home = picked; t = 'mid'; }
      else if (pi > hi && hi > lo) { home = HOME_LIST[hi]; msg = 'mid'; t = 'mid'; }
    }
    const down = a.consider_school === STATE_NO;
    if (down && t === 'yes') t = 'mid'; else if (down && t === 'mid') t = 'no';
    const label = { yes: 'Can afford', mid: 'Stretch', no: 'Unlikely', unk: 'Not known' }[t];
    return Object.assign({ verdict: t, msg: msg && t !== 'no' ? msg : t, label, picked: picked ? picked.key : null }, costOf(home, a));
  }

  const ACTS = {
    green:         { title: 'Play on the green', text: 'Playgrounds and the village green, a toddle from the front door.' },
    forest_school: { title: 'Forest school', text: 'Den building, campfires and climbing trees.' },
    swim:          { title: 'Swimming lessons', text: 'From first widths to swimming club, a walk from home.' },
    cycle_school:  { title: 'Cycling to school', text: 'Cars stay at the edge, so children walk and cycle everywhere.' },
    team_sport:    { title: 'Team sport', text: 'Rugby, hockey, football and cricket, with coaching.' },
    holiday_clubs: { title: 'Holiday clubs', text: 'Art, clay and making things at the kids\' club.' },
    bikes:         { title: 'Bikes', text: 'Mountain bike trails through the woods.' },
    climbing:      { title: 'Climbing', text: 'A clip and climb hall, high ropes and a zip wire.' },
    padel:         { title: 'Padel and tennis', text: 'Glass padel courts indoors and tennis courts outside.' },
    bowling_laser: { title: 'Bowling and laser tag', text: 'Ten-pin bowling, laser tag and a games hall for rainy afternoons.' },
    run_club:      { title: 'Run club', text: 'Saturday run club round the lake.' },
    lake:          { title: 'On the lake', text: 'Kayaking and paddleboarding, and evenings by the water.' },
    quads:         { title: 'Quad bikes', text: 'Mini quads for younger riders and quad bikes for older ones.' },
    indoor:        { title: 'Indoor sports', text: 'Badminton, basketball, gymnastics, dance and martial arts, whatever the weather.' }
  };
  Object.keys(ACTS).forEach(k => { ACTS[k].key = k; ACTS[k].planned = false; });

  const BAND_ACTS = {
    little: ['green', 'forest_school'],
    school: ['swim', 'cycle_school', 'team_sport', 'holiday_clubs', 'lake', 'indoor'],
    teens:  ['bikes', 'climbing', 'padel', 'bowling_laser', 'run_club', 'lake', 'quads', 'indoor']
  };
  const KIDS_LOVE_ACTS = {
    'Football and team sport': ['team_sport'],
    'Swimming and water': ['swim'],
    'Bikes and cycling': ['cycle_school', 'bikes', 'quads'],
    'The lake': ['lake'],
    'Indoor sports': ['indoor'],
    'Kids club and holiday clubs': ['holiday_clubs'],
    'Woods, den-building and forest school': ['forest_school'],
    'Climbing and adventure': ['climbing'],
    'Art, music and drama': ['holiday_clubs'],
    'Cooking and gardening': [],
    'Making friends on the green': ['green'],
    'The playground': ['green'],
    'Padel, bowling and laser tag': ['bowling_laser', 'padel']
  };
  const MAX_KID_CARDS = 3;
  const LOVES = {
    'The playground': { kids: 'The playground', adults: null },
    'The lake': { kids: 'The lake', adults: null },
    'Indoor sports': { kids: 'Indoor sports', adults: null },
    'Kids club and holiday clubs': { kids: 'Kids club and holiday clubs', adults: null },
    'Build dens in the woods': { kids: 'Woods, den-building and forest school', adults: null },
    'Go swimming': { kids: 'Swimming and water', adults: null },
    'Play football or team sport': { kids: 'Football and team sport', adults: null },
    'Art, music or drama': { kids: 'Art, music and drama', adults: null },
    'Climb, high ropes and zip wire': { kids: 'Climbing and adventure', adults: null },
    'Mountain bike trails': { kids: 'Bikes and cycling', adults: null },
    'Padel, bowling and laser tag': { kids: 'Padel, bowling and laser tag', adults: 'Gym, padel or sport' },
    'Forest school and dens': { kids: 'Woods, den-building and forest school', adults: 'Quiet time' },
    'Swimming, lake and spa': { kids: 'Swimming and water', adults: 'Spa and a calm pool' },
    'Bikes and trails': { kids: 'Bikes and cycling', adults: 'Run club or cycling' },
    'Team sport': { kids: 'Football and team sport', adults: 'Gym, padel or sport' },
    'Padel, tennis and gym': { kids: null, adults: 'Gym, padel or sport' },
    'Art, music and making': { kids: 'Art, music and drama', adults: null },
    'The pub and dining': { kids: null, adults: 'Friends and dinners out' },
    'Clay and driving range': { kids: null, adults: 'Clay shooting or a driving range' },
    'Somewhere calm to work': { kids: null, adults: 'Working from home or the club' },
    'Woods, dens and forest school': { kids: 'Woods, den-building and forest school', adults: 'Quiet time' },
    'Swimming, the lake and the spa': { kids: 'Swimming and water', adults: 'Spa and a calm pool' },
    'Bikes and woodland trails': { kids: 'Bikes and cycling', adults: 'Run club or cycling' },
    'Team sport and coaching': { kids: 'Football and team sport', adults: 'Gym, padel or sport' },
    'Padel, tennis and the gym': { kids: null, adults: 'Gym, padel or sport' },
    'Climbing and adventure': { kids: 'Climbing and adventure', adults: null },
    'Art, music and making things': { kids: 'Art, music and drama', adults: null },
    'The pub, dining and friends round': { kids: null, adults: 'Friends and dinners out' },
    'Clay shooting and the driving range': { kids: null, adults: 'Clay shooting or a driving range' },
    'A calm place to work from': { kids: null, adults: 'Working from home or the club' }
  };
  function fromLoves(a) {
    if (!a.loves) return a;
    const pick = k => [...new Set(a.loves.map(l => (LOVES[l] || {})[k]).filter(Boolean))];
    return Object.assign({}, a, { kids_love: a.kids_love || pick('kids'), adults_love: a.adults_love || pick('adults') });
  }

  const ADULT_CARDS = {
    dining:     { title: 'Dining', text: 'An English pub and restaurants, all a walk from home.' },
    gym_padel:  { title: 'Gym and padel', text: 'A gym looking onto the woods, and padel doubles with the neighbours.' },
    spa_pool:   { title: 'Spa and pool', text: 'A hot pool, the sauna and the lake at dusk.' },
    work:       { title: 'Work from home or the club', text: 'Fast wifi, a flat white and a booth for calls, a walk from home.' },
    run_club:   { title: 'Run club', text: 'Saturday run club round the lake, then coffee at the club.' },
    clay_range: { title: 'Clay and the driving range', text: 'Coached clay shooting on the estate, and covered bays at golden hour.' },
    quiet:      { title: 'Quiet time', text: 'Woods, meadows and a lake to walk, with nowhere you need to be.' }
  };
  Object.keys(ADULT_CARDS).forEach(k => { ADULT_CARDS[k].key = k; ADULT_CARDS[k].planned = false; });
  const ADULTS_LOVE_CARD = {
    'Friends and dinners out': 'dining', 'A night off cooking': 'dining', 'Gym, padel or sport': 'gym_padel', 'Spa and a calm pool': 'spa_pool',
    'A pub and a coffee with a view': 'dining', 'Working from home or the club': 'work', 'Quiet time': 'quiet',
    'Run club or cycling': 'run_club', 'Clay shooting or a driving range': 'clay_range',
    'Friends round the corner': 'dining', 'A real village community': 'dining', 'Coffee with neighbours': 'dining', 'Drinks at the pub': 'dining'
  };

  const LEADS = {
    'Independent school': { key: 'school', first: 'school', line: 'The private school sits at the heart of the village, a short walk from every home.' },
    'Nature and fresh air': { key: 'nature', first: 'woods', line: 'Every home opens onto woods, meadows and a lake.' },
    'Car-free streets': { key: 'car_free', first: 'streets', line: 'Cars stay at the edge, so children can walk and cycle everywhere.' },
    'Time together': { key: 'time_together', first: 'family_day', line: 'Days here are built around the outdoors and each other.' },
    'Friends and community': { key: 'friends', first: 'green', line: 'Your neighbours will be families who chose the same life.' },
    'Privacy and calm': { key: 'privacy', first: 'home', line: 'A private village, with a residents\u2019 entrance and cars kept at the edge.' },
    'Safety and security': { key: 'staff_security', first: 'estate', line: 'Staff and security are planned on site, so children can roam among people they know.' },
    'Village traditions': { key: 'tradition', first: 'green', line: 'A village green, a pub by the lake, and carols at the chapel at Christmas.' },
    'The club, pool and spa': { key: 'club', first: 'club', line: 'A residents\' club, pool and spa, a short walk from home.' },
    'Lower energy bills': { key: 'warm_home', first: 'home', line: 'Homes are planned with solar and ground source heat, for lower bills.' },
    'An excellent independent school on the doorstep': { key: 'school', first: 'school', line: 'The private school sits at the heart of the village, a short walk from every home.' },
    'An excellent private school on the doorstep': { key: 'school', first: 'school', line: 'The private school sits at the heart of the village, a short walk from every home.' },
    'Lower energy bills: a warm, low-energy home': { key: 'warm_home', first: 'home', line: 'Homes are planned with solar and ground source heat, for lower bills.' },
    'Space, nature and fresh air': { key: 'nature', first: 'woods', line: 'Every home opens onto woods, meadows and a lake.' },
    'Car-free streets for children to roam': { key: 'car_free', first: 'streets', line: 'Cars stay at the edge, so children can walk and cycle everywhere.' },
    'More time together, fewer screens': { key: 'time_together', first: 'family_day', line: 'Days here are built around the outdoors and each other.' },
    'Community: friends and neighbours for life': { key: 'friends', first: 'green', line: 'Your neighbours will be families who chose the same life.' },
    'Privacy and a calm life': { key: 'privacy', first: 'home', line: 'A private village, with a residents\u2019 entrance and cars kept at the edge.' },
    'Safety: staff and security on site': { key: 'staff_security', first: 'estate', line: 'Staff and security are planned on site, so children can roam among people they know.' },
    'Tradition: village life, the green, carols at Christmas': { key: 'tradition', first: 'green', line: 'A village green, a pub by the lake, and carols at the chapel at Christmas.' },
    'Things to do every day: the club, pool and spa': { key: 'club', first: 'club', line: 'A residents\' club, pool and spa, a short walk from home.' },
    'Friends and neighbours for life': { key: 'friends', first: 'green', line: 'Your neighbours will be families who chose the same life.' },
    'A residents\' club with pool and spa': { key: 'club', first: 'club', line: 'A residents\' club, pool and spa, a short walk from home.' },
    'Staff and security on site': { key: 'staff_security', first: 'estate', line: 'Staff and security are planned on site, so children can roam among people they know.' },
    'A warm, low-energy home': { key: 'warm_home', first: 'home', line: 'Homes are planned with solar and ground source heat.' }
  };

  const CHILDHOOD = {
    'Freedom to roam outdoors': 'A childhood outdoors and free to roam, with woods, meadows and a lake on the doorstep and no cars on the lanes.',
    'Sport, clubs and adventure': 'A childhood busy with sport, clubs and adventure, for every age and a walk from home.',
    'A great education, a walk away': 'A great education at the end of the lane, a walk from every home.',
    'Safe to roam free, with no cars': 'Safe to roam: no cars on the lanes, so children walk and bike everywhere, with vetted staff and round-the-clock security planned.',
    'Safe to roam, with no cars': 'Safe to roam: no cars on the lanes, so children walk and bike everywhere, with vetted staff and round-the-clock security planned.',
    'Outdoors and free to roam': 'A childhood outdoors and free to roam, with woods, meadows and a lake on the doorstep and no cars on the lanes.',
    'Friends next door': 'A childhood with friends next door, and a village green to meet on.',
    'Busy with sport, clubs and adventure': 'A childhood busy with sport, clubs and adventure, for every age and a walk from home.',
    'Outdoors and free': 'A childhood outdoors and free, with woods, meadows and a lake on the doorstep.',
    'Friends just next door': 'A childhood with friends just next door, and a village green to meet on.',
    'Less screen time, more doing': 'Less screen time, more doing: clubs, sport and adventure for every age.',
    'A great school a walk away': 'A great school at the end of the lane, a walk from every home.',
    'More time together as a family': 'More time together: no school run, no club taxi, and your evenings back.'
  };
  const WEEKEND = {
    'Driving between clubs and parties': 'Today, weekends in the car. Here, every club is a walk or a bike ride away.',
    'Indoors, mostly on screens': 'Today, weekends indoors. Here, the woods, the lake and their friends are outside the door.',
    'Out in nature when we can': 'Today, nature when you can get to it. Here, it starts at your garden gate.',
    'Seeing family': 'When family comes to stay, there will be a lodge in the woods for them, a short walk away.',
    'Catching up on work or jobs at home': 'Here, one estate team looks after the grounds, so weekends are yours again.',
    'Busy in the city': 'The city when you want it: a shuttle to the station, and direct trains to London and Manchester.'
  };

  const WORRIES = {
    'Leaving friends and family': { key: 'family', title: 'Room for family and friends', text: 'When family and friends come to stay, there will be a lodge for them, a short walk away.' },
    'Schools and the move': { key: 'schools_move', title: 'School, sorted', text: 'Hearthwood School is for resident families only, a walk from home.' },
    'The price and the charge': { key: 'money', title: 'Every number, on one page', text: 'Your home, school fees and estate charge are all priced above. School fees and the estate charge go on one monthly account.' },
    'Resale value later': { key: 'resale', title: 'A home that holds its value', text: 'Homes sit in a finished village with a school, a club and parkland. Resale terms will be shaped with founding families as plans develop.' },
    'Holiday guests close by': { key: 'lodges', title: 'Lodges in their own woods', text: 'Holiday lodges are planned in their own woodland, apart from the homes, with a residents\u2019 entrance of your own.' },
    'Few shops nearby': { key: 'shops', title: 'Everyday shopping', text: 'Shops, a bakery, a farm shop and a pub by the lake are planned in the village, with a shuttle to the station for everything else.' },
    'Feeling gated or cut off': { key: 'gated', title: 'Open, not shut in', text: 'Open woods and car-free streets, with gates only at the edge.' },
    'Losing our city friends': { key: 'city_friends', title: 'The city when you want it', text: 'Cycle routes out of the village, and a shuttle to the station when you need the city.' },
    'Schools and the move itself': { key: 'schools_move', title: 'School, sorted', text: 'Hearthwood School is for resident families only, a walk from home.' },
    'Money: the price and the estate charge': { key: 'money', title: 'Every number, on one page', text: 'Your home, school fees and estate charge are all priced above. School fees and the estate charge go on one monthly account.' },
    'Being far from family': { key: 'family', title: 'Room for family', text: 'When your family comes to visit, there will be a lodge for them too.' },
    'Being far from family and friends': { key: 'family', title: 'Room for family and friends', text: 'When family and friends come to stay, there will be a lodge for them, a short walk away.' },
    'Selling our home first': { key: 'selling', title: 'Time to sell', text: 'Founding families hear first, long before any homes are released.' },
    'Resale value later on': { key: 'resale', title: 'A home that holds its value', text: 'Homes sit in a finished village with a school, a club and parkland. Resale terms will be shaped with founding families as plans develop.' },
    'Parking at the edge of the village': { key: 'cars', title: 'Cars close, streets clear', text: 'Your car is parked a short walk from home, with buggies and carts for the shopping.' },
    'Holiday guests close to home': { key: 'lodges', title: 'Lodges in their own woods', text: 'Holiday lodges are planned in their own woodland, apart from the homes, with a residents\u2019 entrance of your own.' },
    'The location': { key: 'location', title: 'Where it will be', text: 'The location is still under consideration. Founding families hear first when it is confirmed, with real journey times.' },
    'The quality of the school': { key: 'school_quality', title: 'The school', text: 'Founding families will hear the school\u2019s plans first and can meet its leaders before it opens.' },
    'Not many shops nearby': { key: 'shops', title: 'Everyday shopping', text: 'Shops, a bakery, a farm shop and a pub by the lake are planned in the village, with a shuttle to the station for everything else.' },
    'Rules about how we live': { key: 'rules', title: 'Simple, shared rules', text: 'The village rules will be short, and shaped with founding families so they suit the people who live here.' },
    'Hidden extra costs': { key: 'extras', title: 'One charge, no surprises', text: 'The yearly estate charge covers security, the grounds and play areas, the main pool and activities, the residents\u2019 club and the shared heating, at the same price all year. The energy you use, council tax and school fees are separate. Restaurants, the bar and other activities are pay as you go, with 10% off for residents all year round.' },
    'Busy, crowded facilities': { key: 'crowds', title: 'Room to breathe', text: 'The club, pool and lake are for residents, in a village of 385 homes, so they stay calm even in the school holidays.' },
    'Nothing yet': { key: 'none', title: null, text: null }
  };

  const money = n => '£' + Math.round(n).toLocaleString('en-GB');

  function bandOf(child) {
    if (child === 'Under 4') return 'little';
    if (child === '4 to 6' || child === '7 to 10') return 'school';
    if (child === '11 to 12' || child === '13 to 15' || child === '16 to 17') return 'teens';
    return 'adult';
  }

  function childCount(children) {
    if (children === '4 or more') return 4;
    if (children === '5 or more') return 5;
    const n = parseInt(children, 10);
    return isNaN(n) ? 0 : n;
  }

  function bedsWanted(a) {
    const n = childCount(a.children);
    const rule = n >= 3 ? 5 : n === 2 ? 4 : 3;
    const extras = (a.rooms || []).filter(r => ROOM_EXTRAS.includes(r)).length;
    return { beds: Math.min(5, Math.max(rule, 1 + n + extras)), asked: 1 + n + extras };
  }

  function homeFor(a) {
    const w = bedsWanted(a).beds;
    return HOMES.find(h => h.beds >= w) || HOMES[HOMES.length - 1];
  }

  function roomPlan(a, home) {
    const n = childCount(a.children);
    const plan = ['Your bedroom'];
    for (let i = 1; i <= n && plan.length < home.beds; i++) plan.push(n === 1 ? 'A bedroom for your child' : `A bedroom for child ${i}`);
    (a.rooms || []).filter(r => ROOM_EXTRAS.includes(r)).forEach(r => {
      if (plan.length < home.beds) plan.push(r.replace(/^A /, 'A ').replace('Room for a', 'A room for a'));
    });
    while (plan.length < home.beds) plan.push('A spare room');
    const extra = (a.rooms || []).includes('A playroom or snug') ? 'Plus a playroom or snug in the open-plan living space.' : '';
    return { rooms: plan, note: extra, overflow: bedsWanted(a).asked > home.beds };
  }

  function homeMatch(a) {
    const pk = a.home_pick && HOME_PICKS[a.home_pick];
    const want = (pk && HOMES.find(h => h.key === pk[0])) || homeFor(a);
    const b = OPTS.budget.indexOf(({ 'Under £700,000': '£500,000 to £700,000' })[a.budget] || a.budget);
    const base = h => ({ key: h.key, name: h.name, beds: h.beds, sqm: h.sqm, price: h.price, priceText: h.priceText });
    if (pk && INCOME[a.income]) {
      const af = afford(a), fit = af && af.home && HOMES.find(h => h.key === af.home.key);
      if (fit && fit.key !== want.key) {
        return Object.assign(base(fit), { verdict: 'fit', fit: af.verdict === 'no' ? 'smallest' : 'best', wanted: want.key, nextBand: null,
          line: `Your home: a ${fit.name} of ${fit.sqm} sqm, planned at ${fit.priceText}.` });
      }
    }
    if (b === -1 || a.budget === 'Not sure yet') {
      return Object.assign(base(want), { verdict: 'unsure', wanted: want.key, nextBand: null,
        line: `A ${want.name} of ${want.sqm} sqm, planned at ${want.priceText}.` });
    }
    const short = want.needBand - b;
    if (short <= 0) {
      return Object.assign(base(want), { verdict: 'covers', wanted: want.key, nextBand: null,
        line: `Your home: a ${want.name} of ${want.sqm} sqm, planned at ${want.priceText}.` });
    }
    const nextBand = OPTS.budget[want.needBand];
    if (short === 1) {
      return Object.assign(base(want), { verdict: 'stretch', wanted: want.key, nextBand,
        line: `Your home: a ${want.name} of ${want.sqm} sqm, planned at ${want.priceText}. It sits in the ${nextBand} band.` });
    }
    const fits = HOMES.filter(h => h.needBand <= b);
    const near = fits.length ? fits[fits.length - 1] : HOMES[0];
    return Object.assign(base(near), { verdict: 'further', wanted: want.key, nextBand,
      line: `The nearest home to your budget: a ${near.name} of ${near.sqm} sqm, planned at ${near.priceText}. A ${want.name} would take a budget of ${nextBand}.` });
  }

  function schoolRows(a) {
    return (a.ages || []).map((age, i) => {
      const s = STAGES[age] || { stage: 'Unknown', fee: null };
      const year = feeYearOf(s.fee);
      return { child: i + 1, age, stage: s.stage, feeYear: year, feeTerm: year == null ? null : Math.round(year / 3),
        feeBeforeVat: s.fee };
    });
  }

  function kidsCards(a) {
    const loves = a.kids_love || [];
    return (a.ages || []).map((age, i) => {
      const band = bandOf(age);
      if (band === 'adult') return { child: i + 1, age, band, cards: [] };
      const def = BAND_ACTS[band];
      const lead = [];
      loves.forEach(l => (KIDS_LOVE_ACTS[l] || []).forEach(k => { if (def.includes(k) && !lead.includes(k)) lead.push(k); }));
      const order = lead.concat(def.filter(k => !lead.includes(k))).slice(0, MAX_KID_CARDS);
      return { child: i + 1, age, band, cards: order.map(k => Object.assign({}, ACTS[k])) };
    });
  }

  function adultCards(a) {
    const keys = [];
    (a.adults_love || []).forEach(l => { const k = ADULTS_LOVE_CARD[l]; if (k && !keys.includes(k)) keys.push(k); });
    let out = keys.slice(0, 3);
    const needWork = a.city_days === 'Every day' || a.city_days === 'Two or three days a week';
    if (needWork && !out.includes('work')) out = out.slice(0, 2).concat('work');
    if (!out.length) out = ['dining', 'spa_pool', 'quiet'];
    return out.map(k => Object.assign({}, ADULT_CARDS[k]));
  }

  const FEE_BANDS = { 'None': [0, 0], 'Under £15,000': [0, 15000], '£15,000 to £30,000': [15000, 30000],
    '£30,000 to £45,000': [30000, 45000], 'Over £45,000': [45000, Infinity], '£45,000 to £70,000': [45000, 70000],
    '£70,000 to £100,000': [70000, 100000], 'Over £100,000': [100000, Infinity],
    'Over £30,000': [30000, Infinity], 'Over £70,000': [70000, Infinity] };
  function feeCompare(a, year) {
    const band = FEE_BANDS[a.fees_now];
    if (!SHOW_SAVINGS || !band || a.fees_now === 'None' || year === 0) return null;
    const [lo, hi] = band;
    if (year < lo) return { kind: 'save', amount: lo - year, line: `At least ${money(lo - year)} a year less than you pay today.` };
    if (hi === Infinity) return null;
    if (year > hi) return { kind: 'more', amount: year - hi, line: `About ${money(year - hi)} a year more than you pay today, for a school at the end of the lane.` };
    return { kind: 'same', amount: 0, line: 'About what you pay in school fees today, with no school run.' };
  }

  function leadScore(a, home) {
    const checks = {
      budget: home.verdict === 'covers' || home.verdict === 'stretch',
      city: a.city_days === 'Rarely or never' || a.city_days === 'Rarely, we work from home' || a.city_days === 'A few times a month'
    };
    const n = Object.values(checks).filter(Boolean).length;
    return { score: n >= 2 ? 'hot' : n >= 1 ? 'warm' : 'cold', points: n, checks };
  }

  function compute(a) {
    a = a || {};
    a = fromLoves(a);
    const home = homeMatch(a);
    const rows = schoolRows(a);
    const year = rows.reduce((t, r) => t + (r.feeYear || 0), 0);
    const month = Math.round(year / 12);
    const term = Math.round(year / 3);
    const compare = feeCompare(a, year);
    const lead = LEADS[(a.priorities || [])[0]] || null;
    const worry = WORRIES[Array.isArray(a.worry) ? a.worry[0] : a.worry] || null;
    const ls = leadScore(a, home);
    const schoolLine = year > 0
      ? `Private school fees for your children: about ${money(year)} a year including VAT. Pay termly (${money(term)}), monthly (${money(month)}) or yearly.`
      : childCount(a.children) === 0 ? '' : 'No private school fees to show yet. Fees start from Reception.';
    return {
      screenedOut: false,
      showSavings: SHOW_SAVINGS,
      homeMatch: home,
      schoolRows: rows,
      feeTotalYear: year,
      feeTotalMonth: month,
      feeTotalTerm: term,
      feesIncludeVat: FEES_EXCLUDE_VAT,
      feeCompare: compare,
      roomPlan: roomPlan(a, home),
      bedsWanted: bedsWanted(a).beds,
      feesNowBand: a.fees_now || null,
      kidsCards: kidsCards(a),
      adultCards: adultCards(a),
      lead: lead ? { key: lead.key, first: lead.first, line: lead.line } : null,
      worryKey: worry ? worry.key : null,
      worryCard: worry && worry.text ? { title: worry.title, text: worry.text } : null,
      leadScore: ls.score,
      leadChecks: ls.checks,
      childhoodLine: CHILDHOOD[Array.isArray(a.childhood) ? a.childhood[0] : a.childhood] || null,
      weekendLine: WEEKEND[(a.weekend_now || [])[0]] || null,
      lines: { home: home.line, school: schoolLine, cover: lead ? lead.line : '' }
    };
  }


  const NAME_MSG = { empty: 'Please add your first name.', letters: 'Letters only, please.', short: 'Use at least 2 letters.', offensive: 'Pick a different name.', real: 'Please add your real first name.', long: 'That\u2019s a bit long. Your first name is enough.' };
  const N_STRONG = ['fuck', 'fck', 'fcuk', 'cunt', 'nigger', 'nigga', 'niggah', 'faggot', 'fagot', 'retard', 'tranny', 'wank', 'twat', 'bitch', 'slut', 'whore',
    'pussy', 'penis', 'vagina', 'clit', 'dildo', 'blowjob', 'handjob', 'rimjob', 'cumshot', 'jizz', 'orgasm', 'masturbat', 'pornhub', 'pornstar', 'xvideo',
    'paedo', 'pedo', 'pedophil', 'incest', 'bestial', 'hitler', 'bollock', 'motherf', 'skank', 'shithead', 'dickhead', 'cocksuck', 'asshole', 'arsehole',
    'bellend', 'nutsack', 'ballsack', 'scrotum', 'testicle', 'erection', 'buttplug', 'gangbang', 'threesome', 'deepthroat', 'fellatio', 'cunnilingus', 'spunk', 'wetback',
    'raghead', 'towelhead', 'sandnig', 'beaner', 'gollywog', 'golliwog'];
  const N_WHOLE = ['shit', 'shite', 'crap', 'piss', 'arse', 'ass', 'damn', 'bugger', 'bastard', 'dick', 'cock', 'prick', 'tit', 'tits', 'titty', 'boob', 'boobs', 'sex', 'sexy',
    'anal', 'anus', 'cum', 'semen', 'sperm', 'poo', 'poop', 'turd', 'tosser', 'knob', 'nob', 'minge', 'porn', 'porno', 'horny', 'rape', 'rapist', 'nonce', 'slag',
    'hoe', 'thot', 'homo', 'fag', 'dyke', 'spic', 'spick', 'chink', 'kike', 'gook', 'wog', 'coon', 'paki', 'nazi', 'kkk', 'xxx', 'boner', 'butt', 'bum',
    'balls', 'nuts', 'shag', 'bonk', 'nude', 'nudes', 'naked', 'stripper', 'hooker', 'pimp', 'cuck', 'incel', 'simp', 'loser', 'idiot', 'moron', 'dumbass', 'jackass',
    'wtf', 'stfu', 'gtfo', 'fuk', 'fuc', 'kunt', 'milf', 'milfs'];
  const N_ALLOW = new Set(['scunthorpe', 'penistone', 'clitheroe', 'niger', 'nigeria', 'twatt', 'wankel', 'pedoe', 'pedone', 'pedota', 'pedotti']);
  const N_FAKE = new Set(['test', 'tester', 'testing', 'name', 'firstname', 'first', 'asdf', 'asd', 'qwerty', 'abc', 'abcd', 'xyz', 'none', 'nope', 'na', 'anon',
    'anonymous', 'nobody', 'noname', 'user', 'blah', 'hello', 'hi', 'hey', 'me', 'mr', 'mrs', 'ms', 'miss', 'dr', 'sir', 'madam', 'unknown', 'fake', 'someone']);
  const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '!': 'i', '|': 'l', '+': 't', '€': 'e', '£': 'l' };
  const ACC = { 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'đ': 'd', 'ł': 'l', 'þ': 'th', 'ı': 'i' };
  const stripMarks = t => { let n = t; try { n = t.normalize('NFD'); } catch (e) {} return n.replace(/[̀-ͯ]/g, '').replace(/[ßæœøđłþı]/g, c => ACC[c]); };
  const nNorm = (t, oneAs) => stripMarks(t.toLowerCase()).replace(/[0-9@$!|+€£]/g, c => (c === '1' || c === '|' ? oneAs : LEET[c] || c));
  const loose = w => w.split('').map(c => c + '+').join('');
  const STRONG_RE = N_STRONG.map(w => new RegExp(loose(w)));
  const WHOLE_RE = N_WHOLE.map(w => new RegExp('^' + loose(w) + 's*$'));
  function isOffensive(raw) {
    for (const oneAs of ['i', 'l']) {
      const words = nNorm(raw, oneAs).split(/[^a-z]+/).filter(Boolean);
      for (const w of new Set([...words, words.join('')])) {
        if (!N_ALLOW.has(w) && STRONG_RE.some(r => r.test(w))) return true;
        if (WHOLE_RE.some(r => r.test(w))) return true;
      }
    }
    return false;
  }
  const tidyName = raw => String(raw || '').trim().replace(/\.+$/, '').trim().replace(/\s+/g, ' ').replace(/(^|[\s\-'’‐])(\p{Ll})/gu, (_, p, c) => p + c.toUpperCase());
  const SHAPE = /^[\p{L}\p{M}]+(?:(?:[ \-'’‐]| ?[&+] ?)[\p{L}\p{M}]+)*$/u;   // 26 Nov: couples can write "Sarah & Tom"
  
  function checkName(raw) {
    const name = tidyName(raw);
    const fail = problem => ({ ok: false, problem, message: NAME_MSG[problem] });
    if (!name) return fail('empty');
    if (isOffensive(name)) return fail('offensive');
    if (!SHAPE.test(name)) return name.length <= 1 && SHAPE.test(name || 'x') ? fail('short') : fail('letters');
    if ((name.match(/\p{L}/gu) || []).length < 2 || [...name].length < 2) return fail('short');
    if ([...name].length > 40) return fail('long');
    const flat = stripMarks(name.toLowerCase()).replace(/[^a-z]/g, '');
    if (/^(.)\1+$/.test(flat) || N_FAKE.has(flat)
      || !name.split(/[ \-'’‐]/).some(part => [...part].length >= 2)) return fail('real');
    return { ok: true, name };
  }
  // 26 Nov: family names in any alphabet, with - ' & / and initials like "St. John"; the message says what is wrong
  const FAM_SHAPE = /^[\p{L}\p{M}]+(?:(?:[ \-'’‐\/]| ?[&+] ?|\. ?)[\p{L}\p{M}]+)*$/u;
  function checkFamily(raw) {
    const v = tidyName(raw);
    if (!v) return { ok: false, message: 'Please add your family name.' };
    if (!FAM_SHAPE.test(v)) return { ok: false, message: 'Letters only, please. Hyphens, apostrophes and & are fine.' };
    if ((v.match(/\p{L}/gu) || []).length < 2) return { ok: false, message: 'Use at least 2 letters.' };
    if ([...v].length > 60) return { ok: false, message: 'That\u2019s a bit long. Your family name is enough.' };
    if (isOffensive(v)) return { ok: false, message: 'Pick a different name.' };
    return { ok: true, name: v };
  }


  const EMAIL_OK = /^[a-z0-9][^@\s]*@[^@\s]+\.[^@\s]{2,}$/i;
  const EMAIL_FIX = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com',
    'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmil.com': 'gmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmial.com': 'hotmail.com',
    'hotmal.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotnail.com': 'hotmail.com', 'hotmail.co.uj': 'hotmail.co.uk', 'yahooo.com': 'yahoo.com', 'yaho.com': 'yahoo.com',
    'yahoo.con': 'yahoo.com', 'yahoo.co.uj': 'yahoo.co.uk', 'outloo.com': 'outlook.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'icoud.com': 'icloud.com',
    'iclod.com': 'icloud.com', 'icloud.co': 'icloud.com', 'icloud.con': 'icloud.com', 'live.con': 'live.com', 'btinternet.co': 'btinternet.com', 'btinternt.com': 'btinternet.com' };
  const EMAIL_FAKE = new Set(['example.com', 'example.org', 'example.co.uk', 'test.com', 'test.co.uk', 'mailinator.com', 'yopmail.com', 'guerrillamail.com',
    'sharklasers.com', '10minutemail.com', 'tempmail.com', 'temp-mail.org', 'trashmail.com', 'getnada.com', 'dispostable.com', 'fakeinbox.com', 'maildrop.cc']);
  
  function checkEmail(raw) {
    const v = String(raw || '').trim();
    if (!v) return { ok: false, message: 'Please add your email.' };
    if (!v.includes('@')) return { ok: false, message: 'That email is missing the @.' };
    if (/^[^a-z0-9]/i.test(v)) return { ok: false, message: 'An email starts with a letter or number. Check the bit before the @.' };
    if (!EMAIL_OK.test(v)) return { ok: false, message: 'That email is missing something. Check the bit after the @.' };
    const [user, dom] = [v.slice(0, v.lastIndexOf('@')), v.slice(v.lastIndexOf('@') + 1).toLowerCase()];
    if (EMAIL_FAKE.has(dom)) return { ok: false, message: 'Please use an email you check. Your brochure goes there.' };
    if (EMAIL_FIX[dom]) return { ok: false, message: 'Did you mean ' + user + '@' + EMAIL_FIX[dom] + '?', suggest: user + '@' + EMAIL_FIX[dom] };
    return { ok: true, email: v.toLowerCase() };
  }

  const api = { SHOW_SAVINGS, FEES_EXCLUDE_VAT, VAT, VILLAGE_DISCOUNT, feeYearOf, HOME_LIST, HOME_PICKS, INCOME, DEPOSIT, costOf, afford, ROOM_EXTRAS, FEE_BANDS, feeCompare, bedsWanted, roomPlan, OPTS, HOMES, STAGES, ACTS, ADULT_CARDS, LEADS, WORRIES, CHILDHOOD, WEEKEND,
    LOVES, fromLoves, checkName, checkFamily, checkEmail, tidyName, NAME_MSG, childCount, homeMatch, schoolRows, kidsCards, adultCards, leadScore, compute, money };
  root.HW_RULES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
