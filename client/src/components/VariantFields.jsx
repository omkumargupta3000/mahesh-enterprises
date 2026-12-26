import {formatRupees} from "../lib/money.js";
import {statusLabel,canEnquire,quantityValid} from "../lib/variants.js";

export function RetailMargin({variant}){
 const margin=variant.retailMarginPercent;
 if(typeof margin!=="number"||!Number.isFinite(margin)||margin<0||margin>100)return null;
 return <span className="retail-margin-badge" title="Supplier reference retail margin, not a discount off MRP. Actual wholesale price confirmed on enquiry.">Retail margin {margin}%</span>;
}

export function VariantPrice({variant}){
 return <div className="variant-status-price">
  <strong className="product-price">{typeof variant.price==="number"?<><small>{variant.priceKind==="MRP"?"MRP":variant.priceKind==="Supplier"?"Reference price":"Listed price"}</small>{formatRupees(variant.price)}</>:"Price on enquiry"}</strong>
  {variant.priceKind==="Supplier"&&typeof variant.sourceMRP==="number"?<div className="supplier-offer"><small>MRP <s>{formatRupees(variant.sourceMRP)}</s></small>{variant.supplierDiscountPercent>0&&<span>{variant.supplierDiscountPercent}% off</span>}</div>:typeof variant.sourceMRP==="number"&&variant.sourceMRP!==variant.price&&<small className="supplier-mrp">Supplier MRP {formatRupees(variant.sourceMRP)}</small>}
  <RetailMargin variant={variant}/>
  <span className={"availability-badge "+(variant.stockStatus||"enquire")}>{statusLabel(variant)}</span>
 </div>;
}

export function QuantityStepper({label,quantity,onChange,disabled}){
 const valid=quantityValid(quantity),value=valid?Number(quantity):1;
 const changeAmount=amount=>onChange(String(Math.min(9999,Math.max(1,value+amount))));
 return <div className="quantity-control">
   <span>Qty</span>
   <div className="quantity-stepper">
    <button type="button" aria-label={"Decrease quantity for "+label} disabled={disabled||value<=1} onClick={()=>changeAmount(-1)}>−</button>
    <input inputMode="numeric" aria-label={"Quantity for "+label} type="number" min="1" max="9999" step="1" value={quantity} onChange={e=>onChange(e.target.value)} disabled={disabled}/>
    <button type="button" aria-label={"Increase quantity for "+label} disabled={disabled||value>=9999} onClick={()=>changeAmount(1)}>+</button>
   </div>
 </div>;
}

export default function VariantFields({group,variant,onSelect,quantity,onQuantity,showPrice=true,showQuantity=true}){
 const choices=group.variants;
 const sizeLabel=v=>v.packSize||(v.reviewPending?"Size to confirm":"Standard");
 return <div className="variant-fields pack-fields">
  {showPrice&&<VariantPrice variant={variant}/>}
  {variant.packSize||choices.length>1?<div className="size-choice" role="group" aria-label={"Size for "+group.title}>
    <span className="pack-field-label">Pack size</span>
    <div className="pack-chips">{choices.map(v=><button type="button" key={v._id} className={"pack-chip"+(!canEnquire(v)?" pack-unavailable":"")} aria-pressed={v._id===variant._id} title={!canEnquire(v)?statusLabel(v):undefined} onClick={()=>onSelect(v._id)}>
     {sizeLabel(v)}{choices.filter(x=>sizeLabel(x)===sizeLabel(v)).length>1?" · "+formatRupees(v.price):""}{!canEnquire(v)&&<small>{statusLabel(v)}</small>}
    </button>)}</div>
  </div>:null}
  {variant.reviewPending&&<small className="mrp-note">Pack and stock to confirm</small>}
  {showQuantity&&<QuantityStepper label={group.title} quantity={quantity} onChange={onQuantity} disabled={!canEnquire(variant)}/>}
 </div>
}
