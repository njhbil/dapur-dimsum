import test from "node:test";
import assert from "node:assert/strict";
import { judge, syllables } from "./logic.ts";

test("penggalan suku kata", () => {
  const out = ["bola", "nyamuk", "jendela", "pantai", "putri", "menggambar"].map((w) => syllables(w).join("-"));
  assert.deepEqual(out, ["bo-la", "nya-muk", "jen-de-la", "pan-tai", "pu-tri", "meng-gam-bar"]);
});

test("penilaian bacaan", () => {
  assert.equal(judge("bola", ["bola"]).status, "benar");
  assert.equal(judge("bola", ["bo la"]).status, "eja");
  assert.equal(judge("bola", ["bole"]).status, "salah");
  assert.equal(judge("ba", ["bah"], true).status, "benar");
  assert.deepEqual(judge("ibu pergi ke pasar", ["ibu pergi pasar"]).hit, [true, true, false, true]);
});
