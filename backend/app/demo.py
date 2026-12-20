"""Demo mode: scripted conversations for when no Claude credentials are configured.

The replies are pre-written, but every eligibility result comes from the real rule
engine, so the eligibility card in the UI is genuine. Tamil and Kannada text is
pending native-speaker review.
"""

from __future__ import annotations

from typing import Any

from . import engine

SCENARIOS: list[dict[str, Any]] = [
    {
        "id": "en-mother",
        "language": "en",
        "prompt": "My mother is 42 and lives in Coimbatore. She is the head of our family on the ration card, and we earn about ₹1.8 lakh a year. What can she get?",
        "profile": {"state": "TN", "gender": "female", "age": 42, "is_head_of_family": True, "has_ration_card": True, "annual_family_income": 180000},
        "tools": ["check_all_schemes"],
        "reply": (
            "Thank you, that's a good start. Your mother could qualify for **Kalaignar Magalir Urimai Thogai** (₹1,000 a month). "
            "She already meets the rules on state, age, income and being head of the family [KMUT-1] [KMUT-2] [KMUT-3] [KMUT-4] [KMUT-5].\n\n"
            "I need a few more facts before the rules can decide:\n"
            "1. Does anyone in the family pay income tax, or work for the government?\n"
            "2. Does the family own a car, or any farmland?\n"
            "3. Roughly how many electricity units does the house use in a year?\n\n"
            "I'll also check Ujjwala (free LPG connection) and Ayushman Bharat (health cover) once I know a little more."
        ),
    },
    {
        "id": "ta-daughter",
        "language": "ta",
        "prompt": "என் மகள் 6 முதல் 12 வரை அரசுப் பள்ளியில் படித்தாள். இப்போது கோவையில் B.Sc முதல் ஆண்டு படிக்கிறாள். அவளுக்கு என்ன உதவி கிடைக்கும்?",
        "profile": {"state": "TN", "gender": "female", "age": 18, "studied_govt_school_6_to_12": True, "enrolled_higher_education": True},
        "tools": ["check_eligibility"],
        "scheme": "pudhumai-penn",
        "reply": (
            "வாழ்த்துகள்! உங்கள் மகளுக்கு **புதுமைப் பெண்** திட்டம் கிடைக்கும் என்று விதிகள் சொல்கின்றன. "
            "அவர் தமிழ்நாட்டில் இருக்கிறார் [PP-1], 6 முதல் 12 வரை அரசுப் பள்ளியில் படித்தார் [PP-3], இப்போது பட்டப்படிப்பில் சேர்ந்துள்ளார் [PP-4].\n\n"
            "பயன்: படிக்கும் காலத்தில் மாதம் ₹1,000, அவரது வங்கிக் கணக்கில்.\n"
            "எப்படி விண்ணப்பிப்பது: கல்லூரியின் புதுமைப் பெண் பொறுப்பு அலுவலர் மூலம் இணையதளத்தில் விண்ணப்பிக்கலாம்.\n\n"
            "இந்த விதிகள் வரைவு நிலையில் உள்ளன. கல்லூரியிலோ pudhumaipenn.tn.gov.in இணையதளத்திலோ உறுதிசெய்து கொள்ளுங்கள்."
        ),
    },
    {
        "id": "kn-gruha-lakshmi",
        "language": "kn",
        "prompt": "ನಾನು ಬೆಂಗಳೂರಿನಲ್ಲಿ ಇದ್ದೇನೆ. ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ನಾನೇ ಯಜಮಾನಿ. ನಾನು ಅಥವಾ ನನ್ನ ಗಂಡ ಆದಾಯ ತೆರಿಗೆ ಅಥವಾ ಜಿಎಸ್‌ಟಿ ಕಟ್ಟುವುದಿಲ್ಲ. ನನಗೆ ಗೃಹ ಲಕ್ಷ್ಮಿ ಸಿಗುತ್ತದೆಯೇ?",
        "profile": {"state": "KA", "gender": "female", "is_head_of_family": True, "has_ration_card": True, "is_income_tax_payer": False, "is_gst_filer": False},
        "tools": ["check_eligibility"],
        "scheme": "gruha-lakshmi",
        "reply": (
            "ಹೌದು, ನಿಯಮಗಳ ಪ್ರಕಾರ ನಿಮಗೆ **ಗೃಹ ಲಕ್ಷ್ಮಿ** ಯೋಜನೆ ಸಿಗುತ್ತದೆ. "
            "ನೀವು ಕರ್ನಾಟಕದಲ್ಲಿ ಇದ್ದೀರಿ [GL-1], ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಯಜಮಾನಿ [GL-3] [GL-4], ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಅಥವಾ ಜಿಎಸ್‌ಟಿ ಕಟ್ಟುವುದಿಲ್ಲ [GL-5] [GL-6].\n\n"
            "ಲಾಭ: ತಿಂಗಳಿಗೆ ₹2,000.\n"
            "ಅರ್ಜಿ ಹಾಕುವುದು ಹೇಗೆ: ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್ ಅಥವಾ ಹತ್ತಿರದ ಗ್ರಾಮ ಒನ್ / ಬೆಂಗಳೂರು ಒನ್ ಕೇಂದ್ರದಲ್ಲಿ, ಪಡಿತರ ಚೀಟಿ ಮತ್ತು ಆಧಾರ್ ಜೊತೆಗೆ.\n\n"
            "ಈ ನಿಯಮಗಳು ಕರಡು ಹಂತದಲ್ಲಿವೆ. ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಕೇಂದ್ರದಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."
        ),
    },
]

FALLBACK = (
    "Scheme Saathi is running in **demo mode** because no Claude credentials are set up, so I can't understand free-form "
    "questions yet. Try one of the sample conversations, or use **Quick check** to run the rule engine on a family profile."
)


def reply(message: str) -> dict[str, Any]:
    scenario = next((s for s in SCENARIOS if s["prompt"].strip() == message.strip()), None)
    if scenario is None:
        return {"reply": FALLBACK, "results": [], "trace": [], "usage": None}
    if scenario.get("scheme"):
        results = [engine.check_scheme(scenario["scheme"], scenario["profile"])]
    else:
        results = engine.check_all(scenario["profile"])
    trace = [{"tool": scenario["tools"][0], "input": {"profile": scenario["profile"], **({"scheme_id": scenario["scheme"]} if scenario.get("scheme") else {})}, "ok": True, "verdicts": {r["scheme_id"]: r["verdict"] for r in results}}]
    return {"reply": scenario["reply"], "results": results, "trace": trace, "usage": None}


def prompts() -> list[dict[str, str]]:
    return [{"id": s["id"], "language": s["language"], "prompt": s["prompt"]} for s in SCENARIOS]
