import { test } from "node:test";
import assert from "node:assert/strict";
import { competitionFamily, biographyRoles, biographySurname, surnameInitial } from "../lib/content/collection-discovery.ts";
test("competition browsing distinguishes historical competition families", () => {
  assert.equal(competitionFamily("European Cup Winners’ Cup first round, first leg"), "Cup Winners’ Cup");
  assert.equal(competitionFamily("European Cup final"), "European Cup / Champions League");
  assert.equal(competitionFamily("Champions League final"), "European Cup / Champions League");
  assert.equal(competitionFamily("European Super Cup, second leg"), "European Super Cup");
  assert.equal(competitionFamily("UEFA Cup final, first leg"), "UEFA Cup / Europa League");
  assert.equal(competitionFamily("FA Cup semi-final replay"), "FA Cup");
  assert.equal(competitionFamily("Test Match"), "Test Match");
});
test("biography browsing retains dual roles and distinguishes reserve team management", () => {
  assert.deepEqual(biographyRoles("Forward","kenny-dalglish",true),["Forward","Manager"]);
  assert.deepEqual(biographyRoles("Midfielder","graeme-souness",true),["Midfielder","Manager"]);
  assert.deepEqual(biographyRoles("Defender and reserve team manager","gary-ablett"),["Defender","Reserve-team manager"]);
  assert.deepEqual(biographyRoles("Utility player","geoff-strong"),["Utility player"]);
  assert.deepEqual(biographyRoles(undefined,"billy-liddell"),["Forward"]);
  assert.equal(biographySurname("Ian St John"),"St John");
  assert.equal(surnameInitial("Šmicer"),"S");
});

test("Lancashire Section reports use one filter without absorbing other competitions", () => {
  const wartime = "Lancashire Section Principal Tournament (wartime)";
  assert.equal(competitionFamily("Lancashire Section Principal Tournament"), wartime);
  assert.equal(competitionFamily(wartime), wartime);
  for (const name of ["Lancashire League", "Lancashire Section Subsidiary Competition", "First Division (expunged)"])
    assert.equal(competitionFamily(name), name);
});

test("New portraits retain their printed roles and browse by established groups", () => {
  assert.deepEqual(biographyRoles("Centre-back", "daniel-agger"), ["Defender"]);
  assert.deepEqual(biographyRoles("Centre-back", "mark-wright"), ["Defender"]);
  assert.deepEqual(biographyRoles("Secretary-manager", "george-patterson"), ["Manager"]);
  assert.deepEqual(biographyRoles("Goalkeeper", "jerzy-dudek"), ["Goalkeeper"]);
  assert.equal(surnameInitial(biographySurname("George Patterson")), "P");
});
