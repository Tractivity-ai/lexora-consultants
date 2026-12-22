import KeystaticApp from './keystatic';
export const metadata = { title: 'Lexora Content Admin', robots: { index: false, follow: false } };
export default function Layout() {
  return <><KeystaticApp /><a href="/admin" style={{position:'fixed',bottom:18,right:18,zIndex:100,background:'#2a2117',color:'#f5e4cc',padding:'10px 15px',border:'1px solid #ad9677',borderRadius:6,textDecoration:'none',fontSize:12,fontFamily:'Arial,sans-serif',boxShadow:'0 4px 14px #0003'}}>Lexora workspace</a></>;
}
