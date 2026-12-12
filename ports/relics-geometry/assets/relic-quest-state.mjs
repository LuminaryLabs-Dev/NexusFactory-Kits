export function seeded(seed){
 let n=(Number(seed)>>>0);
 return ()=>{n=(n+0x6D2B79F5)>>>0;let z=Math.imul(n^(n>>>15),1|n);z^=z+Math.imul(z^(z>>>7),61|z);return ((z^(z>>>14))>>>0)/4294967296};
}
export const relicIds=Object.freeze(['shrine','stone','fang','prism','final']);
// Only seed and asset IDs are part of this port.
