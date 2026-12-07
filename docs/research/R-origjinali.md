# R-origjinali: evidence check (6 Dec 2026)
Marks: ✅ verified on the page | ⚠️ partly / secondary / my inference | ❌ not true or not found | ❓ not checked or blocked.
Quotes are ≤15 words. Non-English quotes are my translation of the idea, not verbatim.

## Part A: demand evidence

| # | Claim | Mark | Key fact |
|---|---|---|---|
| 1 | Doctor deepfake ad, Kosovo, ~25 Mar 2026 | ✅ | Date matches; the doctor is Albanian |
| 2 | Election fakes + AI detector | ✅ | Hive Moderation used, Nov 2025 |
| 3 | Albania video-call fraud EUR 100k | ✅ | 24 Aug 2026; amount and AI confirmed by police via media |
| 4 | Other scams with numbers | ⚠️ | Numbers exist for health fakes only; no fake-job data |
| 5 | Kosovo AI-labelling law / AI Act Art. 50 | ❌ / ✅ | No Kosovo rule; Art. 50 applies from 2 Aug 2026 |
| 6 | "Detectors 44-70 AUROC" | ✅ | DF26, arXiv, Sep 2026 (video, cross-dataset) |

**1. Fake doctor ad.** ✅
- Facebook ad used cardiologist Spiro Qirko and journalist Ilir Topi to sell "Hyper Caps"; both denied it. The doctor is from Albania, the ad targeted Kosovo.
- Kallxo Krypometër, 30 Mar 2026: Hive Moderation gave 96.4% AI/deepfake, verdict "False". Quote: "does not have a Marketing Authorization from the Kosovo Agency" (AIID summary of Kallxo).
- https://kallxo.com/krypometer/keqperdorimi-i-emrit-te-kardiologut-shqipetar-dhe-gazetarit-nga-shqiperia-per-te-shitur-ilace-per-hipertension/
- https://incidentdatabase.ai/cite/1452/ (incident date 25 Mar 2026)
- Same pattern, Dec 2025: fake RTK video with journalist Gëzim Bimbashi's image and voice. https://prishtinainsight.com/albanian-speaking-journalists-doctors-and-artists-targeted-in-ai-driven-health-scams-mag/

**2. Elections.** ✅ (detector named; it is Hive, not a Kosovo tool)
- Hibrid.info, 24 Nov 2025: Hive gave 99.9% ("Peja LIVE" video) and 95% ("Revista Ora"); also deepware.ai. Videos: fake expatriates "returning 28 Dec to vote for Kurti". https://hibrid.info/en/artificial-intelligence-video-claiming-that-migrants-will-arrive-on-December-28-to-vote-for-Albin-Kurti/
- Kallxo Krypometër, 27 Nov 2025: Hive plus WasitAi, no percentages. https://kallxo.com/krypometer/te-rreme-videot-e-fabrikuara-te-mergimtareve-duke-folur-per-zgjedhje/
- A second snap election followed (7 Jun 2026). Prishtina Insight, 2 Jun 2026: "dozens" of AI images and fake quotes hit all main parties; no detector named. https://prishtinainsight.com/ai-generated-disinformation-ahead-of-kosovos-snap-election-campaign-mag/

**3. Albania EUR 100k.** ✅
- Albanian Daily News, 24 Aug 2026: a 70-year-old exchange-office owner lost EUR 100,000 after a video call "from" businessman Bashkim Ulaj. Two men arrested, one wanted; investigators say the call was AI-made.
- Quote: "the person appearing in the video instructed the 70-year-old to hand over the money."
- https://albaniandailynews.com/news/three-suspects-target-exchange-owner-in-100-000-ai-video-call-scam-in-tirana
- Caveat ⚠️: one outlet, based on police and Albanian media; trial not held.

**4. Other cases.**
- ✅ Health fakes: Krypometër found 220+ medical-misinformation articles (Jan 2025 to Jan 2026), 83 (37%) AI-generated; supplement imports EUR 77m (2024) to EUR 86m (2025). Prishtina Insight, 28 Feb 2026 (same link as #1).
- ✅ Fake official notices: police, 28 Nov 2025: fake emails with file reference numbers in the name of Police, FBI, Cyber Agency. No counts. https://periskopi.com/en/2025/11/false-mails-behalf-institutions-police-announcements-calls-citizens
- ✅ Fake traffic-fine SMS "from Kosovo institutions", police warning 22 Jun 2026 (no counts). https://periskopi.com/en/2026/6/false-messages-returned-kosovo-police-appeal-caution (earlier one, 7 Jan 2026, seen only in search snippet ⚠️)
- ⚠️ Albania call centres (Europol/Eurojust, 17 Apr 2026): EUR 50m+ lost, 10 arrests. The Help Net article does not mention deepfakes; deepfakes of public figures are claimed only by Austrian outlets I saw in search snippets (mimikama, cio.de), not fetched. https://www.helpnetsecurity.com/2026/04/29/albania-fraud-call-centres-dismantled/
- ❌ Fake job ads in Kosovo/Albania: nothing found in 3 searches. Fake-celebrity investment ads aimed at Kosovo: nothing found.

**5. Law.**
- ❌ Kosovo: no AI-labelling or deepfake rule found. Prishtina Insight, 30 Mar 2026: the EU AI Act impact assessment is still a draft, "Deepfakes are not mentioned". https://prishtinainsight.com/kosovo-needs-to-align-media-and-ai-legislation-with-eu-standards-mag/
- ⚠️ 2026-2028 law programme: I saw only search excerpts, no AI bill; not fully read. https://kryeministri.rks-gov.net/wp-content/uploads/2026/02/Programi-i-Projekligjeve-per-vitet-2026-2028.pdf
- ⚠️ Albania: draft AI law (EU AI Act alignment) in consultation 29 May to 26 Jun 2026; labelling text not checked. https://www.bogalaw.com/pdf/Newsletter - The Draft Law On Artificial Intelligence in Albania.pdf
- ✅ EU AI Act Art. 50: generally applicable 2 Aug 2026. Only the Art. 50(2) machine-readable marking for systems already on the market moved to 2 Dec 2026 (AI Omnibus). Goodwin, 3 Aug 2026: "became generally applicable". https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force
- Both dates have now passed. EU law does not bind Kosovo; no Kosovo duty for publishers to label.

**6. Detector accuracy.** ✅
- DF26 "We Cannot Tell Fake From Real Anymore", arXiv 2609.07369 (v1 7 Sep 2026, v2 19 Nov 2026), Table 5: nine detectors trained on FF++, video-level AUROC on DF26 = 44.0 (Effort) to 69.7 (GenD-PE). Abstract: "close to random chance". https://arxiv.org/abs/2609.07369
- Images: arXiv 2602.07814 (Feb 2026, v2 Oct 2026): best detector 75.0% mean accuracy, worst 37.5%; Flux, Firefly v4, Midjourney v7 images: 18-30% average accuracy. https://arxiv.org/abs/2602.07814
- Older: Deepfake-Eval-2024 (arXiv 2503.02857): open-source AUC drops about 50% video, 48% audio, 45% image on in-the-wild fakes.
- Honest caveat: the 44-70 range is cross-dataset, FF++-trained, video only. Commercial Hive scored 95-99.9% on the Kosovo fakes above, so detectors work on cheap fakes. Say "unreliable on new generators", not "useless".

## Part B: "isn't C2PA already this?"

**7. C2PA status.**

| Item | Mark | Finding |
|---|---|---|
| Who signs | ✅ | Cameras (Leica, Sony, Canon; Nikon suspended), Pixel, Samsung, Adobe, OpenAI, Google (Wikipedia, 2026) |
| Meta / TikTok / LinkedIn | ⚠️ | Label from C2PA/IPTC; Instagram reads IPTC not C2PA; LinkedIn reads C2PA (IPTC, 18 Mar 2026) |
| Platforms strip? | ✅ | Washington Post test (Oct 2025): none of 8 apps kept the credentials |
| WhatsApp / Telegram / Viber | ❓ | No direct test found. WhatsApp photo mode recompresses and strips EXIF (vendor blog) |
| Soft binding in spec | ✅ | Soft Binding API in spec 2.1 to 2.4 |
| Public lookup live | ⚠️ | Adobe only; needs API key |

- Signers and stripping: https://en.wikipedia.org/wiki/Content_Credentials (Sept 2026 study: Instagram, TikTok, X, YouTube "commonly stripped" signals after upload; secondary).
- Platform reading: https://iptc.org/news/ai-disclosure-on-social-media-a-work-in-progress/
- Washington Post test (Oct 2025, Sora clip posted to 8 platforms): confirmed only via Wikipedia ("none preserved the manifest") and search summaries; original article not fetched ⚠️. Re-test of other platforms not found.
- WhatsApp inference: https://fast.io/resources/whatsapp-telegram-signal-photo-metadata-preservation/ (vendor blog, treat as weak).
- Newsroom side: Princeton CITP "Holding the Line", 30 Jul 2026: many CMS drop C2PA data, "many social platforms strip this metadata too". https://www.niemanlab.org/2026/07/ai-authentication-tools-are-built-without-proper-journalist-input-new-report-finds/
- Soft binding: spec describes recovering a manifest with a watermark or fingerprint via `/matches/byBinding`; algorithm list on GitHub. https://spec.c2pa.org/specifications/specifications/2.4/softbinding/Decoupled.html
- Adobe's service: `/matches/byContent`, TrustMark watermark plus "Dense" fingerprint, key "from your Adobe/CAI contact". https://developer.adobe.com/cai-soft-binding-api
- Adobe docs say Inspect can recover credentials from the Adobe cloud on a visual match even if stripped (vendor claim, not tested) ⚠️. https://helpx.adobe.com/ae_en/creative-cloud/help/cai/use-content-credentials.html (page returned 403 to me; text from search result)
- 2.3 (Feb 2026) added live video; 6,000+ members/affiliates "live applications". https://c2pa.org/the-c2pa-launches-content-credentials-2-3-and-celebrates-5-years-of-impact-across-the-digital-ecosystem/
- Benchmark of soft bindings (arXiv 2610.04151, 2 Oct 2026): best open fingerprint (DINOv2) matched 65.0% of transformed copies at 1e-7 false-match rate; best non-commercial 75.5%; watermark+fingerprint together 69%. https://arxiv.org/abs/2610.04151

**8. Existing "was this published by the claimed source?" products.**

| Product | Mark | What it does | Gap vs Origjinali |
|---|---|---|---|
| Adobe Content Authenticity + Inspect | ✅/⚠️ | Registry + watermark/fingerprint lookup | Adobe-cloud only, creators, no "never published" answer |
| Google SynthID Detector (public 7 Oct 2026) | ✅ | Checks Google/OpenAI/Nvidia/Kakao watermarks | Answers "AI-made?", not "who published" |
| Imatag / AFP | ⚠️ | Invisible watermark to track photo use | Internal copyright tracking, no public check found |
| Numbers Protocol + Starling Lab | ⚠️ | Capture-time provenance, on-chain; Reuters pilot | Vendor pages only |
| Truepic | ❓ | Nothing useful found | n/a |

- Adobe extension and Inspect: https://chromewebstore.google.com/detail/adobe-content-authenticit/dmfbmenkapmaoldfgacgkoaoiblkimel
- SynthID: login needed, ~10 scans/day, "won't break down which exactly parts of an image were edited". https://www.androidheadlines.com/2026/10/google-unlocks-synthid-site-spot-ai-fakes.html
- Imatag: https://persportaal.anp.nl/artikel/CSN-190522032/afp-selects-imatag-to-track-the-uses-of-its-photographs. Numbers: https://numbersprotocol.io/solutions/provenance
- Broadcasters (search snippets only ⚠️): France TV signs news with C2PA, EBU News Pilot signs images, Suspilne (Ukraine) beta verification Jul 2026 (page 403). https://corp.suspilne.media/en/top-stories/69132-suspilne-ukraine-launches-beta-version-of-c2pa-content-authenticity-verification-technology/
- Balkans: ❌ no live publisher registry found. Only a Thomson Foundation workshop (undated) where journalists from Kosovo, North Macedonia and Serbia tried ProofMode and Photoshop credentials; one said "I still do not know if this photo was manipulated". https://www.thomsonfoundation.org/latest/disarming-disinformation-piloting-new-proof-technology

**9. Perceptual hashing robustness.**
- ⚠️ PDQ vs JPEG recompression: robust (0% attack-success at all thresholds, 1,000 ImageNet images). Resizing: robust at the suggested threshold only. Cropping: "not robust" (cited from earlier work, not retested). Madden et al., arXiv 2406.00918v2, 5 Dec 2024. https://arxiv.org/html/2406.00918v2
- PDQ repo: suggested match distance ≤31 of 256 bits; no rotation invariance guarantee. https://github.com/facebook/ThreatExchange/blob/main/pdq/README.md
- ❓ WhatsApp-specific: no study found. Inference: WhatsApp = resize plus JPEG re-encode, which PDQ/pHash tolerate; screenshots, crops, overlays, flips are the weak spot. Test it ourselves on 20 files.
- ❓ TMK+PDQF video: AFP-linked evaluation exists (arXiv 1912.07745) but gave no robustness numbers on the page I read.
- Better fingerprints exist (DINOv2/ISCC), see the benchmark under #7.

## 10. Verdict

**Gap real? Yes, narrowly.**
- Kosovo publishers (RTK, KQZ, Kallxo, police, ministries) have no way to let a citizen check a file: C2PA credentials are stripped by the platforms (#7), and the only public soft-binding lookup is Adobe's, behind a key. No Kosovo/Albania publisher registry found (#8).
- Demand is concrete: Hive-checked fakes in two elections and a doctor ad (#1, #2), a EUR 100k Albania case (#3). But most victims were people or media brands, and I found no law forcing publishers to act (#5).

**New vs C2PA, in 2 lines:**
- C2PA proves "this file carries a signature"; it breaks when the file is re-encoded and can never say "X never published this". Origjinali is a publisher-side registry: register at publish time, answer from the hash plus fingerprint, so it survives WhatsApp and gives a clear ❌.
- Best positioning: complement, not rival. Run Origjinali as a C2PA Soft Binding resolver (`/matches/byBinding`) and store manifest IDs, so a C2PA tool can ask us when metadata is gone.

**3 strongest remaining objections:**
1. "Fingerprints break on crops/screenshots." Partly true (#9). Answer: use pHash/PDQ plus a DINOv2-class fingerprint (65-75% of heavy edits matched in the benchmark), and always say "no match = unknown", never "fake". The "never published by X" answer is only valid for publishers who registered.
2. "Cold start: fakers target people who never register." Answer: start with 5 to 10 institutional publishers plus Kallxo/Hibrid as verifiers; the fake RTK/Bimbashi and fake-police-email cases are all brand impersonation. Individuals (doctors) join through their institution. Unproven: no publisher interviewed yet.
3. "Why blockchain, why trust the registry? Anyone can register a stolen video first." Answer: the chain only gives a tamper-proof timestamp and versioning; trust comes from verified publisher identity (domain plus signed onboarding, like the IPTC verified-publisher list). Needs a clear dispute process.
- Also expect: "Hive/SynthID already detect fakes free" (#8). Answer: detectors say "AI-made?", we say "published by X?"; they miss real-but-misattributed or edited-real media, and score 44-70 AUROC on new video fakes (#6).
