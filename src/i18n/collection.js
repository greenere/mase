import finale from './records/finale.js';
import cards from './records/cards.js';
import glass from './records/glass.js';
import tongues from './records/tongues.js';
import hunt from './records/hunt.js';
import branching from './records/branching.js';
import trials from './records/trials.js';
import ceremonies from './records/ceremonies.js';
import oracles from './records/oracles.js';
import machines from './records/machines.js';
import habitat from './records/habitat.js';
import ai from './records/ai.js';
import lobby from './records/lobby.js';
import corridor from './records/corridor.js';
import { translations, works } from './wing.js';

// A translation may use different paragraph breaks. Pair by accession and
// field, keeping English placard copy independent of the reader's first line.
export const english = { ...works };
export const collection = { ...translations };
for (const room of [finale, cards, glass, tongues, hunt, branching, trials, ceremonies, oracles, machines, habitat, ai, lobby, corridor]) {
  for (const {id, title, date, provenance, short, long} of room) {
    if (english[id]) throw Error('Duplicate accession ' + id);
    english[id] = { title: title[0], date: date[0], short, long: long[0] };
    if (provenance[0]) english[id].provenance = provenance[0];
    collection[id] = { title: title[1], date: date[1], provenance: provenance[1], long: long[1] };
  }
}
