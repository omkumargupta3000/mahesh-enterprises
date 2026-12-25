import test from "node:test";
import assert from "node:assert/strict";
import {parseSavedPacks,toggleSavedPack,MAX_SAVED_PACKS} from "../src/lib/savedProducts.js";
test("saved packs retain exact independent size IDs, deduplicate and recover from invalid storage",()=>{
 assert.deepEqual(parseSavedPacks('["dove180","dove180","dove75",null,42,""]'),["dove180","dove75"]);
 assert.deepEqual(parseSavedPacks("invalid JSON"),[]);
 assert.deepEqual(toggleSavedPack(["dove180"],"dove75"),["dove180","dove75"]);
 assert.deepEqual(toggleSavedPack(["dove180","dove75"],"dove180"),["dove75"]);
 assert.equal(toggleSavedPack(Array.from({length:MAX_SAVED_PACKS},(_,i)=>"id"+i),"extra").length,MAX_SAVED_PACKS);
});
