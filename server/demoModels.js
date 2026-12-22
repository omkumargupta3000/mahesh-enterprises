// Isolated model adapter for demos and integration tests, not production data.
import {randomUUID} from "node:crypto";
export class DemoModel{
 #rows=new Map();
 constructor(seed=[]){for(const row of seed){const _id=row._id||randomUUID();this.#rows.set(_id,{...row,_id});}}
 find(){const records=[...this.#rows.values()];return {then:(ok,fail)=>Promise.resolve(records).then(ok,fail),sort:()=>Promise.resolve(records.toReversed())};}
 async findById(id){return this.#rows.get(id)||null;}
 async create(row){const v={...row,_id:randomUUID(),createdAt:new Date().toISOString()};this.#rows.set(v._id,v);return v;}
 async findByIdAndUpdate(id,fields){const row=this.#rows.get(id);if(!row)return null;const v={...row,...fields,_id:id};this.#rows.set(id,v);return v;}
 async findByIdAndDelete(id){const row=this.#rows.get(id);this.#rows.delete(id);return row||null;}
}
