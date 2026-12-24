// Displayed prices are always INR. The operations API uses integer paise.
const inr = new Intl.NumberFormat("en-IN", {
  style:"currency", currency:"INR", minimumFractionDigits:2, maximumFractionDigits:2
});
export const formatRupees = value => typeof value==="number" && Number.isFinite(value) ? inr.format(value) : "—";
export const formatPaise = value => Number.isSafeInteger(value) ? formatRupees(value/100) : "—";
export const rupeesForCsv = value => Number.isSafeInteger(value) ? (value/100).toFixed(2) : "";
export function rupeesToPaise(value) {
  const text=String(value);
  if(!/^\d{1,8}(\.\d{1,2})?$/.test(text))return null;
  const [whole,fraction=""]=text.split(".");
  const result=Number(whole)*100+Number(fraction.padEnd(2,"0"));
  return result>0?result:null;
}
