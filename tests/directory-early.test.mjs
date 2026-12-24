import test from "node:test";
import assert from "node:assert/strict";
import { directory, directoryWithHistory } from "../lib/content/directory.ts";
import { filterPlayers } from "../lib/content/directory-filter.ts";
import { getSeasonRecords } from "../lib/content/seasons.ts";

test("Early references retain the roster and match named records without changing later rows", () => {
  const players = directoryWithHistory();
  assert.deepEqual(players.map(({early, ...player}) => {
    assert.equal(new Set(early.map(r => r.season)).size, early.length);
    return player;
  }), directory());
  for (const s of getSeasonRecords().filter(s => s.season < "1959-60")) {
    const scorers = new Set(s.topScorers.map(r => r.personId));
    const named = new Set([...scorers, ...s.keyPlayerIds,
      ...s.transfers.in.map(t => t.personId), ...s.transfers.out.map(t => t.personId)]);
    for (const [filter, ids] of [["", named], ["top", scorers]]) {
      assert.deepEqual(filterPlayers(players, "", s.season, filter).map(p => p.id),
        players.filter(p => ids.has(p.id)).map(p => p.id), s.season + filter);
    }
    for (const p of players) {
      const refs = p.early.filter(r => r.season === s.season);
      assert.equal(refs.length, Number(named.has(p.id)));
      assert.equal(refs[0]?.goals, s.topScorers.find(r => r.personId === p.id)?.goals);
    }
  }
});

test("Departure, key player and scoped scorer labels stay distinct", () => {
  const players = directoryWithHistory();
  const ref = (id, season) => players.find(p => p.id === id).early.find(r => r.season === season).label;
  assert.equal(ref("joe-hewitt","1910-11"), "Departure");
  assert.equal(ref("joe-hewitt","1908-09"), "Key player");
  for (const year of ["1905-06","1907-08"])
    assert.equal(filterPlayers(players,"Hewitt",year,"top")[0].id, "joe-hewitt");
  assert.match(ref("john-bamber","1917-18"), /Regional football/);
  assert.match(ref("berry-nieuwenhuys","1939-40"), /abandoned.*Western Division only/);
  assert.match(ref("willie-fagan","1945-46"), /FA Cup only/);
  assert.match(ref("jack-parkinson","1909-10"), /LFChistory/);
});
