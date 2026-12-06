import json, os

cum = {2021: 39247.05, 2022: 40357.58, 2023: 42633.13, 2024: 45886.51, 2025: 50037.82, 2026: 56094.84}
def cagr(a, b, n): return ((b / a) ** (1 / n) - 1) * 100
c5 = cagr(cum[2021], cum[2026], 5)
c3 = cagr(cum[2023], cum[2026], 3)
c1 = cagr(cum[2025], cum[2026], 1)
print(round(c5,1), round(c3,1), round(c1,1))

entry = {
  "slug": "wind-turbine-india",
  "title": "Wind Turbine",
  "sector": "Renewable energy equipment",
  "scope": "INDIA",
  "analysis_date": "2026-12-06",
  "universe": "INDIA — NSE / BSE listed",
  "interest": "Investment research",
  "depth": "Breadth-first Phase 1",
  "summary": "India's onshore wind-turbine industry added a record 6.05 GW in FY2025-26 and reached 59.5 GW cumulative by 31 October 2026, against a 100 GW-by-2030 target that needs 10-15 GW a year. Structurally it is a two-tier industry: towers and blades (~45-48% of turbine cost) are made in India, while the nacelle internals that carry the technology — gearboxes, castings, power electronics (~60% imported in FY25), generators (~40%), bearings (~90%) and large forgings (~100%) — are still largely imported. Domestic OEMs (Suzlon, Inox Wind) took 49% of FY26 installations and the two listed OEMs now hold order books of about 6.4 GW and 4.4 GW, but the ALMM (Wind Turbine Components) mandate from July 2025 is what turns that import gap into a captive market.",
  "metrics": [
    {"val": "6.05 GW", "label": "FY26 wind added", "tone": "gold",
     "sub": "Record annual addition, +46% y-o-y; 59.5 GW cumulative as of 31 Oct 2026",
     "bullets": [
       "MNRE/Lok Sabha: 6,057 MW added in FY2025-26 against 4,151 MW in FY2024-25 and 3,253 MW in FY2023-24; cumulative 59,529.67 MW as on 31.10.2026.",
       "Generation from wind was 106 billion units in FY2025-26, up from 83 BU in each of the two prior years.",
       "About 4.5 GW (~75%) of the FY26 addition came from C&I, captive and third-party sale, not utility auctions — the demand base is now corporate, not SECI-only.",
       "Scope: utility-scale grid-connected wind capacity reported by MNRE; hybrid projects are counted under wind where the wind component is separately reported."
     ]},
    {"val": "Rs 3.78/kWh", "label": "L1 wind tariff, Jul 2026", "tone": "default",
     "sub": "SECI Tranche-XX, 2 GW tendered, 1,495 MW awarded; most capacity cleared at Rs 3.85",
     "bullets": [
       "SECI's 2,000 MW ISTS wind e-reverse auction on 15.07.2026 cleared at Rs 3.78/kWh (Gentari, 200 MW) with 11 winners at Rs 3.85/kWh; 505 MW of the 2,000 MW went unawarded.",
       "This is above the Rs 3.67-3.69/kWh range of the previous SECI wind tranche — the first tariff reversal in the current cycle.",
       "Scope: ISTS-connected, build-own-operate wind with 25-year PPAs; excludes state-level and C&I tariffs, which are structured differently."
     ]},
    {"val": "~50%", "label": "System-level localisation", "tone": "high",
     "sub": "Assembly localisation ~70%; import dependence runs from 40% to 100% on nacelle internals",
     "bullets": [
       "IWTMA (Jul 2026): assembly-level localisation ~70%, system-level ~50%, the gap sitting in converters, generators and specialty castings.",
       "CIIE/MNRE white paper (FY25 procurement): gearboxes, castings and power electronics ~60% imported; generators ~40%; bearings ~90%; forgings ~100%.",
       "PIB states 70-80% indigenisation across key components — a component-weighted average, not a cost-weighted one, which is why it reads higher than the system-level figure."
     ]},
    {"val": "24 GW", "label": "WTG capacity vs ~7-8 GW demand", "tone": "default",
     "sub": "Nacelle and hub capacity rose from 18 GW to 24 GW in FY26; blade capacity ~15 GW",
     "bullets": [
       "PIB (Apr 2026): wind turbine (nacelle and hub) manufacturing capacity rose to 24 GW from 18 GW; Lok Sabha (2026) puts WTG capacity at ~20,000 MW against domestic demand of 7-8 GW a year.",
       "CIIE: 10-30 GW of component capacity across the chain with 20-50% utilisation in FY24 — the binding constraint is order flow and cost, not installed capacity.",
       "Two exceptions where capacity itself binds: special bearings and large open-die forgings."
     ]},
    {"val": "49 / 33 / 13", "label": "FY26 OEM share, %: domestic / Chinese / European",
     "sub": "Domestic OEMs (Suzlon + Inox) 49%, Chinese (Envision + Sany) 33%, European (SGRE + Vestas) 13%, GE 5%",
     "bullets": [
       "Domestic share of annual installations rose from 31% in FY24 to 49% in FY26; Chinese OEMs from 29% to 33%; European from 30% to 13%.",
       "Cumulative installed base is still Suzlon-led at an estimated 38-40%, with European OEMs at 25-28%.",
       "Chinese turbines land 10-15% cheaper than Indian-built ones, which is the competitive fact behind the ALMM component mandate."
     ]},
    {"val": "7.4%", "label": "5-year CAGR, installed capacity", "tone": "default",
     "sub": "Volume CAGR FY21-FY26; value CAGR not separable because per-MW prices fell",
     "bullets": [
       "Installed wind capacity grew from 39,247 MW (31.03.2021) to 56,095 MW (31.03.2026) — 7.4% volume CAGR; 3-year 9.6%; last year 12.1%.",
       "Addition volumes: 1,111 MW FY22, 2,276 FY23, 3,253 FY24, 4,151 FY25, 6,057 FY26 — the flow, not the stock, is what re-rated.",
       "Value CAGR is not computed: turbine prices per MW fell over the period (Rs 3.8-5.2 crore/MW for domestic-content machines in FY25), so nominal value grew slower than MW. Annual project capex at 6.05 GW x Rs 6-8 crore/MW is roughly Rs 36,000-48,000 crore [CALCULATED]."
     ]}
  ],
  "digest": [
    {"h": "Snapshot",
     "text": "India builds the shell of a wind turbine and imports much of its brain. Towers and blades are Indian; gearboxes, large castings, forgings, bearings and power electronics are not. 6.05 GW was added in FY26 — a record — and 28 GW sits under implementation, but the 100 GW-by-2030 target needs 10-15 GW a year against 6 GW delivered."},
    {"h": "Bottlenecks", "bullets": [
      "Large castings and forgings — no dedicated large open-die forging line for main shafts above 2.5 MW; castings ~60% imported (years to replace, capital-gated).",
      "Special bearings — main, pitch and yaw ~90% imported; qualification takes 2-4 years and ALMM-WTC listing now gates installation (years).",
      "Rare-earth magnets — no integrated NdFeB chain in India; magnet-light DFIG drivetrains are the hedge, direct-drive is the exposure (structural).",
      "Grid evacuation, land and PSA signing — 28 GW under implementation is an execution queue, not a demand problem (months to years).",
      "Platform transition to 4-5 MW — legacy 3-4 MW Indian design base against a global 4 MW+ standard; re-certification and new tooling per platform (18-30 months)."
    ]},
    {"h": "Value pools", "bullets": [
      "The OEM keeps the largest pool (~30% of industry operating profit): Suzlon earned 18.1% EBITDA and 34% ROCE in FY26, Inox Wind 20.3% operating margin on 11% ROCE.",
      "O&M is the best-quality pool — Inox Green earned Rs 210 crore EBITDA on Rs 281 crore revenue (FY26) on multi-year contracts over a 10.3 GW wind fleet; Suzlon services 16.5 GW.",
      "Imported content leaks the most value: gearboxes, bearings, forgings, castings and converters together take roughly 20% of operating profit offshore.",
      "Domestic structural work (towers, blades) is a thin, commodity-linked pool — 20-30% costlier than Chinese imports before duty, with no pricing power.",
      "The localisation prize is the ALMM-WTC-mandated five components (blade, tower, gearbox, generator, special bearings) — 65-70% of turbine cost, now gated on Indian-listed suppliers.",
      "EPC, crane and evacuation work is growing fast but competes on price; Sanghvi Movers carries a Rs 1,860 crore order book with ~15% spill risk from monsoon and site clearance."
    ]},
    {"h": "Process & equipment", "bullets": [
      "Blade: glass/carbon layup, infusion, bonding, root machining, static and fatigue blade tests.",
      "Tower: steel plate cutting, rolling, longitudinal and circumferential welding, flange machining, galvanising — 126,000 MTPA new tubular capacity at Karamtara.",
      "Nacelle: large casting and ring forging, gear cutting and heat treatment, generator winding, converter assembly, nacelle integration and hub assembly.",
      "Testing: type certification and load measurement, power-curve verification, NDT of welds and castings, grid-compliance tests."
    ]},
    {"h": "Market & growth", "bullets": [
      "Volume: installed capacity 39,247 MW (FY21) to 56,095 MW (FY26) — 7.4% 5-year CAGR, 9.6% 3-year, 12.1% last year [CALCULATED from MNRE cumulative series].",
      "Value: not separable as a nominal CAGR — per-MW turbine prices fell while volumes rose; annual project capex is Rs 36,000-48,000 crore at Rs 6-8 crore/MW [CALCULATED].",
      "Flow growth is the real story: annual additions went 1.1, 2.3, 3.3, 4.2, 6.1 GW across FY22-FY26.",
      "Demand mix shifted to C&I/captive (~75% of FY26 additions), which is less auction-dependent but more credit-sensitive."
    ]},
    {"h": "Watch items", "bullets": [
      "SECI Tranche-XX awarded only 1,495 MW of 2,000 MW at Rs 3.78-3.85/kWh — watch whether the tariff reversal persists into FY27 tenders.",
      "Suzlon S175 (5 MW) deliveries begin end-CY2026; Inox 4.45 MW commercial launch targeted within CY2026 pending ALMM certification.",
      "ALMM-WTC inspection rounds — which suppliers get listed decides who can sell into India from FY27.",
      "Offshore: 500 MW Gujarat VGF tender drew no bids and ONGC/NTPC have been asked to develop on nomination; no offshore capacity exists."
    ]},
    {"h": "Coverage gaps", "bullets": [
      "No listed Indian pure-play in blades, gearboxes, pitch/yaw bearings, converters, magnets, composites, wind-specific machinery or blade recycling.",
      "Nearest listed proxies: SKF India / Schaeffler India / Timken India for bearings, Karamtara for towers, TD Power and CG Power for generators.",
      "Outside-universe context: Envision, Sany, Siemens Gamesa, Vestas, GE Vernova (OEMs); Winergy/Flender, ZF, Bosch Rexroth (gearboxes); LM Wind Power, TPI (blades)."
    ]}
  ],
  "diagram": """graph LR
  L0["Wind turbine generator (India)<br/>6.05 GW added FY26 · 59.5 GW installed"]
  L0 --> A["Rotor & blades<br/>~22% of turbine cost"]
  L0 --> B["Drivetrain<br/>main shaft · gearbox · generator"]
  L0 --> C["Nacelle structure<br/>castings · hub · main frame"]
  L0 --> D["Tower & foundation<br/>~26% of turbine cost"]
  L0 --> E["Electricals<br/>converter · transformer · cables"]
  L0 --> F["Control & SCADA"]
  L0 --> G["BoP · EPC · cranes"]
  L0 --> H["O&M & aftermarket"]
  L0 --> I["Grid evacuation"]
  A --> A1["Glass & carbon fibre<br/>balsa / PET core · epoxy"]
  B --> B1["Gearbox<br/>~60% imported"]
  B --> B2["Generator<br/>~40% imported"]
  B --> B3["Special bearings<br/>~90% imported"]
  C --> C1["Large castings<br/>~60% imported"]
  C --> C2["Large forgings<br/>~100% imported"]
  D --> D1["Steel plate · flanges<br/>domestic"]
  E --> E1["Power electronics<br/>~60% imported"]
  B2 --> M["NdFeB magnets<br/>fully imported"]
  L0 --> J["Certification<br/>ALMM-Wind · ALMM-WTC"]
  classDef hot fill:#fde2e2,stroke:#b91c1c,color:#111;
  class B1,B3,C1,C2,E1,M hot;
""",
  "ladder": [
    {"tier": "Raw material", "body": "**Steel plate and sections**, ductile iron and steel scrap for castings, alloy steel billets for forgings, glass fibre and carbon pultrusion, balsa and PET foam, epoxy and adhesive resins, copper, electrical steel, rare-earth oxides for magnets.", "suppliers": "SAIL, JSW Steel, foundry scrap market; glass fibre and carbon from Owens Corning/3B (unlisted India) and imported carbon; rare earths from China"},
    {"tier": "Refining & processing", "body": "**Plate rolling and heat treatment, ring rolling, gear cutting, winding of generator cores, laminate infusion, galvanising.**", "suppliers": "SE Forge (Suzlon), Nelcast, L&T, Ramkrishna Forgings, Bharat Forge, Karamtara"},
    {"tier": "Component (Tier 2-3)", "body": "**Blades, towers, gearboxes, generators, main/pitch/yaw bearings, converters, transformers, cables, yaw and pitch drives.** The five ALMM-WTC components carry 65-70% of turbine cost.", "suppliers": "Suzlon in-house, Inox Wind in-house, SKF India, Schaeffler India, Timken India, TD Power, CG Power, Polycab, KEI"},
    {"tier": "Sub-assembly", "body": "**Nacelle integration, hub assembly, blade-root bolting, tower section assembly.**", "suppliers": "Suzlon, Inox Wind; Envision and Sany India plants"},
    {"tier": "System / OEM (Tier 1)", "body": "**Type-certified WTG platform sold per MW** with warranty, availability guarantee and O&M. ALMM (Wind) listing is the licence to sell.", "suppliers": "Suzlon 49% with Inox of FY26 additions; Envision, Sany, Siemens Gamesa, Vestas, GE Vernova"},
    {"tier": "Project / EPC", "body": "**Land, foundations, crane erection, internal evacuation, pooling substation, commissioning.** Project capex Rs 6-8 crore/MW onshore.", "suppliers": "Sanghvi Movers, Suzlon EPC, Inox Wind turnkey, L&T, OEM EPC arms"},
    {"tier": "Grid & offtake", "body": "**ISTS/STU connectivity, EHV lines, PPA/PSA.** 28 GW under implementation; C&I and captive take ~75% of new capacity.", "suppliers": "Power Grid, KEC, Skipper, state transcos; offtakers NTPC Green, JSW Energy, Adani Green, Torrent, CESC, NLC"},
    {"tier": "Aftermarket", "body": "**O&M, spares, retrofits, life extension, repowering.** 25.4 GW of sub-2 MW turbines is the repowering pool under the 2023 policy.", "suppliers": "Suzlon (16.5 GW base), Inox Green (10.3 GW wind), OEM service arms"}
  ],
  "nodes": [
    {"id": "wtg", "name": "Wind turbine generator (WTG) — India assembly", "level": 0, "priority": "high", "bottleneck": False,
     "fn": "Type-certified turbine platform sold per MW with warranty and availability guarantee; nacelle and hub must be assembled in India for ALMM (Wind) listing.",
     "importDep": "Low at assembly level; nacelle internals partly imported",
     "concentration": "5-6 active OEM groups; domestic top-2 = 49% of FY26 additions",
     "companies": [
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "direct",
        "metrics": "FY26 revenue Rs 16,679 cr (+54%), EBITDA 18.1%, PAT Rs 3,163 cr; 2,456 MW delivered; order book 6.4 GW (Aug 2026); capacity 4,500 MW; ROCE 34%",
        "evidence": "Suzlon Q4 FY26 results release and investor presentation, 25 May 2026; Screener peer table, 4 Dec 2026"},
       {"name": "Inox Wind", "ticker": "NSE/BSE: INOXWIND", "exposure": "direct",
        "metrics": "FY26 revenue Rs 4,397 cr (+24%), EBITDA Rs 1,232 cr (25.5% incl. other income); 2.5 GW capacity across 5 plants; order book ~4.4 GW (Jul 2026); ROCE 9.8%, FCF -Rs 1,247 cr",
        "evidence": "Inox Wind Q4 FY26 results presentation, 29 May 2026; annual report FY26; Alphave financials, 4 Dec 2026"}
     ]},
    {"id": "blade", "name": "Blades", "level": 1, "priority": "high", "bottleneck": False,
     "fn": "Aerodynamic rotor blades, 145-175 m rotor diameters on current Indian platforms; ~22% of turbine cost.",
     "importDep": "Blades made in India; carbon pultrusion, balsa and core foam fully imported",
     "concentration": "Captive inside OEMs; no independent listed blade maker in India",
     "companies": [
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "indirect",
        "metrics": "In-house blade plants; blades for S144 and S175 platforms",
        "evidence": "Suzlon FY26 annual report sourcing table; Anand Rathi sourcing note, Jul 2025"},
       {"name": "Inox Wind", "ticker": "NSE/BSE: INOXWIND", "exposure": "indirect",
        "metrics": "In-house blades; blade capacity being expanded for the 4.X MW platform",
        "evidence": "Inox Wind Q1 FY27 presentation and FY26 annual report"}
     ]},
    {"id": "gearbox", "name": "Gearbox", "level": 1, "priority": "high", "bottleneck": True,
     "fn": "Steps rotor speed to generator speed; the single most expensive nacelle internal at ~12% of turbine cost.",
     "importDep": "~60% of gearbox demand imported in FY25",
     "concentration": "Global oligopoly — Winergy/Flender, ZF Wind Power, Bosch Rexroth; Suzlon manufactures in-house",
     "companies": [
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "indirect",
        "metrics": "In-house gearboxes via SE Forge, with legacy Winergy/ZF support; housings and castings from SE Forge, Bhaskar Steel, Premier",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025; MNRE/NITI wind manufacturing report"}
     ]},
    {"id": "generator", "name": "Generator (DFIG / PMSG)", "level": 1, "priority": "high", "bottleneck": False,
     "fn": "Converts rotor torque to electrical power; Indian platforms are dominated by DFIG, which avoids permanent magnets.",
     "importDep": "~40% of generator demand imported in FY25",
     "concentration": "OEM-captive plus CG Power, Siemens and SE Electricals for Indian OEMs",
     "companies": [
       {"name": "TD Power Systems", "ticker": "NSE/BSE: TDPOWERSYS", "exposure": "supplier",
        "metrics": "Generator maker listing wind among its turbine-generator applications; FY26 order book Rs 1,973 cr, 80% of inflow from exports — wind is a minor slice",
        "evidence": "TD Power Systems investor presentation, 14 May 2026 (product list and order book)"},
       {"name": "CG Power & Industrial Solutions", "ticker": "NSE/BSE: CGPOWER", "exposure": "supplier",
        "metrics": "Named as a generator source for Indian WTG OEMs in trade research; no wind-specific segment disclosure",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025 — attribution estimated, not company-reported"}
     ]},
    {"id": "main-bearing", "name": "Main bearings", "level": 1, "priority": "high", "bottleneck": True,
     "fn": "Carries rotor loads into the main frame; bearing failure is the single largest cause of wind-turbine downtime.",
     "importDep": "~90% of bearings imported in FY25; main bearings partly localised",
     "concentration": "Schaeffler, SKF, Timken plus Chinese slewing makers",
     "companies": [
       {"name": "SKF India", "ticker": "NSE/BSE: SKFINDIA", "exposure": "direct",
        "metrics": "Wind grew over 40% in H1 FY27 and reached 16% of OE sales mix — its highest ever; ~55% of products still imported; new CRB line at Ahmedabad",
        "evidence": "SKF India H1 FY27 management commentary, reported 1 Dec 2026"},
       {"name": "Schaeffler India", "ticker": "NSE/BSE: SCHAEFFLER", "exposure": "supplier",
        "metrics": "Wind bearing programmes for rotor shaft and gearbox; supplies both local and imported plants",
        "evidence": "Schaeffler India wind sector page; Anand Rathi sourcing note, Jul 2025"},
       {"name": "Timken India", "ticker": "NSE/BSE: TIMKEN", "exposure": "supplier",
        "metrics": "New Bharuch plant for spherical and cylindrical roller bearings, commercial production from Q2 FY26",
        "evidence": "Timken India Annual Report FY26"}
     ]},
    {"id": "pitch-yaw-bearing", "name": "Pitch and yaw bearings (slewing rings)", "level": 2, "priority": "high", "bottleneck": True,
     "fn": "Large-diameter slewing rings that pitch the blades and yaw the nacelle; named in ALMM-WTC as a gated component.",
     "importDep": "Largely imported from China and Europe; domestic manufacture recent and limited",
     "concentration": "Rothe Erde (India plant at Nashik), Laulagun, Luoyang and Wafangdian cluster",
     "companies": []},
    {"id": "castings", "name": "Large castings (hub, main frame, planet carrier)", "level": 1, "priority": "high", "bottleneck": True,
     "fn": "Ductile-iron structural castings that carry rotor and drivetrain loads; ~27% of WTG set-up cost in MNRE/NITI costing.",
     "importDep": "~60% of casting demand imported in FY25",
     "concentration": "Fragmented domestic foundries; SE Forge largest for large wind castings",
     "companies": [
       {"name": "Suzlon Energy (SE Forge)", "ticker": "NSE/BSE: SUZLON", "exposure": "indirect",
        "metrics": "Coimbatore foundry ~120,000 MT/yr of castings and Vadodara ~42,000 rings/yr; SE Forge FY25 revenue Rs 490 cr at 21% utilisation, 49.2% sold to Suzlon",
        "evidence": "Anand Rathi Suzlon note, Jul 2025; Suzlon FY26 annual report"},
       {"name": "Nelcast", "ticker": "NSE/BSE: NELCAST", "exposure": "supplier",
        "metrics": "Named among nacelle/hub casting suppliers to Indian WTG OEMs; wind share of revenue not disclosed",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025 (tier-3 source)"},
       {"name": "Larsen & Toubro", "ticker": "NSE/BSE: LT", "exposure": "supplier",
        "metrics": "Wind turbine and gearbox castings listed among its foundry products; immaterial to group revenue",
        "evidence": "IREF industry manufacturer listing; L&T product disclosures"}
     ]},
    {"id": "forgings", "name": "Large forgings (main shaft, tower flanges, bearing rings)", "level": 1, "priority": "high", "bottleneck": True,
     "fn": "Main shaft transmits rotor torque to the gearbox; flanges join tower sections; rings form bearing races.",
     "importDep": "Large forgings ~100% imported in FY25 — no dedicated large open-die forging line for shafts above 2.5 MW",
     "concentration": "OEM-captive rings plus Indian forging houses; imported for large shafts",
     "companies": [
       {"name": "Suzlon Energy (SE Forge)", "ticker": "NSE/BSE: SUZLON", "exposure": "indirect",
        "metrics": "Vadodara ring-rolling line, 0.5-5.0 m OD tower flanges and bearing rings; one of India's largest ring-rolling lines",
        "evidence": "Suzlon SE Forge disclosures; Anand Rathi note, Jul 2025"},
       {"name": "Ramkrishna Forgings", "ticker": "NSE/BSE: RKFORGE", "exposure": "supplier",
        "metrics": "Named main-shaft and forging source for Indian WTG OEMs; wind is a small part of a commercial-vehicle-led mix",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025 (tier-3 source)"},
       {"name": "Bharat Forge", "ticker": "NSE/BSE: BHARATFORGE", "exposure": "supplier",
        "metrics": "Named main-shaft forging source; wind immaterial against auto and industrial forging revenue",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025 (tier-3 source)"}
     ]},
    {"id": "tower", "name": "Towers (tubular and hybrid lattice)", "level": 1, "priority": "high", "bottleneck": False,
     "fn": "Carries the rotor and nacelle to hub height (105-160 m); ~26% of turbine cost and the most freight-bound component.",
     "importDep": "Domestic — steel plate largely Indian",
     "concentration": "In-house at both listed OEMs plus independent fabricators; new capacity entering",
     "companies": [
       {"name": "Karamtara Engineering", "ticker": "NSE/BSE: KARAMTARA", "exposure": "direct",
        "metrics": "Tubular wind towers from Jun 2025, 126,000 MTPA capacity, 25,893 MT produced in FY26; hybrid lattice towers to 140 m for 3.15 MW; listed 17 Sep 2026",
        "evidence": "Karamtara IPO note, Sep 2026; NSE listing circular CML/76354 and BSE notice 20260916-49"},
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "indirect",
        "metrics": "In-house tower plant at Gandhidham plus EPC-partner sourcing",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025"},
       {"name": "Larsen & Toubro", "ticker": "NSE/BSE: LT", "exposure": "supplier",
        "metrics": "Tower fabrication for OEMs alongside its EPC role",
        "evidence": "IREF manufacturer listing; Suzlon sourcing note naming L&T as tower EPC partner"}
     ]},
    {"id": "converter", "name": "Power converters and power electronics", "level": 1, "priority": "high", "bottleneck": True,
     "fn": "Full or partial converter that conditions variable-frequency output to grid code; ~5% of turbine cost but the fastest-moving technology node (IGBT to SiC).",
     "importDep": "~60% of power electronics imported in FY25; Suzlon imports converters",
     "concentration": "European and Chinese converter houses plus in-house at some OEMs",
     "companies": [
       {"name": "Inox Wind", "ticker": "NSE/BSE: INOXWIND", "exposure": "indirect",
        "metrics": "In-house power electronics ramp-up disclosed as part of its backward-integration plan",
        "evidence": "Inox Wind Q4 FY26 earnings presentation, 29 May 2026"}
     ]},
    {"id": "transformer", "name": "Transformers and switchgear", "level": 1, "priority": "med", "bottleneck": False,
     "fn": "Steps turbine voltage up to collection-system level; ~3.6% of WTG set-up cost.",
     "importDep": "Mostly domestic",
     "concentration": "Competitive Indian transformer and switchgear base",
     "companies": [
       {"name": "Inox Wind", "ticker": "NSE/BSE: INOXWIND", "exposure": "direct",
        "metrics": "In-house transformer manufacturing as backward integration, alongside crane services",
        "evidence": "Inox Wind investor presentation, 29 May 2026"},
       {"name": "CG Power & Industrial Solutions", "ticker": "NSE/BSE: CGPOWER", "exposure": "supplier",
        "metrics": "Transformer and generator manufacturer with utility and industrial exposure; wind share not disclosed",
        "evidence": "Company product disclosures — wind attribution inferred"}
     ]},
    {"id": "cables", "name": "Cables and wiring", "level": 1, "priority": "med", "bottleneck": False,
     "fn": "Nacelle, tower and collection-system cabling including torsioned loop cables.",
     "importDep": "Domestic",
     "concentration": "Fragmented Indian cable industry",
     "companies": [
       {"name": "Polycab India", "ticker": "NSE/BSE: POLYCAB", "exposure": "supplier",
        "metrics": "Named cable supplier to Suzlon; wind is a small slice of a cables-and-FMEG business",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025 (tier-3 source)"},
       {"name": "KEI Industries", "ticker": "NSE/BSE: KEI", "exposure": "supplier",
        "metrics": "Named cable supplier to Suzlon; wind exposure not separately disclosed",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025 (tier-3 source)"}
     ]},
    {"id": "control", "name": "Control systems, SCADA and software", "level": 1, "priority": "med", "bottleneck": False,
     "fn": "Turbine controller, condition monitoring, remote SCADA and grid-code compliance logic; ALMM now requires the R&D centre, data centre and servers to sit in India.",
     "importDep": "PLCs imported; control software largely in-house",
     "concentration": "OEM in-house plus Siemens, ABB and L&T automation",
     "companies": [
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "direct",
        "metrics": "In-house control and SCADA development at Daman; PLCs sourced from Siemens, ABB, L&T",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025"},
       {"name": "ABB India", "ticker": "NSE/BSE: ABB", "exposure": "supplier",
        "metrics": "Automation, drives and switchgear into wind OEMs; wind not separately disclosed",
        "evidence": "Suzlon sourcing note naming ABB; company segment reporting"},
       {"name": "Siemens India", "ticker": "NSE/BSE: SIEMENS", "exposure": "supplier",
        "metrics": "PLCs, automation and generators into Indian WTG OEMs",
        "evidence": "Anand Rathi Suzlon sourcing note, Jul 2025"}
     ]},
    {"id": "bop", "name": "BoP, EPC, erection and cranes", "level": 1, "priority": "med", "bottleneck": False,
     "fn": "Civil foundations, crane erection, internal roads, pooling substation and commissioning; the step where project schedules actually slip.",
     "importDep": "Domestic services",
     "concentration": "OEM EPC arms plus specialist crane and EPC contractors",
     "companies": [
       {"name": "Sanghvi Movers", "ticker": "NSE/BSE: SANGHVIMOV", "exposure": "direct",
        "metrics": "485+ cranes, group track record of 17 GW of WTG installation, Rs 1,860 cr order book (9M FY26) with ~15% spill risk flagged",
        "evidence": "Sanghvi Movers investor presentation, May 2026"},
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "indirect",
        "metrics": "EPC share of order book 28-32%, being raised toward 50% under its growth plan",
        "evidence": "Suzlon Q4 FY26 presentation and Q3 FY26 call, 2026"},
       {"name": "Inox Wind", "ticker": "NSE/BSE: INOXWIND", "exposure": "indirect",
        "metrics": "Turnkey ~25% of order book after a deliberate pivot to equipment supply",
        "evidence": "Inox Wind Q4 FY26 results presentation, 29 May 2026"}
     ]},
    {"id": "grid", "name": "Grid evacuation and transmission", "level": 1, "priority": "med", "bottleneck": True,
     "fn": "ISTS/STU connectivity, EHV lines and substations that move wind power from Gujarat, Tamil Nadu and Karnataka to load centres.",
     "importDep": "Domestic",
     "concentration": "Central and state transmission utilities plus private T&D EPC",
     "companies": [
       {"name": "KEC International", "ticker": "NSE/BSE: KEC", "exposure": "supplier",
        "metrics": "T&D EPC contractor; wind evacuation is part of a diversified transmission order book",
        "evidence": "Company disclosures; industry transmission EPC coverage"},
       {"name": "Skipper", "ticker": "NSE/BSE: SKIPPER", "exposure": "supplier",
        "metrics": "FY26 order book Rs 8,502 cr, ~5,000 circuit km of EHV/HVDC under execution; 25 PGCIL projects — transmission towers and EPC, not wind towers",
        "evidence": "Skipper FY26 results release and investor presentation, Apr-Aug 2026"},
       {"name": "Power Grid Corporation", "ticker": "NSE/BSE: POWERGRID", "exposure": "indirect",
        "metrics": "Central transmission utility building the ISTS capacity that gates wind commissioning",
        "evidence": "Company role; CTU transmission planning for RE integration"}
     ]},
    {"id": "om", "name": "O&M and aftermarket services", "level": 1, "priority": "high", "bottleneck": False,
     "fn": "Multi-year operations and maintenance, spares, condition monitoring, retrofits and life extension over a 25-year asset life.",
     "importDep": "Domestic services",
     "concentration": "OEM service arms dominate; one large independent (Inox Green) has consolidated",
     "companies": [
       {"name": "Suzlon Energy", "ticker": "NSE/BSE: SUZLON", "exposure": "direct",
        "metrics": "O&M portfolio 16.5 GW (Sep 2026); services the largest installed base in India",
        "evidence": "Screener peer table, 4 Dec 2026; Suzlon investor presentation"},
       {"name": "Inox Green Energy Services", "ticker": "NSE/BSE: INOXGREEN", "exposure": "direct",
        "metrics": "13+ GWp renewable O&M including ~10.3 GW wind; FY26 revenue Rs 281 cr, EBITDA Rs 210 cr, PAT Rs 103 cr; 96.5% machine availability; acquiring Wind World's ~4.5 GW O&M portfolio",
        "evidence": "Inox Green FY26 annual report and results presentation, May 2026"}
     ]},
    {"id": "magnets", "name": "Rare-earth permanent magnets (NdFeB)", "level": 2, "priority": "high", "bottleneck": True,
     "fn": "Magnet material for PMSG and direct-drive/hybrid drivetrains; the exposure India avoids by staying on DFIG, and inherits the moment it moves to direct drive.",
     "importDep": "Fully imported — no integrated NdFeB chain in India",
     "concentration": "China controls roughly 90% of global NdFeB output",
     "companies": []},
    {"id": "composites", "name": "Composite inputs (glass fibre, carbon pultrusion, core foam, resins)", "level": 2, "priority": "med", "bottleneck": False,
     "fn": "Structural materials for blades and nacelle covers; blade mass and stiffness decide rotor size and therefore energy yield.",
     "importDep": "Glass fibre partly domestic; carbon pultrusion, balsa and structural foam fully imported",
     "concentration": "Global suppliers; no Indian carbon-fibre producer of scale",
     "companies": []},
    {"id": "steel-plate", "name": "Steel plate, sections and flanges", "level": 2, "priority": "med", "bottleneck": False,
     "fn": "Plate for tower cans and lattice sections, plus ring-rolled flanges for tower joints.",
     "importDep": "Largely domestic; specialty grades imported",
     "concentration": "Large Indian steel producers plus ring rollers",
     "companies": [
       {"name": "Steel Authority of India", "ticker": "NSE/BSE: SAIL", "exposure": "supplier",
        "metrics": "Plate and structural supplier to fabricators; wind attribution inferred, not disclosed",
        "evidence": "Industry sourcing; company product mix — attribution inferred"},
       {"name": "JSW Steel", "ticker": "NSE/BSE: JSWSTEEL", "exposure": "supplier",
        "metrics": "Coated and plate products into fabrication; wind attribution inferred, not disclosed",
        "evidence": "Industry sourcing; company product mix — attribution inferred"}
     ]},
    {"id": "equipment", "name": "Wind-specific manufacturing equipment", "level": 2, "priority": "med", "bottleneck": True,
     "fn": "Large CNC machining centres, ring-rolling mills, heat-treatment furnaces, blade moulds, foundry lines, gear-cutting machines and full-scale blade test rigs.",
     "importDep": "Almost entirely imported — the deepest hidden import dependency in the chain",
     "concentration": "European, Chinese and Japanese machine-tool builders",
     "companies": []},
    {"id": "cert", "name": "Certification, testing and ALMM gatekeeping", "level": 2, "priority": "med", "bottleneck": True,
     "fn": "Type certification of the turbine model, component certificates and ALMM-Wind / ALMM-WTC listing; without listing a model cannot be installed in India.",
     "importDep": "Certification bodies largely foreign; NIWE is the domestic measurement institute",
     "concentration": "A handful of accredited certification bodies plus MNRE's inspection regime",
     "companies": []},
    {"id": "recycling", "name": "Repowering, life extension and blade recycling", "level": 1, "priority": "low", "bottleneck": False,
     "fn": "Repowering of 25.4 GW of sub-2 MW turbines under the 2023 policy, life extension to 40 years, and end-of-life blade and composite recovery.",
     "importDep": "Domestic but nascent",
     "concentration": "No industrial-scale blade recycling in India",
     "companies": []},
    {"id": "offshore", "name": "Offshore wind (aspirational)", "level": 1, "priority": "low", "bottleneck": False,
     "fn": "Offshore turbines, monopile and floating foundations, installation vessels and offshore substations; zero installed capacity in India.",
     "importDep": "Fully imported equipment and vessels",
     "concentration": "European supply chain dominates globally",
     "companies": []}
  ],
  "matrix": {
    "columns": [
      {"id": "wtg", "short": "WTG OEM"}, {"id": "blade", "short": "Blades"}, {"id": "gearbox", "short": "Gearbox"},
      {"id": "generator", "short": "Generator"}, {"id": "main-bearing", "short": "Bearings"}, {"id": "castings", "short": "Castings"},
      {"id": "forgings", "short": "Forgings"}, {"id": "tower", "short": "Tower"}, {"id": "converter", "short": "Converter"},
      {"id": "control", "short": "Control"}, {"id": "cables", "short": "Cables"}, {"id": "bop", "short": "BoP/EPC"},
      {"id": "grid", "short": "Grid"}, {"id": "om", "short": "O&M"}
    ],
    "rows": [
      {"name": "Suzlon Energy", "cells": {"wtg": "D", "blade": "I", "gearbox": "I", "generator": "I", "main-bearing": "S", "castings": "I", "forgings": "I", "tower": "I", "converter": "I", "control": "D", "cables": "-", "bop": "I", "grid": "-", "om": "D"}},
      {"name": "Inox Wind", "cells": {"wtg": "D", "blade": "I", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "I", "converter": "I", "control": "D", "cables": "-", "bop": "I", "grid": "-", "om": "I"}},
      {"name": "Inox Green Energy Services", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "D"}},
      {"name": "Karamtara Engineering", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "D", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "SKF India", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "D", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Schaeffler India", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "S", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Timken India", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "S", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "TD Power Systems", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "S", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "CG Power & Industrial", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "S", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Nelcast", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "S", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Ramkrishna Forgings", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "S", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Bharat Forge", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "S", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Sanghvi Movers", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "D", "grid": "-", "om": "-"}},
      {"name": "Polycab India", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "S", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "ABB India", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "S", "cables": "-", "bop": "-", "grid": "-", "om": "-"}},
      {"name": "Larsen & Toubro", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "S", "forgings": "-", "tower": "S", "converter": "-", "control": "-", "cables": "-", "bop": "S", "grid": "-", "om": "-"}},
      {"name": "KEC International", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "S", "om": "-"}},
      {"name": "Skipper", "cells": {"wtg": "-", "blade": "-", "gearbox": "-", "generator": "-", "main-bearing": "-", "castings": "-", "forgings": "-", "tower": "-", "converter": "-", "control": "-", "cables": "-", "bop": "-", "grid": "S", "om": "-"}}
    ]
  },
  "bottlenecks": [
    {"title": "Large castings and forgings",
     "risk": "~60% of casting demand and ~100% of large forgings were imported in FY25; India has no dedicated large open-die forging line for main shafts above 2.5 MW, and the small capacity that exists is commercially unviable at current volumes.",
     "oppTitle": "A captive Rs 3,000-5,000 crore annual pool once ALMM bites",
     "opp": "SE Forge ran at 21% utilisation in FY25 — the cheapest incremental capacity in the chain. A large forging press plus ring-rolling expansion, backed by an ALMM-WTC listing, converts an import line into domestic revenue with a 24-36 month build."},
    {"title": "Special bearings (main, pitch, yaw)",
     "risk": "~90% of wind bearings imported; pitch and yaw slewing rings come mainly from Rothe Erde, Laulagun and the Luoyang/Wafangdian cluster. Bearing failure is the largest single cause of turbine downtime, so qualification is slow and risk-averse.",
     "oppTitle": "Highest-barrier localisation prize in the nacelle",
     "opp": "SKF India's wind business grew over 40% in H1 FY27 with a new Ahmedabad CRB line, and Timken commissioned a Bharuch plant in Q2 FY26 — the two listed players already moving. A 2-4 year qualification cycle is the moat, so early ALMM-WTC listings lock the pool."},
    {"title": "Rare-earth magnets and drivetrain choice",
     "risk": "India has no integrated NdFeB chain; China controls ~90% of output. DFIG platforms (Suzlon, Inox) avoid magnets today, so the exposure arrives with any shift to direct drive or PMSG, and with export platforms.",
     "oppTitle": "Magnet-light architecture as a structural hedge",
     "opp": "IWTMA's 2026 roadmap recommends exactly this — magnet-light drivetrains plus diversified magnet sourcing. The domestic prize is the drivetrain engineering, not the magnet: hybrid and geared-PMSG designs that meet the same CUF without a rare-earth bill."},
    {"title": "Grid evacuation, land and PSA signing",
     "risk": "28 GW is under implementation while commissioning slips on connectivity, land and state PSA signatures; the SECI Tranche-XX auction cleared only 1,495 MW of 2,000 MW, and tariffs rose to Rs 3.78-3.85/kWh from Rs 3.67-3.69.",
     "oppTitle": "Evacuation and execution as the scarce skill",
     "opp": "Transmission EPC, crane and BoP capacity is where the bottleneck converts into revenue — Skipper's Rs 8,502 crore T&D order book and Sanghvi Movers' Rs 1,860 crore book are the listed expressions. Any developer that can commission on schedule earns a schedule premium."},
    {"title": "Platform transition from 3 MW to 4-5 MW",
     "risk": "India's manufacturing base is anchored in legacy 3-4 MW designs while global and Indian demand shifts to 4 MW+ machines; each new platform needs new tooling, new blade moulds, type certification and ALMM listing. Inox's 4.45 MW launch is still pending ALMM; Suzlon's S175 delivers from end-CY2026.",
     "oppTitle": "First movers re-rate the whole supply chain",
     "opp": "A 5 MW platform at 160 m hub height opens low-wind sites and FDRE/hybrid configurations — the fastest-growing demand segment. Whoever certifies first sets the component standard that ALMM-WTC suppliers then tool for."},
    {"title": "Blade materials and recycling",
     "risk": "Carbon pultrusion, balsa and structural foam are fully imported; end-of-life blades have no industrial-scale recycling route in India, and 25.4 GW of sub-2 MW turbines is heading for repowering under the 2023 policy.",
     "oppTitle": "Circularity as an unbuilt market",
     "opp": "Repowering 25.4 GW creates a second-hand turbine, component-refurbishment and blade-recovery market that nobody listed occupies today; the first credible blade-recycling line would face no domestic competition."}
  ],
  "valuePools": [
    {"name": "WTG OEM (turbine sale and warranty)", "node": "wtg", "share": 30,
     "note": "Two listed OEMs, five active groups; Suzlon 18.1% EBITDA and 34% ROCE, Inox 20.3% operating margin on 11% ROCE. Pricing reset upward in the Jul 2026 auction."},
    {"name": "O&M and aftermarket services", "node": "om", "share": 22,
     "note": "Highest-quality pool: Inox Green earned Rs 210 cr EBITDA on Rs 281 cr revenue; Suzlon services 16.5 GW. Multi-year contracts, high switching costs."},
    {"name": "EPC, BoP, cranes and evacuation", "node": "bop", "share": 12,
     "note": "Grows with the execution queue but competes on price; Sanghvi flags ~15% order-book spill from monsoon and site clearance."},
    {"name": "Gearboxes", "node": "gearbox", "share": 10, "leaks": True,
     "note": "~60% imported; global oligopoly captures the margin, Suzlon's in-house line the rest."},
    {"name": "Blades", "node": "blade", "share": 6,
     "note": "Captive, domestic, cost-competitive only behind duty; no independent listed player."},
    {"name": "Towers", "node": "tower", "share": 5,
     "note": "Commodity steel conversion; domestic but 20-30% costlier than Chinese imports before duty."},
    {"name": "Castings", "node": "castings", "share": 3, "leaks": True,
     "note": "~60% imported; SE Forge at 21% utilisation shows how much value sits unused onshore."},
    {"name": "Forgings and rings", "node": "forgings", "share": 2, "leaks": True,
     "note": "Large forgings ~100% imported — the cleanest import-substitution line in the chain."},
    {"name": "Bearings (main, pitch, yaw)", "node": "main-bearing", "share": 4, "leaks": True,
     "note": "~90% imported; SKF, Schaeffler and Timken capture it whether the bearing is made in India or abroad."},
    {"name": "Generators", "node": "generator", "share": 2,
     "note": "~40% imported; OEM-captive plus TD Power and CG Power."},
    {"name": "Converters and power electronics", "node": "converter", "share": 2, "leaks": True,
     "note": "~60% imported; no listed Indian pure-play, and the technology is shifting from IGBT to SiC."},
    {"name": "Transformers, switchgear and grid equipment", "node": "grid", "share": 2,
     "note": "Competitive Indian base; the pool that scales with evacuation build-out rather than turbine volumes."}
  ],
  "valueCapture": [
    {"node": "wtg",
     "params": {"op_share": 5, "pricing_power": 3, "roic": 4, "barriers": 4, "bottleneck": 3, "pool_growth": 4, "cash_conversion": 3, "switching": 4},
     "basis": "Suzlon FY26: revenue Rs 16,679 cr, EBITDA 18.1%, ROCE 34%, ROE 40.6%; Inox Wind 20.3% operating margin but ROCE 9.8% and FCF -Rs 1,247 cr — the same pool, very different cash conversion. Pricing power capped at 3 by the Rs 3.78/kWh auction clearing and Chinese turbines landing 10-15% cheaper; barriers at 4 from type certification plus ALMM listing."},
    {"node": "om",
     "params": {"op_share": 4, "pricing_power": 4, "roic": 4, "barriers": 4, "bottleneck": 3, "pool_growth": 4, "cash_conversion": 5, "switching": 5},
     "basis": "Inox Green FY26: Rs 210 cr EBITDA on Rs 281 cr revenue (~75%), 96.5% machine availability, multi-year contracts over 13+ GWp, and the Wind World ~4.5 GW portfolio acquired through NCLT. Suzlon's 16.5 GW service base is the annuity under a cyclical equipment business. Switching costs high because the OEM holds the type certificate and spares."},
    {"node": "main-bearing",
     "params": {"op_share": 3, "pricing_power": 4, "roic": 4, "barriers": 5, "bottleneck": 5, "pool_growth": 4, "cash_conversion": 4, "switching": 4},
     "basis": "SKF India's wind business grew over 40% in H1 FY27 and reached 16% of OE sales mix; Timken commissioned Bharuch in Q2 FY26. ~90% import dependence and a 2-4 year qualification cycle give both barriers and pricing power; ALMM-WTC listing now decides who may supply at all."},
    {"node": "gearbox",
     "params": {"op_share": 3, "pricing_power": 3, "roic": 3, "barriers": 4, "bottleneck": 4, "pool_growth": 3, "cash_conversion": 3, "switching": 4},
     "basis": "~60% of gearbox demand imported in FY25; Winergy/Flender, ZF and Bosch Rexroth hold the technology, Suzlon manufactures in-house via SE Forge with legacy European support. Barriers high on design and warranty, but pricing is squeezed by OEMs who can switch to imported boxes."},
    {"node": "blade",
     "params": {"op_share": 2, "pricing_power": 2, "roic": 2, "barriers": 3, "bottleneck": 3, "pool_growth": 3, "cash_conversion": 2, "switching": 3},
     "basis": "Blades are captive inside Suzlon and Inox with no independent listed maker; domestic component costs run 20-30% above Chinese imports and landed imports stay 10-15% cheaper even after duty. Volume grows with the platform transition but there is no pricing power and capital is tied in moulds per platform."},
    {"node": "castings",
     "params": {"op_share": 2, "pricing_power": 2, "roic": 2, "barriers": 3, "bottleneck": 4, "pool_growth": 3, "cash_conversion": 2, "switching": 3},
     "basis": "SE Forge FY25 revenue Rs 490 cr at 21% utilisation, 49.2% sold to Suzlon — a strategic bottleneck running at a fifth of capacity. ~60% of castings imported. Barriers are the foundry itself plus ALMM-WTC inspection, not the technology."},
    {"node": "tower",
     "params": {"op_share": 2, "pricing_power": 2, "roic": 3, "barriers": 2, "bottleneck": 2, "pool_growth": 3, "cash_conversion": 3, "switching": 2},
     "basis": "Karamtara built 126,000 MTPA of tubular tower capacity and produced 25,893 MT in FY26; towers are ~26% of turbine cost but a steel-conversion business with freight as the moat. Domestic, low-barrier, low-margin — the pool grows with MW, not with pricing."},
    {"node": "bop",
     "params": {"op_share": 3, "pricing_power": 2, "roic": 3, "barriers": 2, "bottleneck": 3, "pool_growth": 4, "cash_conversion": 3, "switching": 2},
     "basis": "Sanghvi Movers: Rs 1,860 cr order book at 9M FY26 with ~15% spill risk flagged, Rs 3,067 cr gross block and 485+ cranes — asset-heavy, schedule-driven. Suzlon is pushing EPC from 28% to ~50% of order book, which shifts pool share toward OEMs."}
  ],
  "scores": {"economics": 3, "opportunity": 4, "competitive": 4, "value_chain": 3, "capital": 3, "technology": 3, "cycle": 4, "valuation": 3, "risk": 3},
  "scoreBasis": {
    "economics": "Suzlon FY26 EBITDA 18.1% and ROCE 34% against Inox Wind 20.3% operating margin but 9.8% ROCE and -Rs 1,247 cr FCF — good unit economics with poor cash conversion at the challenger; component suppliers run 20-30% cost disadvantages against imports.",
    "opportunity": "100 GW wind by 2030 (MNRE) from 59.5 GW installed, needing 10-15 GW a year against 6.05 GW delivered in FY26; 28 GW under implementation and NEP14 projecting 121.9 GW by FY2032.",
    "competitive": "Five active OEM groups with domestic top-2 at 49% of FY26 additions, rising from 31% in FY24; ALMM listing is a real barrier, but Chinese OEMs at 33% share and 10-15% lower landed cost cap pricing.",
    "value_chain": "Assembly localisation ~70% but system-level ~50%; ~60% of gearboxes, castings and power electronics, ~90% of bearings and ~100% of large forgings imported — the industry assembles more value than it makes.",
    "capital": "Moderate fixed capital (4,500 MW and 2,500 MW OEM capacities) but heavy working capital: Inox Wind free cash flow -Rs 1,247 cr in FY26 with D/E 0.30; Suzlon's ROCE of 34% shows the model works once scale and payment cycles are under control.",
    "technology": "Migrating from a 3-4 MW Indian design base to 4-5 MW global platforms; Suzlon's S175 and Inox's 4.45 MW are licence- and certification-gated, and the component standard is set abroad.",
    "cycle": "Record 6.05 GW in FY26 (+46%), order books at 6.4 GW and ~4.4 GW, but the Jul 2026 SECI auction cleared at Rs 3.78-3.85/kWh versus Rs 3.67-3.69 previously and left 505 MW unawarded — late-cycle pricing discipline, early-cycle volume.",
    "valuation": "Suzlon Rs 48,400 cr market cap at 15.3x FY26 / 21.4x trailing earnings, down ~33% over a year; Inox Wind Rs 8,970 cr at 22.1x FY26 / 28.8x trailing with 7.1% ROE — not stretched for the growth, not cheap for the cash conversion.",
    "risk": "Demand is policy-shaped and now ~75% C&I/captive (credit-sensitive); ALMM exemptions, land and grid delays, Chinese price competition and a single-buyer utility channel all sit on the same side of the risk ledger."
  },
  "scoreAsOf": "2026-12-06",
  "footnote": "Scope: onshore and offshore wind-turbine manufacturing and services in India; utility-scale plus C&I. Company map universe: NSE/BSE listed only, all exposures including minor conglomerate segments; outside-universe players (Envision, Sany, Siemens Gamesa, Vestas, GE Vernova, Winergy/Flender, ZF, LM Wind Power, TPI) are context only and are not mapped to nodes. Industry-level figures come from MNRE/PIB/Lok Sabha, SECI auction results, IEA Wind and the CIIE-MNRE manufacturing white paper; company figures from FY26 filings and investor presentations. No company revenue was summed to derive an industry size. Coverage gaps in the listed universe: blades, gearboxes, pitch and yaw bearings, converters, NdFeB magnets, composites, wind-specific machinery, certification bodies and blade recycling have no listed Indian pure-play. Data labels: reported figures carry their source and date; derived orderings are marked as such.",
  "derived_from": None,
  "drill_downs": []
}

path = "src/data/industries/wind-turbine-india.json"
with open(path, "w") as f:
    json.dump(entry, f, indent=2, ensure_ascii=False)
print("written", path, os.path.getsize(path))
print("pool shares sum:", sum(p["share"] for p in entry["valuePools"]))
print("nodes:", len(entry["nodes"]))
