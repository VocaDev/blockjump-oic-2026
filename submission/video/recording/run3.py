import re, pathlib
from rec import Rec
B = "https://diplomark.onrender.com"
r = Rec("clips"); pg = r.page
pg.goto(B+"/", timeout=180000)
pg.get_by_role("button", name="EN", exact=True).first.click(); r.wait(400)
pg.goto(B+"/login"); r.wait(800)
r.start("h_employer_excel")
r.move(960, 400, 20); r.wait(300)
r.click(pg.get_by_role("button", name=re.compile("Employer.*checks lists", re.S)), 500, 1500)
pg.wait_for_url("**/employer**", timeout=60000); r.wait(1500)
r.move(700, 300, 25); r.wait(500)
pg.locator("input[type=file]").first.set_input_files("employer_list.xlsx"); r.wait(1500)
pg.screenshot(path="h_loaded.png")
r.click(pg.get_by_role("button", name=re.compile("Check documents", re.I)).first, 500, 800)
r.wait(6000)
pg.screenshot(path="h_result.png")
r.scroll(300, 1500); r.wait(2500)
r.stop()

pg.goto(B+"/login"); r.wait(500)
try: pg.get_by_role("button", name=re.compile("Sign out|Log out", re.I)).first.click()
except Exception: pass
pg.context.clear_cookies(); pg.goto(B+"/login"); r.wait(800)
r.start("g_suspended")
r.move(960, 400, 20); r.wait(300)
r.click(pg.get_by_role("button", name=re.compile("Suspended school")), 500, 2500)
pg.wait_for_url("**/issuer**", timeout=60000); r.wait(2500)
pg.screenshot(path="g_dash.png")
try:
    r.click(pg.get_by_role("link", name="Issue certificate").first, 500, 3000)
except Exception as e: print("noissue", e)
pg.screenshot(path="g_issue.png")
r.stop()
r.close()
