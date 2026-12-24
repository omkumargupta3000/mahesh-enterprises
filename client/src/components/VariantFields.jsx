import {formatRupees} from "../lib/money.js";
import {statusLabel,canEnquire,variantType,variantTypeKey,typeOptions,variantsOfType,chooseTypeVariant} from "../lib/variants.js";
export default function VariantFields({group,variant,onSelect,quantity,onQuantity}){
 const type=variantType(variant),types=typeOptions(group),choices=variantsOfType(group,type);
 const sizeLabels=v=>v.packSize||(v.reviewPending?"Size to confirm":"Standard");
 return <div className="variant-fields">
  {group.hasTypes&&(types.length>1?<label>Type
    <select aria-label={"Type for "+group.title} value={variantTypeKey(variant)} onChange={e=>{const selected=chooseTypeVariant(group,e.target.value,variant);if(selected)onSelect(selected._id);}}>
     {types.map(t=><option key={t.key} value={t.key}>{t.type||"Standard"}{t.variants.length===1&&t.variants[0].packSize?" · "+t.variants[0].packSize:""}{!t.variants.some(canEnquire)?" · Unavailable":""}</option>)}
    </select></label>:<p className="variant-single">Type: {type||"Standard"}</p>)}
  {variant.packSize||choices.length>1?<label>Size
    <select aria-label={"Size for "+group.title} value={variant._id} onChange={e=>onSelect(e.target.value)} disabled={choices.length===1}>
     {choices.map(v=><option key={v._id} value={v._id}>{sizeLabels(v)}{!canEnquire(v)?" · "+statusLabel(v):""}{choices.filter(x=>sizeLabels(x)===sizeLabels(v)).length>1?" · "+formatRupees(v.price):""}</option>)}
    </select></label>:null}
  {variant.reviewPending&&<small className="mrp-note">Catalogue reference · pack and stock to confirm</small>}
  <div className="variant-status-price"><span className={"availability-badge "+(variant.stockStatus||"enquire")}>{statusLabel(variant)}</span>
    <strong className="product-price">{typeof variant.price==="number"?(variant.priceKind==="MRP"?"MRP ":"")+formatRupees(variant.price):"Price on enquiry"}</strong></div>
  <label className="variant-quantity">Quantity <input aria-label={"Quantity for "+group.title} type="number" min="1" max="9999" step="1" value={quantity} onChange={e=>onQuantity(e.target.value)} disabled={!canEnquire(variant)}/></label>
 </div>
}
