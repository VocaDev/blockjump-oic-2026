import re
from rec import Rec
B = "https://diplomark.onrender.com"
r = Rec("clips"); pg = r.page
pg.goto(B+"/", timeout=180000)
pg.get_by_role("button", name="EN", exact=True).first.click(); r.wait(400)

# c2: certificate page -> Explorer -> contract page -> creation transaction (the write)
pg.goto(B+"/login"); pg.get_by_role("button", name=re.compile("School or course")).click()
pg.wait_for_url("**/issuer**", timeout=60000); r.wait(500)
pg.goto(B+"/issuer/certs/DPM-B4ZN-W2Q6"); r.wait(1500)
pg.get_by_text(re.compile("Advanced \\(for auditors\\)")).first.click(); r.wait(800)
r.start("c2_explorer_tx")
r.move(1500, 500, 20); r.wait(700)
exp = pg.get_by_role("link", name=re.compile("Explorer")).first
r.click(exp, 600, 100)
href = exp.get_attribute("href")
pg.goto(href, timeout=90000); pg.wait_for_load_state("load"); r.wait(3000)
tx = pg.locator("a[href*='/tx/0x3ef5ed']").first
tx.wait_for(timeout=30000)
r.highlight(tx, 1500)
r.click(tx, 400, 100)
pg.wait_for_load_state("load"); r.wait(3500)
pg.screenshot(path="c2_tx.png")
try:
    r.highlight(pg.get_by_text("Success").first, 1800)
except Exception as e: print("hl", e)
r.scroll(250, 1200); r.wait(1800)
r.stop()

# e2: really changed byte, same size
pg.goto(B+"/v/DPM-B4ZN-W2Q6"); pg.get_by_text(re.compile("Valid")).first.wait_for(timeout=60000); r.wait(800)
r.start("e2_changed_byte")
sec = pg.get_by_text(re.compile("Check the paper too", re.I)).first
sec.scroll_into_view_if_needed(); r.wait(900)
r.move(1000, 650, 20); r.wait(700)
pg.locator("input[type=file]").first.set_input_files("changed_A.pdf"); r.wait(1500)
pg.get_by_text(re.compile("Not the original file", re.I)).first.wait_for(timeout=30000)
pg.evaluate("scrollTo(0,0)"); r.wait(3500)
pg.screenshot(path="e2_red.png")
r.stop()

# g2: suspended school, seeded before/after
r.start("g2_suspension")
pg.goto(B+"/v/DPM-B7YV-XC3F"); pg.get_by_text(re.compile("Issuer today", re.I)).first.wait_for(timeout=60000); r.wait(1200)
r.highlight(pg.get_by_text(re.compile("Issuer today")).first, 1800)
blk = pg.get_by_text(re.compile("chain 127823")).first
r.highlight(blk, 1800)
pg.goto(B+"/v/DPM-8FRR-5QYM"); pg.get_by_text(re.compile("School was suspended when this was recorded")).first.wait_for(timeout=60000); r.wait(1500)
r.highlight(pg.get_by_text(re.compile("School was suspended when this was recorded")).first, 1800)
r.highlight(pg.get_by_text(re.compile("chain 127823")).first, 1800)
r.stop()

# h2: Excel, long result
pg.goto(B+"/login"); pg.get_by_role("button", name=re.compile("Employer.*checks lists", re.S)).click()
pg.wait_for_url("**/employer**", timeout=60000); r.wait(1500)
r.start("h2_excel")
r.move(700, 300, 25); r.wait(400)
pg.locator("input[type=file]").first.set_input_files("employer_list.xlsx"); r.wait(1200)
r.click(pg.get_by_role("button", name=re.compile("Check documents", re.I)).first, 400, 600)
pg.get_by_text(re.compile("5 rows")).first.wait_for(timeout=60000); r.wait(2500)
r.scroll(420, 1200); r.wait(7000)
r.stop()
r.close()
