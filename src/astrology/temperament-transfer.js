'use strict';
// Versioned calculation-to-interpretation boundary; no medical inference.
const {score,balanceReview}=require('./lilly-temperament.js');
function transfer({method,rows,birthTime='unspecified',lord=null,lordMode='unselected',ascOrb=null,example=false}){
 if(!['A','B','C'].includes(method)||!Array.isArray(rows))throw new TypeError('Invalid method or rows');
 if(!['exact','approximate','unknown','unspecified'].includes(birthTime))throw new TypeError('Invalid birth time status');
 if(lord!==null&&(!Number.isInteger(lord)||lord<0||lord>6))throw new RangeError('Invalid lord');
 if(!['manual','numeric-candidate','unselected'].includes(lordMode)||((lord===null)!==(lordMode==='unselected')))throw new TypeError('Invalid lord mode');
 if(ascOrb!==null&&(!Number.isFinite(ascOrb)||ascOrb<0||ascOrb>15))throw new RangeError('Invalid orb');
 if(example&&method==='C')throw new TypeError('Example requires A/B');
 const r=score(rows), warnings=[];
 if(birthTime!=='exact')warnings.push('birth-time-'+birthTime);
 if(r.missing)warnings.push('missing-contributions');
 if(method!=='C')warnings.push('historical-generalization-unverified');
 if(method!=='C'&&lord===null)warnings.push('lord-unselected');
 if(lordMode==='numeric-candidate')warnings.push('lord-not-historical-verdict');
 if(example)warnings.push('worked-example-convention');
 const blocked=birthTime==='unknown'||r.result==='Yetersiz veri';
 return {schema:'astro-nova.temperament/1',method,example,birthTime,lord,lordMode,ascOrb,status:blocked?'unavailable':warnings.length?'provisional':'calculated',scores:{hot:r.hot,cold:r.cold,wet:r.wet,dry:r.dry},balance:blocked?null:balanceReview(r),mathematicalClass:blocked?null:r.result,warnings,medicalInterpretation:null,contributions:rows.map(x=>({id:x.id,weight:x.weight??1,quality:Array.isArray(x.quality)?x.quality.slice():null}))};
}
module.exports={transfer};
