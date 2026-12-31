const fs=require('node:fs'),http=require('node:http');

const server=http.createServer((r,w)=>{
if(r.url==='/mobile'&&r.headers.host==='127.0.0.1:'+server.address().port&&r.method==='GET'){
 w.writeHead(200,{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store'});return w.end('<style>body{display:flex;gap:8px;margin:0;background:#111}iframe{border:none}</style><iframe src="/offline" width="320" height="568"></iframe><iframe src="/offline" width="393" height="852"></iframe><iframe src="/offline" width="360" height="740"></iframe>')}
if(r.headers.host!=='127.0.0.1:'+server.address().port||r.method!=='GET'||!['/test','/offline','/scenes'].includes(r.url)){w.writeHead(404);return w.end()}
w.writeHead(200,{'Content-Type':'text/html;charset=UTF-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline' ; style-src 'unsafe-inline' ; font-src data:; worker-src blob:; img-src data: blob:; frame-ancestors 'self'; form-action 'none'; base-uri 'none'",'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
let h=fs.readFileSync(process.env.GAME,'utf8').replaceAll('bobsAirForce2','qaBaf2-'+r.url).replaceAll('bobsAirForce1','isolated-qa-291226'+r.url);
if(r.url==='/offline')h=h.replace(/<link rel="stylesheet".*?>/,'').replace(/<script src=.*?<\/script>/,'');
const pre='<div id="report" style="position:fixed;top:0;left:0;z-index:500;pointer-events:none;color:white;background:#01060bd9;white-space:pre-wrap;font:12px monospace"></div><script>window.addEventListener("error",function(e){document.getElementById("report").textContent+="ERROR "+e.message+" "+e.lineno+"\\n"})</script>';
const stats='<script>'+fs.readFileSync('status.js','utf8')+'</script>';
w.end(h.replace('<div id="stage">',pre+'<div id="stage">')+(r.url==='/test'?stats:'')+(r.url==='/scenes'?'<script>'+fs.readFileSync('scenes.js','utf8')+'</script>':''));
});server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/mobile'));
setTimeout(()=>server.close(),1800000)
