export const CSS=`
:root{--bg:#fff;--tx:#1f1f1f;--mut:#5f6368;--bl:#0b57d0;--ib:#e8eefc;--ln:#dadce0;--gr:#188038}
@media(prefers-color-scheme:dark){:root{--bg:#000;--tx:#e3e3e3;--mut:#9aa0a6;--bl:#8ab4f8;--ib:#1c2a4a;--ln:#2a2a2a;--gr:#81c995}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html{scroll-behavior:smooth;font-size:16px}html,body{min-height:100%}
body{margin:0;overflow-x:clip;width:100%;background:#fff;font-family:"Google Sans",Roboto,Arial,sans-serif;background:var(--bg);color:var(--tx)}
.wrap{width:100%;min-height:100vh;display:flex;flex-direction:column}.pg{flex:1 0 auto}footer{margin-top:auto}a{color:inherit;text-decoration:none}
.i{width:1.5rem;height:1.5rem;fill:currentColor;flex:none}
.hd{padding:1rem 1rem 0.25rem}.nm{display:flex;justify-content:space-between;align-items:flex-start}
h1{font-size:1.5625rem;font-weight:500;margin:0;line-height:1.2}h2{font-size:1.375rem;font-weight:500;margin:0}
.sub{font-size:0.9375rem;color:var(--mut);margin-top:0.25rem}.sub b{font-weight:400}.st{color:#fbbc04}.ok{color:var(--gr)}.no{color:#d93025}#top .no{color:#ff6b6b}#top .ok{color:#4ade80}
.tabs{display:flex;gap:0.5rem;overflow-x:auto;padding:0.75rem 1rem;scrollbar-width:none;position:relative;z-index:100;background:var(--bg);-webkit-overflow-scrolling:touch}.tabs{box-shadow:0 1px 0 var(--ln)}.tabs::-webkit-scrollbar{display:none}
.tabs a{flex:none;padding:0.625rem 1.125rem;border-radius:1.25rem;background:var(--ib);font-size:0.9375rem;font-weight:500}
.tabs a.on{box-shadow:inset 0 0 0 2px var(--tx)}
.ph{display:flex;gap:0;width:100%;max-width:100%;overflow-x:hidden;padding:0;scroll-snap-type:x mandatory;scrollbar-width:none}.ph::-webkit-scrollbar{display:none}
.sd{flex:0 0 100%;width:100%;max-width:100%;box-sizing:border-box;height:13.75rem;border-radius:1rem;scroll-snap-align:start;background-size:cover;background-position:center;position:relative;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:0.75rem;overflow:hidden}
.sd:before{content:"";position:absolute;inset:0;background:linear-gradient(transparent 45%,rgba(0,0,0,.7))}.sd>*{position:relative}
.sd b{font-size:1.0625rem;font-weight:500}.sd small{opacity:.9;margin:2px 0 0.5rem;font-size:0.8125rem}
.pill{display:inline-block;padding:0.5625rem 1rem;border-radius:1.25rem;border:1px solid var(--ln);color:var(--bl);font-size:0.875rem;font-weight:500;background:var(--bg);cursor:pointer;font-family:inherit}
.pill.f{background:var(--bl);color:var(--bg);border-color:var(--bl)}.sd .pill{align-self:flex-start;padding:0.4375rem 0.875rem}
.act{display:flex;gap:1.125rem;overflow-x:auto;padding:1.375rem 1rem 1.125rem;justify-content:space-between;scrollbar-width:none}.act::-webkit-scrollbar{display:none}
.act a,.act button{flex:none;width:4rem;text-align:center;color:var(--bl);font-size:0.9375rem;font-weight:500;background:none;border:0;font-family:inherit;cursor:pointer}
.act span{display:flex;width:3.5rem;height:3.5rem;margin:0 auto 0.5rem;border:1.5px solid var(--bl);border-radius:50%;align-items:center;justify-content:center}
.rw{display:flex;align-items:center;gap:1rem;padding:0.875rem 1rem;border-top:1px solid var(--ln);font-size:1.0625rem;cursor:pointer}
.rw .ic{width:2.5rem;height:2.5rem;border-radius:0.75rem;background:var(--ib);color:var(--bl);display:flex;align-items:center;justify-content:center;flex:none}
.rw .t{flex:1;min-width:0;line-height:1.4}.rw .t.c{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rw>.i:last-child{color:var(--mut)}.rw.m{padding:0 0 0 1rem}.rw.m .t{padding:0.875rem 0}
.map{width:6rem;align-self:stretch;flex:none}.map svg{display:block;width:100%;height:100%}
.sec{padding:1.25rem 1rem;border-top:1px solid var(--ln)}.sec p{color:var(--mut);line-height:1.6;margin:0.5rem 0}
.rate{display:flex;align-items:center;gap:1rem;margin-top:1rem}.rate .av{width:2.5rem;height:2.5rem;border-radius:50%;background:var(--ib);color:var(--bl);display:flex;align-items:center;justify-content:center;font-weight:500}
.rate svg{width:2.5rem;height:2.5rem;fill:none;stroke:var(--mut);stroke-width:1.6}
.row{display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.875rem}
.chips{display:flex;gap:0.5rem;overflow-x:auto;margin:0.875rem 0;scrollbar-width:none}.chips .pill{flex:none;color:var(--tx);background:var(--ib);border:0}.chips .pill.on{box-shadow:inset 0 0 0 2px var(--tx)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:0.5rem}.grid div{aspect-ratio:1;border-radius:0.75rem;background-size:cover;background-position:center;cursor:pointer}
.rv{padding:1rem 0;border-top:1px solid var(--ln)}.rv .rp{margin:0.625rem 0 0 1rem;padding-left:0.75rem;border-left:3px solid var(--ib);color:var(--mut);font-size:0.9375rem}
.hr{display:flex;justify-content:space-between;padding:0.5625rem 0;font-size:1.0625rem}.hr.td{font-weight:700}.hr span:last-child{text-align:right}
.hh{display:flex;align-items:center;gap:1.5rem;padding:1rem;font-size:1.375rem;box-shadow:0 1px 0.25rem #0003}
.so{display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.75rem}.so a{padding:0.5625rem 1rem;border:1px solid var(--ln);border-radius:1.25rem;font-size:0.875rem}
#lb{position:fixed;inset:0;background:#000b;z-index:20;display:none;align-items:flex-end;justify-content:center}
#lb.on{display:flex}#lb .box{background:var(--bg);border-radius:1.25rem 1.25rem 0 0;max-width:37.5rem;width:100%;max-height:92vh;overflow-y:auto}
#lb .im{height:18.75rem;background-size:cover;background-position:center}#lb .tx{padding:1rem}
footer{text-align:center;font-size:0.75rem;color:var(--mut);padding:1.5rem 1rem 2rem}

.cols{display:flex;flex-direction:column}.L,.R{display:contents}
#heroSl{order:1}.R>*{order:2}.intro{order:3}#cats{order:4}
@media(min-width:900px){
html{font-size:18px}.wrap{padding-inline:3%}
.cols{display:grid;grid-template-columns:3fr 2fr;gap:0 2rem;align-items:start}.L,.R{display:block}
#heroSl,.R>*,.intro,#cats{order:0}.sd{flex:0 0 100%;width:100%;box-sizing:border-box;height:17rem}.ph{padding:0}.sec{padding-inline:0}
.grid{grid-template-columns:repeat(auto-fill,minmax(12rem,1fr))}
#rvList,#blogList{columns:2;column-gap:2rem}.rv{break-inside:avoid}
#lb{align-items:center}#lb .box{border-radius:1.25rem;max-width:40rem}}
@media(min-width:1280px){html{font-size:16px}}
@media(min-width:1920px){html{font-size:30px}}
@media(min-width:2560px){html{font-size:40px}}
@media(min-width:3200px){html{font-size:50px}}
@media(min-width:3840px){html{font-size:60px}}


.sd{isolation:isolate}.sd>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;border-radius:inherit;display:block}
#heroSl{min-height:13.75rem}
@media(min-width:900px){#heroSl{min-height:0;aspect-ratio:16/9;max-height:34rem}.sd{height:100%!important}}
#top{position:sticky;top:0;z-index:9999;background:#000;color:#fff;padding-top:env(safe-area-inset-top,0px)}
#top .tabs{background:#000;box-shadow:none}#top h1{color:#fff}#top .sub{color:#c7c7c7}#top .no{color:#ff6b6b}#top .ok{color:#4ade80}
#top .tabs a{background:#e8eefc;color:#1f1f1f}#top .tabs a.on{box-shadow:inset 0 0 0 2px #000,0 0 0 2px #fff}
html{scroll-padding-top:130px}
@media(min-width:900px){.wrap{max-width:none;padding-inline:3%}#top{margin-inline:-3%;padding-inline:3%}#top .hd,#top .tabs{padding-inline:0}.cols>.R{position:sticky;top:9rem;align-self:start}.cols>.R .act{flex-wrap:wrap;justify-content:space-around;row-gap:.9rem;overflow:visible}}
.float-btn{position:fixed;bottom:1rem;z-index:50;width:3.6rem;height:3.6rem;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.35)}
.float-call{left:1rem;background:var(--bl)}.float-wa{right:1rem;background:#25D366}.float-btn svg{width:1.9rem;height:1.9rem;fill:#fff}
.soc-ic{display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin:1rem auto 0}.soc-ic a{min-width:2.75rem;height:2.75rem;padding:0 .8rem;border-radius:1.4rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;font-size:.85rem;background:#444}
.cardx{border:1px solid var(--ln);border-radius:1rem;padding:1rem;background:var(--bg)}.cg{display:grid;gap:.75rem;grid-template-columns:1fr}
@media(min-width:700px){.cg{grid-template-columns:1fr 1fr}}@media(min-width:1100px){.cg.c3{grid-template-columns:1fr 1fr 1fr}}
.cardx h3{margin:.1rem 0 .3rem;font-size:1.05rem;font-weight:500}.cardx p{margin:.2rem 0;color:var(--mut);line-height:1.55;font-size:.95rem}
.cardx .th{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:.75rem;margin-bottom:.6rem}
.sec h2{margin-bottom:.5rem}.pp{white-space:pre-line}
.art{max-width:46rem;margin:0 auto;padding:1.25rem 1rem}.art h1{font-size:1.9rem;font-weight:700;line-height:1.25}.art .pp{line-height:1.75;font-size:1.05rem}.art img{max-width:100%;height:auto;border-radius:.75rem}
.fq{border-top:1px solid var(--ln);padding:.8rem 0}.fq b{display:block;font-weight:500}.fq span{color:var(--mut);line-height:1.55;font-size:.95rem}
.hrs{display:none}.hrs.open{display:block}
.in{width:100%;border:1px solid var(--ln);border-radius:.6rem;padding:.8rem;font-size:1rem;font-family:inherit;margin:.35rem 0;background:var(--bg);color:var(--tx)}
.pr{font-weight:700;color:var(--bl);margin:.2rem 0}.pb{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.7rem}.pb .pill{padding:.45rem .8rem;font-size:.8rem}
@media print{#top,.float-btn{display:none}}
`;
