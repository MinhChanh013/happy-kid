import fs from "fs";
import path from "path";

const out = path.join(process.cwd(), "app", "globals.css");
const lines = [
  '@import "tailwindcss";',
  "",
  ':root{--blue:#287bc0;--blue-dark:#175f9d;--blue-soft:#eaf5fc;--yellow:#f7dc78;--ink:#26394b;--muted:#6d7d8c;--line:#e6edf2;--surface:#fff;--soft:#f7fbfe;--green:#8fbd45}',
  '*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#fff;color:var(--ink);font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65}a{color:inherit;text-decoration:none}button,input,select,textarea{font:inherit}button{cursor:pointer}.container{width:min(1160px,calc(100% - 48px));margin:0 auto}.narrow{max-width:1050px}.site-header{height:88px;background:rgba(255,255,255,.96);border-bottom:1px solid #edf1f4;position:sticky;top:0;z-index:30;backdrop-filter:blur(14px)}.nav-wrap{height:100%;display:flex;align-items:center;justify-content:space-between;gap:24px}.brand{display:flex;align-items:center;gap:10px;min-width:220px;color:var(--blue)}.brand img{object-fit:contain;border-radius:50%}.brand span{display:flex;flex-direction:column;line-height:1.2}.brand b{font-size:23px;letter-spacing:.5px}.brand small{font-size:9px;letter-spacing:1.3px;color:#5c7d98;margin-top:5px}.main-nav{display:flex;align-items:center;gap:25px}.main-nav a{font-size:14px;color:#435364;transition:color .2s}.main-nav a:hover{color:var(--blue)}.nav-actions{display:flex;align-items:center;gap:15px}.phone-link,.text-link{display:inline-flex;align-items:center;gap:8px;color:var(--blue);font-weight:700}.button{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:13px 22px;border:0;border-radius:999px;font-weight:700;transition:transform .2s,box-shadow .2s,background .2s}.button:hover{transform:translateY(-2px);box-shadow:0 9px 22px #1c639026}.button-yellow{background:var(--yellow);color:#344454}.button-blue{background:var(--blue);color:white}.mobile-menu{display:none;background:none;border:0;color:var(--blue)}',
];
// Additional CSS chunks appended in write tool below via fs
fs.writeFileSync(out, lines.join("\n") + "\n", "utf8");
console.log("partial written - need full file");