import re, pathlib
from rec import Rec
B = "https://diplomark.onrender.com"
code = pathlib.Path("code_A.txt").read_text().strip()
r = Rec("clips"); pg = r.page
pg.goto(B+"/", timeout=180000)
pg.get_by_role("button", name="EN", exact=True).first.click(); r.wait(400)
pg.goto(B+"/login"); r.wait(800)
r.start("d_employer_verify")
r.move(960, 400, 20); r.wait(400)
r.click(pg.get_by_role("button", name=re.compile("Employer.*checks lists", re.S)), 600, 1500)
pg.wait_for_url("**/employer**", timeout=60000); r.wait(1800)
pg.screenshot(path="e_employer.png")
r.click(pg.get_by_role("link", name=re.compile("Public verification")).first, 500, 1500)
pg.wait_for_url("**/v**", timeout=60000); r.wait(800)
box = pg.get_by_placeholder(re.compile("DPM", re.I)).first
r.type(box, code, 70)
pg.screenshot(path="e_v.png")
r.click(pg.get_by_role("button", name=re.compile("^(Check|Verify)")).first, 500, 1200)
pg.get_by_text(re.compile("Valid", re.I)).first.wait_for(timeout=60000); r.wait(2500)
pg.screenshot(path="e_verdict.png")
r.scroll(700, 3000); r.wait(1200)
pg.screenshot(path="e_verdict2.png")
adv = pg.get_by_text(re.compile("Advanced")).first
r.click(adv, 600, 1500)
r.scroll(300, 1500); r.wait(3500)
pg.screenshot(path="e_adv.png")
r.stop()

r.start("e_pdf_check")
r.scroll(-3000, 600); r.wait(500)
fi = pg.locator("input[type=file]").first
sec = pg.get_by_text(re.compile("Check the paper too", re.I)).first
sec.scroll_into_view_if_needed(); r.wait(900)
pg.screenshot(path="e_paper.png")
r.move(960, 600, 20); r.wait(500)
fi.set_input_files("cert_A.pdf"); r.wait(3200)
pg.screenshot(path="e_match.png")
rm = pg.get_by_role("button", name=re.compile("Remove file", re.I)).first
r.click(rm, 500, 1000)
fi = pg.locator("input[type=file]").first
fi.set_input_files("edited_A.pdf"); r.wait(3500)
pg.screenshot(path="e_edited.png")
r.stop()
r.close()
