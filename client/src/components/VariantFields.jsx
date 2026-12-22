import {statusLabel,canEnquire,variantLabel} from "../lib/variants.js";
export default function VariantFields({group,variant,onSelect,quantity,onQuantity}){
 return <div className="variant-fields">
  {group.variants.length>1?<label>{group.hasTypes?"Select type / size":"Select size"}
   <select aria-label={"Size for "+group.title} value={variant._id} onChange={e=>onSelect(e.target.value)}>
    {group.variants.map(v=><option key={v._id} value={v._id}>{variantLabel(v)}{!canEnquire(v)?" · "+statusLabel(v):""}</option>)}
   </select></label>:variant.packSize?<p className="variant-single">Size: {variantLabel(variant)}</p>:null}
  <div className="variant-status-price"><span className={"availability-badge "+(variant.stockStatus||"enquire")}>{statusLabel(variant)}</span>
    <strong className="product-price">{typeof variant.price==="number"?(variant.priceKind==="MRP"?"MRP ":"")+"₹"+variant.price:"Price on enquiry"}</strong></div>
  <label>Quantity <input aria-label={"Quantity for "+group.title} type="number" min="1" max="9999" step="1" value={quantity} onChange={e=>onQuantity(e.target.value)} disabled={!canEnquire(variant)}/></label>
 </div>
}
