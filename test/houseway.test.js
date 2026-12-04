const houseway = typeof require === 'function' ? require('../houseway') : globalThis.Houseway;
const deck = houseway.newDeck();

function hand(ids) {
  return ids.map(id => {
    const card = deck.find(c => c.id === id);
    if (!card) throw new Error(`Unknown card: ${id}`);
    return card;
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function checkLow(cards, split, ids) {
  const actual = split.map(i => cards[i].id).sort().join(',');
  assert(actual === ids.slice().sort().join(','), `Expected low ${ids}, got ${actual}`);
}

{
  const cards = hand(['JK', '14C', '13C', '13H', '12C', '11C', '11D']);
  const result = houseway.solve(cards);
  assert(result.category === 'Three Pair', result.category);
  for (const split of result.splits) {
    checkLow(cards, split, ['JK', '14C']);
    assert(houseway.name5(houseway.eval5(houseway.describeSplit(cards, split).high)) === 'Two Pair, Kings and Jacks', 'Expected Kings and Jacks high');
    assert(houseway.jokerRole(cards, split) === 'Joker = Ace (it is in the low hand)', 'Joker must play as an Ace');
  }
  assert(result.jokerNote === 'Joker plays as an Ace.', result.jokerNote);
}

{
  const cards = hand(['12C', '7C', '10C', 'JK', '4C', '12H', '10H']);
  const result = houseway.solve(cards);
  assert(result.category === 'Straight/Flush with Two Pair', result.category);
  for (const split of result.splits) {
    checkLow(cards, split, ['10C', '10H']);
    const high = houseway.describeSplit(cards, split).high;
    assert(houseway.name5(houseway.eval5(high)) === 'Pair of Queens', 'Joker must not make three Queens');
    assert(houseway.jokerRole(cards, split) === 'Joker = Ace', 'Joker must play as an Ace');
  }
  assert(result.jokerNote === 'Joker plays as an Ace.', result.jokerNote);
}

{
  const cards = hand(['14C', '14H', '10C', '10H', '7C', '4C', 'JK']);
  const result = houseway.solve(cards);
  assert(result.category === 'Straight/Flush with Full House', result.category);
  for (const split of result.splits) {
    checkLow(cards, split, ['10C', '10H']);
    assert(houseway.jokerRole(cards, split) === 'Joker = Ace', 'Joker must make three Aces');
    assert(houseway.name5(houseway.eval5(houseway.describeSplit(cards, split).high)) === 'Three of a Kind, Aces', 'Expected three Aces');
  }
  assert(result.jokerNote === 'Joker plays as an Ace.', result.jokerNote);
}

{
  const cards = hand(['12C', '7C', '10C', 'JK', '4C', '12H', '9D']);
  const result = houseway.solve(cards);
  const split = result.splits[0];
  assert(houseway.jokerRole(cards, split) === 'Joker = any ♣ (completes the flush)', 'Joker should complete the flush');
  assert(result.jokerNote === 'Joker completes a straight/flush/straight flush.', result.jokerNote);
}

{
  const cards = hand(['2C', '3D', '4H', '5S', 'JK', '13H', '12D']);
  const result = houseway.solve(cards);
  const split = result.splits[0];
  assert(houseway.jokerRole(cards, split) === 'Joker = 6 or A (completes the straight)', 'Joker should complete the straight');
  assert(result.jokerNote === 'Joker completes a straight/flush/straight flush.', result.jokerNote);
}

{
  const cards = hand(['6C', '7C', '8C', '9C', 'JK', '13H', '12D']);
  const result = houseway.solve(cards);
  const split = result.splits[0];
  assert(houseway.jokerRole(cards, split) === 'Joker = 5 or 10 of ♣ (completes the straight flush)', 'Joker should complete the straight flush');
  assert(result.jokerNote === 'Joker completes a straight/flush/straight flush.', result.jokerNote);
}

{
  const cards = hand(['10C', '10H', '8C', '8H', '7C', '4C', 'JK']);
  const result = houseway.solve(cards);
  assert(result.category === 'Straight/Flush with Two Pair', result.category);
  checkLow(cards, result.splits[0], ['JK', '7C']);
  assert(houseway.jokerRole(cards, result.splits[0]) === 'Joker = Ace (it is in the low hand)', 'Joker must play as an Ace');
  assert(result.jokerNote === 'Joker plays as an Ace.', result.jokerNote);
}

{
  const cards = hand(['2C', '5C', '8C', '10C', '12C', 'JK', '13H']);
  const result = houseway.solve(cards);
  const split = result.splits[0];
  checkLow(cards, split, ['JK', '13H']);
  assert(houseway.jokerRole(cards, split) === 'Joker = Ace (it is in the low hand)', 'Joker in low hand must be an Ace');
  assert(result.jokerNote === 'Joker plays as an Ace.', result.jokerNote);
}

{
  const cards = hand(['12C', '12H', '9D', '7S', '4C', '2H', 'JK']);
  const result = houseway.solve(cards);
  assert(!result.hasSF, 'Unexpected straight or flush');
  assert(result.jokerNote === 'Joker plays as an Ace.', result.jokerNote);
  assert(houseway.jokerRole(cards, result.splits[0]).startsWith('Joker = Ace'), 'Joker must play as an Ace');
}

if (typeof print === 'function') print('Houseway tests passed');
else console.log('Houseway tests passed');
