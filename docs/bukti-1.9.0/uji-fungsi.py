import json,asyncio,subprocess,time,sys
from shot import *
async def open_(b,s,c,q="",sw="block",vp=(844,390)):
    ctx=await b.new_context(viewport={"width":vp[0],"height":vp[1]},has_touch=True,is_mobile=True,device_scale_factor=1.5,service_workers=sw)
    await ctx.add_init_script(f"if(!localStorage.getItem('t.i')){{localStorage.setItem('kl.save',{json.dumps(json.dumps(s))});localStorage.setItem('kl.set',{json.dumps(json.dumps(c))});localStorage.setItem('t.i',1)}}")
    pg=await ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)));pg.on("console",lambda m:errs.append(m.text) if m.type=="error" else None)
    await pg.goto(f"http://127.0.0.1:4310/{q}");await pg.click("#c");await pg.wait_for_selector(".mini",timeout=60000);await pg.wait_for_timeout(2500)
    return ctx,pg,errs
POS="""(k)=>{const sc=window.kl,v=sc.cameras.main.worldView,z=sc.cameras.main.zoom;return sc.children.list.filter(o=>o.texture&&o.texture.key.startsWith(k)).map(o=>[o.x,o.y,(o.x-o.scrollFactorX*0-v.centerX),(o.y-v.centerY),o.scrollFactorX,v.centerX,v.centerY,sc.cameras.main.scrollX,z])}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        # parallax: geser pemain ke empat arah, bandingkan gerak layar terhadap tanah
        ctx,pg,errs=await open_(b,save(1400,1500,12),cfg(),"?debug=1")
        async def snap(k):return await pg.evaluate(POS,k)
        for nm,dx,dy in [("kanan",150,0),("kiri",-150,0),("bawah",0,150),("atas",0,-150)]:
            await pg.evaluate("()=>{const s=window.kl.s;s.x=1470;s.y=1400}");await pg.wait_for_timeout(1500)
            a=await snap("d4leaf");await pg.screenshot(path=f"after/p_{nm}_0.png")
            await pg.evaluate(f"()=>{{const s=window.kl.s;s.x+={dx};s.y+={dy}}}");await pg.wait_for_timeout(1500)
            c=await snap("d4leaf");await pg.screenshot(path=f"after/p_{nm}_1.png")
            i=min(range(len(a)),key=lambda i:abs(a[i][2])+abs(a[i][3]))
            cam=(c[i][5]-a[i][5],c[i][6]-a[i][6]);scr=(c[i][2]-a[i][2],c[i][3]-a[i][3]);ax=0 if dx else 1
            if cam[ax]: print("parallax",nm,"kamera",round(cam[ax]),"depan bergeser",round(scr[ax]),"rasio",round(-scr[ax]/cam[ax],2))
        print("debugshot err",errs[:3]);await pg.screenshot(path="after/10_debug.png");await ctx.close()
        # analog + save
        s=save(520,760,9,padi=2,teh=3,rel={"Bu Sri":40},inv={"cangkul":1,"b_padi":7})
        ctx,pg,errs=await open_(b,s,cfg(),"?debug=1")
        cdp=await ctx.new_cdp_session(pg)
        for x,y in [(150,200),(330,120)]:
            a=await pg.evaluate("[window.kl.s.x,window.kl.s.y]")
            T=lambda t,pts:cdp.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":pts})
            await T("touchStart",[{"x":x,"y":y}]);await T("touchMove",[{"x":x+40,"y":y+25}]);await pg.wait_for_timeout(700);await T("touchEnd",[])
            c=await pg.evaluate("[window.kl.s.x,window.kl.s.y]");print("analog",(x,y),"delta",[round(c[0]-a[0]),round(c[1]-a[1])])
        await pg.wait_for_timeout(4500)
        d=await pg.evaluate("JSON.parse(localStorage.getItem('kl.save'))")
        print("save",{k:d[k] for k in ["money","padi","teh","rel","inv","name","day"]})
        await pg.evaluate("document.fullscreenElement?document.exitFullscreen():0");await pg.wait_for_timeout(500);await pg.set_viewport_size({"width":390,"height":844});await pg.wait_for_timeout(700)
        print("portrait overlay",await pg.evaluate("getComputedStyle(document.getElementById('rotate')).display"));await ctx.close()
        # interior, hujan, pagi utara, offline
        ctx,pg,errs=await open_(b,save(240,362,7),cfg(),"?debug=1")
        await pg.keyboard.press("e");await pg.wait_for_timeout(1500);await pg.screenshot(path="after/08_interior.png");print("interior",await pg.evaluate("window.kl.room&&window.kl.room.id"),errs[:2])
        await pg.keyboard.down("s");await pg.wait_for_timeout(1500);await pg.keyboard.up("s");await pg.keyboard.press("e");await pg.wait_for_timeout(1000)
        print("keluar",await pg.evaluate("!window.kl.room"))
        await pg.evaluate("()=>{const g=window.kl;g.weather=2;g.weatherT=99}");await pg.wait_for_timeout(1500);await pg.screenshot(path="after/09_hujan.png");print("hujan",errs[:2]);await ctx.close()
        ctx,pg,errs=await open_(b,save(520,760,7),cfg(False,True));await pg.screenshot(path="after/11_webgl.png");print("webgl",errs[:3]);await ctx.close()
        ctx,pg,errs=await open_(b,save(520,760,7),cfg(),sw="allow")
        await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)");await pg.wait_for_timeout(1500);await ctx.set_offline(True);await pg.reload();await pg.click("#c");await pg.wait_for_selector(".mini",timeout=60000);print("offline ok",errs[:3]);await ctx.close()
        await b.close()
if __name__=="__main__":
  srv=subprocess.Popen(["python3","-m","http.server","4310","-d","new-dist","--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try:
      if "h" not in sys.argv: asyncio.run(main())
  finally: srv.kill()
async def horizon():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        ctx,pg,errs=await open_(b,save(1400,60,16.5),cfg(),"?debug=1")
        async def snap():return await pg.evaluate("()=>{const sc=window.kl,c=sc.cameras.main,L=k=>sc.children.list.find(o=>o.texture&&o.texture.key===k);return [c.worldView.y,...['far','mid','near'].map(k=>L(k).y)]}")
        a=await snap();await pg.screenshot(path="after/h_0.png")
        await pg.evaluate("window.kl.s.y=330");await pg.wait_for_timeout(1800);c=await snap();await pg.screenshot(path="after/h_1.png")
        print("horizon camY",round(a[0]),round(c[0]),"y far/mid/near",[round(x,1) for x in a[1:]],[round(x,1) for x in c[1:]]);await ctx.close();await b.close()
if __name__=="__main__":
  if __name__=="__main__":
  srv=subprocess.Popen(["python3","-m","http.server","4310","-d","new-dist","--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
  try: asyncio.run(horizon())
  finally: srv.kill()
