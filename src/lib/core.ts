
export function mobank(mobile: string): number | null {
  const digits = (mobile||'').replace(/\D/g,'').split('');
  for (let i=digits.length-1;i>=0;i--){
    const d = parseInt(digits[i]||'0',10);
    if (d!==0) return d;
  }
  return null;
}
export function yogank(mobile: string): number | null {
  const digits = (mobile||'').replace(/\D/g,'').split('').map(d=>parseInt(d,10));
  if (!digits.length) return null;
  const sum = digits.reduce((a,b)=>a+b,0);
  const dr = sum % 9;
  return dr===0 ? 9 : dr;
}
export function sanyuktank(m:number|null, y:number|null): string | null {
  if (m==null || y==null) return null;
  return String(m)+String(y);
}
const MAP: Record<string, number> = {
  A:1,J:1,S:1,B:2,K:2,T:2,C:3,L:3,U:3,D:4,M:4,V:4,E:5,N:5,W:5,
  F:6,O:6,X:6,G:7,P:7,Y:7,H:8,Q:8,Z:8,I:9,R:9
};
export function naamank(name: string): number | null {
  if (!name) return null;
  const s = name.toUpperCase().replace(/[^A-Z]/g,'');
  if (!s) return null;
  let total = 0;
  for (const ch of s) total += (MAP as any)[ch] || 0;
  const dr = total % 9;
  return dr===0 ? 9 : dr;
}
export function naamankBreakdown(name:string){
  const s = (name||'').toUpperCase().replace(/[^A-Z]/g,'');
  const parts = s.split('').map(ch=>({ch,val:MAP[ch]||0}));
  const sum = parts.reduce((a,b)=>a+b.val,0);
  const rem = sum % 9;
  const dr = rem===0 ? 9 : rem;
  return { parts, sum, dr };
}
export function harmonyRing(mA:number|null,yA:number|null,nA:number|null,mB:number|null,yB:number|null,nB:number|null){
  const arr = [mA||0,yA||0,nA||0,mB||0,yB||0,nB||0];
  const uniq = new Set(arr.filter(Boolean));
  let score = 80 - (uniq.size*5);
  if ((mA&&mB)&&mA===mB) score+=5;
  if ((yA&&yB)&&yA===yB) score+=5;
  if ((nA&&nB)&&nA===nB) score+=5;
  if (score<40) score=40; if (score>95) score=95;
  return score;
}
