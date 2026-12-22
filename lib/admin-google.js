import { createSign } from 'node:crypto';
export function googleSettings() {
  return { searchConsole: Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY && process.env.GSC_SITE_URL), analytics: Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY && process.env.GA4_PROPERTY_ID) };
}
async function token() {
  const now = Math.floor(Date.now()/1000);
  const header = Buffer.from(JSON.stringify({alg:'RS256',typ:'JWT'})).toString('base64url');
  const claim = Buffer.from(JSON.stringify({iss:process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,scope:'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600})).toString('base64url');
  const payload=header+'.'+claim;
  const signature=createSign('RSA-SHA256').update(payload).sign(process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.replace(/\\n/g,'\n'),'base64url');
  const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:payload+'.'+signature}),cache:'no-store'});
  if(!response.ok) throw new Error('Google account authorization failed.');
  return (await response.json()).access_token;
}
async function query(url, access, body) {
  const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
  if(!response.ok) throw new Error('Google property request failed ('+response.status+').');
  return response.json();
}
const day = date => date.toISOString().slice(0,10);
export async function googleReport() {
  const settings=googleSettings(), result={settings};
  if(!settings.searchConsole&&!settings.analytics)return result;
  const access=await token();
  const end=new Date(Date.now()-3*86400000),start=new Date(end.getTime()-27*86400000);
  if(settings.searchConsole) {
    const url='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(process.env.GSC_SITE_URL)+'/searchAnalytics/query';
    const body={startDate:day(start),endDate:day(end),type:'web',rowLimit:25};
    try {
      const [total,queries,pages]=await Promise.all([query(url,access,body),query(url,access,{...body,dimensions:['query']}),query(url,access,{...body,dimensions:['page']})]);
      result.searchConsole={total:total.rows?.[0]||null,queries:queries.rows||[],pages:pages.rows||[],start:body.startDate,end:body.endDate};
    } catch(error) {result.searchError=error.message;}
  }
  if(settings.analytics) {
    try {
      const url='https://analyticsdata.googleapis.com/v1beta/properties/'+encodeURIComponent(process.env.GA4_PROPERTY_ID)+':runReport';
      const filter={filter:{fieldName:'sessionDefaultChannelGroup',stringFilter:{value:'Organic Search'}}};
      const dateRanges=[{startDate:'28daysAgo',endDate:'yesterday'}];
      const [total,pages,conversions]=await Promise.all([
        query(url,access,{dateRanges,metrics:[{name:'sessions'},{name:'activeUsers'},{name:'keyEvents'}],dimensionFilter:filter}),
        query(url,access,{dateRanges,dimensions:[{name:'landingPagePlusQueryString'}],metrics:[{name:'sessions'}],dimensionFilter:filter,orderBys:[{metric:{metricName:'sessions'},desc:true}],limit:15}),
        query(url,access,{dateRanges,dimensions:[{name:'eventName'}],metrics:[{name:'eventCount'},{name:'keyEvents'}],dimensionFilter:{andGroup:{expressions:[filter,{filter:{fieldName:'eventName',stringFilter:{value:process.env.GA4_CONTACT_EVENT||'generate_lead'}}}]}}})
      ]);
      result.analytics={total:total.rows?.[0]?.metricValues||[],pages:pages.rows||[],conversions:conversions.rows||[],event:process.env.GA4_CONTACT_EVENT||'generate_lead'};
    }catch(error){result.analyticsError=error.message;}
  }
  return result;
}
export async function inspectIndex(url) {
  if(!googleSettings().searchConsole) throw new Error('Search Console is not configured.');
  return query('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',await token(),{inspectionUrl:url,siteUrl:process.env.GSC_SITE_URL,languageCode:'en'});
}
