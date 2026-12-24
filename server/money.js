// Validate rupee inputs without allowing extra decimal places, exponents,
// boolean coercion, or blank values. No silent rounding of new prices.
export function validRupeeAmount(value, max=1e8, min=0) {
  if(typeof value!=="string"&&typeof value!=="number")return false;
  const s=String(value).trim();
  return /^\d+(\.\d{1,2})?$/.test(s)&&Number.isFinite(Number(s))&&Number(s)>=min&&Number(s)<=max;
}
