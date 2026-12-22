import { parentPort,workerData } from "node:worker_threads";
import { OperationsStore } from "../operations/store.js";
import { WholesaleService } from "../operations/service.js";
const s=new OperationsStore(workerData.file);
try{
  new WholesaleService(s).createInvoice({
    name:"Concurrent test retailer",phone:"9999999999",requestKey:workerData.key,
    lines:[{inventoryId:workerData.itemId,quantity:8}]
  },"test-admin");
  parentPort.postMessage({ok:true});
}catch(e){parentPort.postMessage({ok:false,message:e.message});}finally{s.close();}
