import json,sys,asyncio,subprocess,time
from playwright.async_api import async_playwright
def save(x,y,h,**k): return dict(name="Budi",shirt="#f4f1e8",pants="#2d3a55",money=50000,x=x,y=y,minutes=int(h*60),guide=1,day=1,**k)
def cfg(eco=False,gl=False): return dict(quality=0 if eco else 2,eco=eco,particles=True,sound=False,fps=True,gl=gl)
async def run(port,out,shots,fps=False):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for name,s,c in shots:
            ctx=await b.new_context(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=1.5,service_workers="block")
            await ctx.add_init_script(f"if(!sessionStorage.i){{localStorage.setItem('kl.save',{json.dumps(json.dumps(s))});localStorage.setItem('kl.set',{json.dumps(json.dumps(c))});sessionStorage.i=1}}")
            pg=await ctx.new_page();errs=[]
            pg.on("pageerror",lambda e:errs.append(str(e)));pg.on("console",lambda m:errs.append(m.text) if m.type=="error" else None)
            await pg.goto(f"http://127.0.0.1:{port}/");await pg.click("#c",timeout=20000);await pg.wait_for_selector(".mini",timeout=60000);await pg.wait_for_timeout(3500)
            if fps:
                v=[]
                for i in range(6):
                    await pg.wait_for_timeout(1100);v.append(await pg.inner_text("#fps"))
                print(name,v,errs)
            else:
                await pg.screenshot(path=f"{out}/{name}.png");print(name,errs[:3])
            await ctx.close()
        await b.close()
S=[("01_permukiman_pagi",save(520,470,6.6),cfg()),("02_sawah_siang",save(360,1400,11),cfg()),("03_sungai_sore",save(1900,900,16.5),cfg()),("04_utara_sore",save(1400,110,16.5),cfg()),("05_kolam_pagi",save(3000,1420,7.2),cfg()),("06_malam",save(520,760,21),cfg()),("07_hemat",save(360,1400,7),cfg(True))]
if __name__=="__main__":
    port=int(sys.argv[1]);dist=sys.argv[2];out=sys.argv[3];fps=len(sys.argv)>4
    srv=subprocess.Popen(["python3","-m","http.server",str(port),"-d",dist,"--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    import os;os.makedirs(out,exist_ok=True)
    try: asyncio.run(run(port,out,[s for s in S if s[0][:2] in("01","02","03")] if fps else S,fps))
    finally: srv.kill()
