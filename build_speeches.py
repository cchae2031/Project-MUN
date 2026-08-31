# Single source of truth for the 12 delegations.
# Running this rewrites speeches.js (for the web page) and speeches.json (for Colab),
# so the two can never drift apart.
import json

SPEECHES = [
  {
    "slug":"estonia","country":"Estonia","flag":"🇪🇪","stance":"Digital model state","tag":"[excited]",
    "text":"Estonia does not come to this committee with theory. We come with twenty years of evidence. Every Estonian child has a digital identity, an online classroom, and a teacher trained to use both. What we built, we are prepared to give away — our e-schooling stack is open source, and it is available to every delegation in this room. The divide is not technological. It is political will."
  },
  {
    "slug":"kenya","country":"Kenya","flag":"🇰🇪","stance":"Financing, not advice","tag":"[serious]",
    "text":"Kenya has heard many generous offers of expertise. We have heard fewer offers of money. Our teachers do not need another pilot programme; they need bandwidth that does not vanish when the rains come. Ninety per cent of rural Kenyan schools lack reliable connectivity. We ask this body for one thing above all others: financing that arrives as a grant, not as a debt our children will repay."
  },
  {
    "slug":"india","country":"India","flag":"🇮🇳","stance":"Digital public infrastructure","tag":"[excited]",
    "text":"India educates more children than the population of most continents. We have learned that scale is not the enemy of equity — it is the only path to it. Our digital public infrastructure reaches two hundred and fifty million learners in twenty-two languages, built as a public good rather than a private product. India offers this architecture to the Global South freely. But we insist that the data of our children remains sovereign."
  },
  {
    "slug":"united-states","country":"United States","flag":"🇺🇸","stance":"Private-sector partnership","tag":"[serious]",
    "text":"The United States believes the fastest connection between a child and a classroom runs through innovation, not mandate. American companies have connected more schools in the last decade than any treaty ever has. We will support ambitious targets. We will not support a framework that dictates which technologies sovereign states may procure, or that treats private investment as an obstacle rather than the engine it plainly is."
  },
  {
    "slug":"china","country":"China","flag":"🇨🇳","stance":"Infrastructure first","tag":"[serious]",
    "text":"China observes that a laptop without electricity is a paperweight. We have laid fibre across our own western provinces and across three continents, and we have attached no lectures to it. Development assistance should build capacity, not import conditions. China supports South-South cooperation on digital education, grounded in mutual respect and non-interference in the internal affairs of member states."
  },
  {
    "slug":"germany","country":"Germany","flag":"🇩🇪","stance":"Rights-based framework","tag":"[serious]",
    "text":"Germany welcomes ambition, but reminds this committee that a child's education is not a market to be captured. Every device placed in a classroom collects data on a minor. Germany will support increased financing — substantially — provided this resolution binds it to enforceable protections on children's data, transparency in algorithmic learning tools, and accountability that does not end at a company's terms of service."
  },
  {
    "slug":"bangladesh","country":"Bangladesh","flag":"🇧🇩","stance":"LDC voice · climate-affected","tag":"[serious]",
    "text":"Bangladesh speaks for the schools that flood. When the water rises, the classroom closes, and it is the girls who do not return. Connectivity is our continuity plan — but only if it is affordable, and only if a family sees no reason to hand the household's single phone to a son rather than a daughter. Bangladesh asks that gender be written into the operative clauses, not the preamble."
  },
  {
    "slug":"brazil","country":"Brazil","flag":"🇧🇷","stance":"Regional equity","tag":"[excited]",
    "text":"Brazil is a country of two internets. In São Paulo, a student streams a university lecture. Four hours upriver, a student shares one textbook with eleven classmates. Closing that gap taught us that hardware is the cheapest part of the problem — teacher training is the expensive part, and the part everyone forgets to fund. Brazil champions open educational resources in every language this body can afford to translate."
  },
  {
    "slug":"nigeria","country":"Nigeria","flag":"🇳🇬","stance":"Power before platforms","tag":"[serious]",
    "text":"Nigeria will have the largest youth population on earth within a generation. That is either the century's greatest workforce or its greatest failure, and this committee will help decide which. But let us be honest about sequencing. You cannot charge a tablet on a promise. Nigeria urges that energy access be treated as inseparable from digital education, because for us it is the same sentence."
  },
  {
    "slug":"finland","country":"Finland","flag":"🇫🇮","stance":"Teachers over technology","tag":"[curious]",
    "text":"Finland asks the committee a slightly awkward question. What if the screen is not the solution? Our own results improved when we invested in teachers, and slipped when we assumed devices would do the teaching for us. Finland supports universal access wholeheartedly — but access to what, delivered by whom? Let this resolution fund the human being at the front of the room with the same enthusiasm it funds the hardware."
  },
  {
    "slug":"saudi-arabia","country":"Saudi Arabia","flag":"🇸🇦","stance":"Investment · national context","tag":"[serious]",
    "text":"The Kingdom of Saudi Arabia has committed unprecedented national resources to digital learning, and our female university enrolment now exceeds that of many delegations advising us today. We are prepared to contribute significantly to any fund this committee establishes. We ask in return that implementation respect the educational and cultural frameworks of each member state, as the Charter requires."
  },
  {
    "slug":"france","country":"France","flag":"🇫🇷","stance":"Public service · regulation","tag":"[serious]",
    "text":"France holds that education is a public service, and that a public service cannot be outsourced to an algorithm no ministry is permitted to inspect. We note with concern that the language of this committee has been supplied largely by those who sell the tools. France supports a strong resolution, strong financing, and strong regulation — and insists that the digital classroom exist in more languages than one."
  },
]


# Casting: accented voices from the ElevenLabs Voice Library, added to the account
# so each delegation sounds like its own region. Kenyan, Nigerian, Indian, Bengali,
# Chinese, German, French, Brazilian, Saudi and Nordic English are all genuine accents;
# Estonia borrows a Finnish-listed Estonian speaker (Liis), the closest match available.
VOICES = {
  "estonia":       ("WtzwR2kNGVNuaTGaYLfK", "Liis",        "Estonian"),
  "kenya":         ("uLfPT2jUO3X81OwnftBP", "Keith Muoki", "Kenyan"),
  "india":         ("rqZEANbGROXUpIWSuD48", "Palak M",     "Indian"),
  "united-states": ("cjVigY5qzO86Huf0OWal", "Eric",        "American"),
  "china":         ("yuQGEeKeLc2dlBmNHTia", "Fan",         "Chinese"),
  "germany":       ("e08a4DxAw2gRDHs73Vg0", "Charlotte",   "German"),
  "bangladesh":    ("70QpbCWFDvTpWo8ZKOUb", "Niharika",    "Bengali"),
  "brazil":        ("S9GPGBaMND8XWwwzxQXp", "Charles",     "Brazilian"),
  "nigeria":       ("hwtDhTJVPIrnIwYpjWAO", "Henry",       "Nigerian"),
  "finland":       ("tJDFCHyviItsYF1qqToS", "Leif",        "Nordic"),
  "saudi-arabia":  ("MI88rOZjXbH22N8KHXUo", "Ali",         "Saudi"),
  "france":        ("1hIScOW98xkqE5ttC10C", "Mariva",      "French"),
}

for s in SPEECHES:
    s["tts"] = f'{s["tag"]} {s["text"]}'
    s["audio"] = f'audio/{s["slug"]}.mp3'
    s["voice"], s["voice_name"], s["accent"] = VOICES[s["slug"]]

with open("speeches.json","w",encoding="utf-8") as f:
    json.dump(SPEECHES,f,ensure_ascii=False,indent=2)

with open("speeches.js","w",encoding="utf-8") as f:
    f.write("// Generated by build_speeches.py — edit that file, not this one.\n")
    f.write("const SPEECHES = " + json.dumps(SPEECHES,ensure_ascii=False,indent=2) + ";\n")

print(f"wrote {len(SPEECHES)} delegations")
