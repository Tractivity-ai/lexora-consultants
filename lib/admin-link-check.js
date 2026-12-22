import { lookup } from 'node:dns/promises';
import { request as http } from 'node:http';
import { request as https } from 'node:https';

function publicIPv4(address) {
  const [a,b,c,d] = address.split('.').map(Number);
  return [a,b,c,d].every(n=>Number.isInteger(n)&&n>=0&&n<=255) &&
    a < 224 && ![0,10,127].includes(a) && !(a===169&&b===254) && !(a===192&&[0,168].includes(b)) &&
    !(a===100&&b>=64&&b<=127) && !(a===172&&b>=16&&b<=31) && !(a===198&&(b===18||b===19));
}
async function status(raw,method='HEAD',depth=0) {
  const url=new URL(raw);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password||url.port&&![80,443].includes(Number(url.port))||depth>3)throw new Error('Unsupported or unsafe URL');
  const addresses=await lookup(url.hostname,{family:4,all:true});
  if(!addresses.length||addresses.some(item=>!publicIPv4(item.address)))throw new Error('Non-public address');
  const address=addresses[0].address;
  const response=await new Promise((resolve,reject)=>{
    const transport=url.protocol==='https:'?https:http;
    const req=transport(url,{method,lookup:(hostname,options,callback)=>options.all?callback(null,[{address,family:4}]):callback(null,address,4),headers:{'User-Agent':'Lexora SEO link check','Range':'bytes=0-0'}},res=>{
      resolve({status:res.statusCode,location:res.headers.location});res.destroy();
    });
    req.setTimeout(5000,()=>req.destroy(new Error('Request timed out')));
    req.on('error',reject);req.end();
  });
  if([301,302,303,307,308].includes(response.status)&&response.location)return status(new URL(response.location,url).href,method,depth+1);
  if(response.status===405&&method==='HEAD')return status(raw,'GET',depth);
  return response.status;
}
export async function verifyExternalLinks(links) {
  const results=[];
  for(const url of links.slice(0,12)) {
    try {
      const code=await status(url);
      results.push({url,code,result:code>=200&&code<400?'Reachable':code===404||code===410?'Broken':'Needs review'});
    } catch(error) {results.push({url,code:null,result:'Needs review',detail:error.message});}
  }
  return results;
}
