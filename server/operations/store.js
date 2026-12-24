import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import {randomUUID} from "node:crypto";

export class OperationsStore {
  #db;
  constructor(path = ":memory:") {
    if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
    this.#db = new DatabaseSync(path);
    this.#db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;");
    this.#db.exec(`
      CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY, sku TEXT NOT NULL UNIQUE, catalog_id TEXT UNIQUE, name TEXT NOT NULL,
        unit_paise INTEGER CHECK(unit_paise IS NULL OR unit_paise>0), qty INTEGER NOT NULL DEFAULT 0 CHECK(qty>=0),
        reorder_level INTEGER NOT NULL CHECK(reorder_level>=0), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) STRICT;
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL UNIQUE
      ) STRICT;
      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY, number TEXT NOT NULL UNIQUE, customer_id INTEGER NOT NULL REFERENCES customers(id),
        enquiry_ref TEXT, request_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
        total_paise INTEGER NOT NULL CHECK(total_paise>0),
        status TEXT NOT NULL DEFAULT 'ISSUED' CHECK(status IN ('ISSUED','VOID')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) STRICT;
      CREATE UNIQUE INDEX IF NOT EXISTS one_order_per_enquiry ON invoices(enquiry_ref)
          WHERE enquiry_ref IS NOT NULL AND status='ISSUED';
      CREATE TABLE IF NOT EXISTS invoice_lines (
        id INTEGER PRIMARY KEY, invoice_id INTEGER NOT NULL REFERENCES invoices(id), inventory_id INTEGER NOT NULL REFERENCES inventory(id),
        sku TEXT NOT NULL, name TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity>0),
        unit_paise INTEGER NOT NULL CHECK(unit_paise>0), UNIQUE(invoice_id,inventory_id)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS stock_movements (
        id INTEGER PRIMARY KEY, inventory_id INTEGER NOT NULL REFERENCES inventory(id),
        delta INTEGER NOT NULL CHECK(delta<>0), invoice_id INTEGER REFERENCES invoices(id),
        reason TEXT NOT NULL, actor TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) STRICT;
      CREATE TABLE IF NOT EXISTS receipts (
        id INTEGER PRIMARY KEY, bank_ref TEXT NOT NULL UNIQUE, amount_paise INTEGER NOT NULL CHECK(amount_paise>0),
        received_on TEXT NOT NULL, invoice_hint TEXT, invoice_id INTEGER REFERENCES invoices(id),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) STRICT;
      CREATE TABLE IF NOT EXISTS audit (
        id INTEGER PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) STRICT;
      CREATE INDEX IF NOT EXISTS invoice_customer ON invoices(customer_id);
      CREATE INDEX IF NOT EXISTS invoice_report_date ON invoices(status,created_at);
      CREATE INDEX IF NOT EXISTS receipt_report_date ON receipts(received_on);
      CREATE INDEX IF NOT EXISTS invoice_line_fk ON invoice_lines(invoice_id);
      CREATE INDEX IF NOT EXISTS receipt_invoice ON receipts(invoice_id);
      CREATE INDEX IF NOT EXISTS stock_item_history ON stock_movements(inventory_id,id);
    `);
    this.#migrateOptionalPrice(path);
  }
  #migrateOptionalPrice(path){
    const needsMigration=()=>this.#db.prepare("PRAGMA table_info(inventory)").all().find(col=>col.name==="unit_paise")?.notnull===1;
    if(!needsMigration())return;
    // Keep a consistent, local, ignored backup before upgrading an existing file.
    if(path!==":memory:")this.#db.prepare("VACUUM INTO ?").run(path+".pre-price-pending-"+randomUUID()+".sqlite");
    this.#db.exec("PRAGMA foreign_keys=OFF");
    try{
      this.transaction(()=>{
        if(!needsMigration())return;
        this.#db.exec(`
          CREATE TABLE inventory_price_upgrade (
            id INTEGER PRIMARY KEY, sku TEXT NOT NULL UNIQUE, catalog_id TEXT UNIQUE, name TEXT NOT NULL,
            unit_paise INTEGER CHECK(unit_paise IS NULL OR unit_paise>0), qty INTEGER NOT NULL DEFAULT 0 CHECK(qty>=0),
            reorder_level INTEGER NOT NULL CHECK(reorder_level>=0), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
          ) STRICT;
          INSERT INTO inventory_price_upgrade(id,sku,catalog_id,name,unit_paise,qty,reorder_level,created_at)
          SELECT id,sku,catalog_id,name,unit_paise,qty,reorder_level,created_at FROM inventory;
          DROP TABLE inventory;
          ALTER TABLE inventory_price_upgrade RENAME TO inventory;
        `);
        if(this.#db.prepare("PRAGMA foreign_key_check").all().length)throw new Error("Stock database migration failed integrity check; changes rolled back");
      });
    }finally{this.#db.exec("PRAGMA foreign_keys=ON");}
  }
  all(sql,...params) { return this.#db.prepare(sql).all(...params); }
  get(sql,...params) { return this.#db.prepare(sql).get(...params); }
  run(sql,...params) { return this.#db.prepare(sql).run(...params); }
  transaction(fn) {
    this.#db.exec("BEGIN IMMEDIATE");
    try { const result=fn(); this.#db.exec("COMMIT"); return result; }
    catch(error) { this.#db.exec("ROLLBACK"); throw error; }
  }
  close(){ this.#db.close(); }
}
