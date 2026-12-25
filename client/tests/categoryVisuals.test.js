import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {categoryPictures,categoryVisuals} from "../src/lib/categoryVisuals.js";
const packs=["shikharPacks.json","demoPacks.json"].flatMap(file=>JSON.parse(readFileSync(new URL("../../server/catalogue/"+file,import.meta.url))));
test("homepage photo groups contain only reviewed matching products and present local assets",()=>{
 for(const [category,visual] of Object.entries(categoryVisuals)){
  const {images}=categoryPictures(category,packs);
  assert.equal(images.length,visual.photos.length,category);
  for(const path of images)assert.ok(existsSync(new URL("../public"+path,import.meta.url)),path);
 }
 assert.deepEqual(categoryPictures("Hair Care",[]).images,[]);
 assert.deepEqual(categoryPictures("Stationery",packs).images,[]);
});
