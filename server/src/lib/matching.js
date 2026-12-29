// Suggestions come from two directions: skills they want that I offer, and
// skills I want that they offer. A shared goal on its own is a weaker signal.
const WEIGHT = {
  theyWantFromMe: 3,
  iWantFromThem: 3,
  sharedGoal: 1,
};

// Maps the lowercased name to the spelling the member used, so the page can
// show "JavaScript" rather than "javascript".
function index(list) {
  const map = new Map();
  for (const entry of list || []) {
    map.set(entry.name.toLowerCase(), entry.name);
  }
  return map;
}

function overlap(mine, theirs) {
  return [...mine.keys()].filter((key) => theirs.has(key)).map((key) => mine.get(key));
}

export function scoreMatch(me, them) {
  const myTeach = index(me.teach);
  const myLearn = index(me.learn);
  const theirTeach = index(them.teach);
  const theirLearn = index(them.learn);

  const theyWantFromMe = overlap(myTeach, theirLearn);
  const iWantFromThem = overlap(theirTeach, myLearn);
  const sharedGoals = overlap(myLearn, theirLearn);

  const score =
    theyWantFromMe.length * WEIGHT.theyWantFromMe +
    iWantFromThem.length * WEIGHT.iWantFromThem +
    sharedGoals.length * WEIGHT.sharedGoal;

  return {
    score,
    theyWantFromMe,
    iWantFromThem,
    sharedGoals,
    mutual: theyWantFromMe.length > 0 && iWantFromThem.length > 0,
  };
}

export function rankMatches(me, others) {
  return others
    .map((them) => ({ user: them, ...scoreMatch(me, them) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.user.name.localeCompare(b.user.name));
}
