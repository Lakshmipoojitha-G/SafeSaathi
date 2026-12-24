import { findLinks, isKnownSite } from "./links";
import { normalizeMessage, normalizeScript } from "./normalize";

/**
 * A signal is one thing a message does, such as "asks for an OTP".
 * One signal rarely proves a scam; rules.ts decides what combinations mean.
 * Patterns cover English, Telugu, Hindi, and both typed in English letters.
 */
const any = (...parts: string[]) => `(?:${parts.join("|")})`;

/** Both parts in the same sentence, close together, in either order. */
const near = (a: string, b: string, gap = 40) =>
  `(?:${a}[^.!?।\\n]{0,${gap}}${b}|${b}[^.!?।\\n]{0,${gap}}${a})`;

const pattern = (...parts: string[]) =>
  new RegExp(normalizeScript(parts.join("|")), "u");

const secret = any(
  "\\botp\\b", "\\bcvv\\b", "\\bpassword\\b", "\\bpin\\b(?! ?code)", "\\bmpin\\b",
  "\\b\\d[- ]digit (?:code|number|pin)\\b", "\\bverification code\\b", "(?<!pin ?|zip )\\bcode\\b", "\\bback of (?:your|the) .{0,12}card\\b", "\\bcard (?:number|details)\\b", "\\bbank details\\b",
  "(?<!పిన్ ?)కోడ్", "(?<!पिन ?)कोड", "అంకెలు", "అంకెల (?:కోడ్|నంబర్)", "కార్డ్ నంబర్", "कार्ड नंबर", "अंकों का", "तीन अंक",
  "ఓటీపీ", "ఓటిపి", "పిన్(?! ?కోడ్)", "పాస్‌వర్డ్", "ओटीपी", "पिन(?! ?कोड)", "पासवर्ड",
);
const money = any(
  "\\bmoney\\b", "\\bfunds?\\b", "\\bbills?\\b", "शुल्क", "\\b\\d+ ?k\\b", "\\brs\\b", "\\brs ?\\d", "₹", "\\brupees\\b", "\\bamount\\b", "\\bfees?\\b",
  "\\b\\d{3,}\\b", "\\blakhs?\\b", "\\bdabbul?u?\\b", "\\bpais[ae]\\b", "\\bpaisalu\\b",
  "డబ్బు", "రూపాయ", "రూ", "ఫీజు", "లక్ష", "पैसे", "पैसा", "रुपये", "रुपए", "रकम", "फीस", "लाख",
);
const give = any(
  "\\bsend\\b", "\\bpay\\b", "\\btransfer\\b", "\\bdeposit\\b", "\\bpampandi\\b", "\\bpampinchandi\\b",
  "\\bpampu\\b", "\\bkattandi\\b", "\\bbhej(?:o|e|en|iye|do)\\b", "\\bbhej do\\b", "\\bjama kar",
  "పంపండి", "పంపించండి", "పంపు(?!త)", "పంపాలి", "కట్టండి", "కట్టాలి", "చెల్లించండి", "చెల్లించాలి", "ట్రాన్స్‌ఫర్ చేయండి",
  "भेजें", "भेजो", "भेजिए", "भेज दो", "भेज दें", "भेज दीजिए", "जमा कर", "ट्रांसफर कर", "भुगतान कर", "भेजने होंगे", "देने होंगे", "भरने होंगे", "भरें", "भरो",
);
const tell = any(
  "\\bshare\\b", "\\btell\\b", "\\bsend\\b", "\\bgive\\b", "\\bprovide\\b", "\\bsubmit\\b", "\\breply with\\b",
  "\\bforward\\b", "\\bcheppandi\\b", "\\bcheppu\\b", "\\bpampandi\\b", "\\bbata(?:o|iye|ye|do|en)\\b", "\\bbata do\\b",
  "చెప్పండి", "చెప్పు(?!త)", "పంపండి", "ఇవ్వండి", "షేర్ చేయండి",
  "बताएं", "बताओ", "बताइए", "बता दें", "भेजें", "दीजिए", "शेयर कर", "साझा कर",
);
const account = any(
  "\\baccount\\b", "\\ba/c\\b", "\\bcard\\b", "\\bsim\\b", "\\bupi\\b", "\\bnet ?banking\\b", "\\byono\\b", "\\bkhata\\b",
  "అకౌంట్", "ఖాతా", "కార్డ్", "సిమ్", "खाता", "खाते", "अकाउंट", "कार्ड", "सिम",
);
const becomesBlocked = any(
  "\\bblocked\\b", "\\blocked\\b", "\\bstop working\\b", "\\bsuspended\\b", "\\bdeactivated\\b", "\\bdisabled\\b", "\\bfrozen\\b", "\\bbe closed\\b", "\\bexpired?s?\\b",
  "\\bblock (?:av|ay|ai|ho\\b|kar)", "\\bband ho",
  "బ్లాక్ (?:అవ|అయ|చేస్తా|చేశా)", "నిలిపివే", "సస్పెండ్", "ఆగిపో", "మూసివే", "పని చేయదు",
  "ब्लॉक (?:हो|कर दिया)", "बंद (?:हो|कर दिया)", "सस्पेंड", "निलंबित",
);
const electricity = any(
  "\\belectricity\\b", "\\bpower (?:bill|supply|connection|will)\\b", "\\bcurrent bill\\b", "\\bbijli\\b",
  "కరెంట్", "కరెంటు", "విద్యుత్", "बिजली",
);
const parcel = any(
  "\\bparcel\\b", "\\bcourier\\b", "\\bpackage\\b", "\\bshipment\\b", "\\bdelivery\\b", "\\bfedex\\b",
  "పార్శిల్", "పార్సిల్", "కొరియర్", "డెలివరీ", "पार्सल", "कूरियर", "कुरियर", "डिलीवरी",
);

const patterns = {
  digital_arrest: pattern(
    "digital(?:ly)? (?:house )?arrest", "డిజిటల్ అరెస్ట", "डिजिटल (?:अरेस्ट|गिरफ्तार)",
  ),
  authority: pattern(
    "\\bpolice\\b", "\\bcbi\\b", "\\bcustoms\\b", "\\bcourt\\b", "\\bnarcotics\\b", "\\btrai\\b", "\\bcyber ?crime\\b", "\\bcrime branch\\b", "\\bcyber cell\\b", "\\binspector\\b", "\\bofficer will\\b", "సైబర్", "साइबर", "\\binterrogation\\b", "క్రైమ్ బ్రాంచ్", "क्राइम ब्रांच",
    "enforcement directorate", "\\bed officer\\b", "\\bincome tax\\b", "\\brbi officer\\b",
    "పోలీస", "సీబీఐ", "కస్టమ్స్", "కోర్టు", "పోలిస్", "सीबीआई", "पुलिस", "कस्टम", "कोर्ट", "अदालत",
  ),
  legal_threat: pattern(
    "\\barrest", "\\bwarrant\\b", "\\bfir\\b", "\\billegal\\b", "\\bdrugs\\b", "\\bobscene\\b", "\\bterror", "ఎఫ్ఐఆర్", "एफआईआर", "गैरकानूनी", "చట్టవిరుద్ధ", "money laundering", "\\binterrogation\\b", "\\blegal action\\b",
    near("\\bcase\\b", any("against", "registered", "filed", "\\bundi\\b", "\\bhai\\b")),
    "కేసు", "అరెస్ట", "వారెంట్", "డ్రగ్స్", "केस", "गिरफ्तार", "अरेस्ट", "वारंट", "ड्रग्स", "मुकदमा",
  ),
  claims_to_be: pattern("\\bthis is (?:officer|inspector)\\b", "\\bcalling from\\b", "\\bstay online\\b", "(?:నుంచి|నుండి) మాట్లాడ", "से बोल रह", "\\bnu[nm]?(?:chi|di) matlad", "\\bse bol rah"),
  video_call: pattern("\\bvideo call\\b", "\\bon video\\b", "\\bcut the (?:call|video)\\b", "\\bskype\\b", "వీడియో కాల్", "वीडियो कॉल"),
  secrecy: pattern(
    "(?:do not|don't|dont) (?:tell|inform) (?:anyone|anybody|your family)", "\\bkeep (?:this|it) secret\\b",
    "stay on (?:the )?(?:video )?call", "ఎవరికీ చెప్ప(?:కండి|వద్దు|ొద్దు)", "किसी को (?:मत|न) बता", "\\bevariki cheppa(?:ka|va|od)",
  ),
  secret_request: pattern(near(tell, secret), "\\bphone ki vachina (?:number|code)"),
  money_request: pattern(
    near(give, money, 30),
    "(?:డబ్బు|డబ్బులు|\\d{3,}|రూపాయలు) (?:అవసరం|కావాలి)", "(?:पैसे|\\d{3,}|रुपये|पैसों) (?:चाहिए|की जरूरत)", "\\bdabbul?u? (?:kavali|avasaram)\\b", "\\b(?:paise|\\d{3,}) chahiye\\b",
    "(?:ఫోన్ ?పే|గూగుల్ పే|జీపే) చేయండి", "(?:फोन ?पे|गूगल पे|जीपे) कर", "\\b(?:gpay|phonepe) (?:chey|kar)",
    "\\bneed (?:some )?(?:money|rs|₹|rupees|\\d+ ?k\\b)", "\\b(?:gpay|phonepe|paytm|google pay) (?:me\\b|rs|₹|\\d)",
  ),
  mistaken_payment: pattern(
    near(
      any("\\bby mistake\\b", "\\bmistakenly\\b", "\\baccidentally\\b", "\\bwrongly\\b", "\\bporapatuna\\b", "\\bgalti se\\b", "పొరపాటున", "गलती से"),
      any(money, "\\d{3,}"),
      50,
    ),
  ),
  receive_with_pin: pattern(
    near(
      any(
        "(?:enter|use|type|put) (?:your )?(?:upi )?m?pin\\b", "\\bscan\\b", "\\bpin (?:enter|kott)", "\\bpin dal",
        "పిన్ (?:ఎంటర్|కొట్ట|నమోదు)", "స్కాన్", "पिन (?:डाल|दर्ज)", "स्कैन",
      ),
      any(
        "\\b(?:to )?(?:receive|get|claim)\\b", "\\brefund\\b", "\\bcashback\\b", "\\bcredit(?:ed)?\\b", "\\bmoney will come\\b", "\\byou(?: will|'ll) get\\b", "\\bvastayi\\b", "\\bmilega\\b", "\\bmilenge\\b",
        "వస్తాయి", "వస్తుంది", "పొంద", "రీఫండ్", "క్యాష్‌బ్యాక్", "मिलेंगे", "मिलेगा", "पाने", "प्राप्त", "रिफंड", "कैशबैक",
      ),
      50,
    ),
  ),
  payment_request: pattern(
    "\\bcollect request\\b", "\\bpayment request\\b", "\\bhas requested (?:money|rs|₹)", "\\brequested (?:rs|₹)", "\\brequesting (?:rs|₹|money)",
    "\\b(?:accept|approve) (?:the |this |my )?(?:upi |payment )?request\\b", "పేమెంట్ రిక్వెస్ట్", "కలెక్ట్ రిక్వెస్ట్", "पेमेंट रिक्वेस्ट", "कलेक्ट रिक्वेस्ट",
  ),
  kyc: pattern(
    "\\be?-?kyc\\b", near("\\b(?:pan|aadhaar|aadhar)\\b", any("\\bupdate\\b", "\\blink(?:ed)?\\b", "\\bexpir")),
    "కేవైసీ", "కెవైసి", "केवाईसी",
  ),
  account_block: pattern(near(account, becomesBlocked, 60), "नंबर बंद हो", near(any("\\be?-?kyc\\b", "కేవైసీ", "केवाईसी"), becomesBlocked, 60)),
  remote_app: pattern(
    "\\banydesk\\b", "\\bteam ?viewer\\b", "\\bquick ?support\\b", "\\brust ?desk\\b", "\\bscreen ?shar", "\\.apk\\b", "\\bapk\\b", near("\\b(?:install|download)(?:ing)?\\b", "\\bapp\\b", 30), "ఎనీడెస్క్", "एनीडेस्क",
  ),
  parcel: pattern(parcel),
  parcel_problem: pattern(
    near(
      parcel,
      any(
        "\\bon hold\\b", "\\bheld\\b", "\\bstuck\\b", "\\bseized\\b", "\\bfailed\\b", "\\breturned\\b", "\\bincomplete\\b", "\\bincorrect\\b", "\\bwrong address\\b", "\\bcould not be delivered\\b", "\\bagipoyindi\\b", "\\bruk ga",
        "ఆగిపోయి", "పట్టుకు", "తప్పు", "रुक गई", "रुक गया", "रुका", "रोक", "पकड़", "गलत",
      ),
      60,
    ),
  ),
  power_cut: pattern(
    near(
      electricity,
      any("\\bdisconnect", "\\bstopped\\b", "ఆపేస్తా", "ఆపివే", "\\bcut\\b", "\\bcut off\\b", "\\bcat ho", "\\bkat ja", "కట్ (?:అవ|చే)", "నిలిపివే", "తొలగి", "कट ", "काट ", "काटी", "काट दी", "बंद"),
      70,
    ),
  ),
  prize: pattern(
    "\\blottery\\b", "\\blucky draw\\b", "\\bkbc\\b", "\\bjackpot\\b", near("\\bwon\\b", any("\\bprize\\b", "\\brs\\b", "₹", "\\blakhs?\\b", "\\bcrores?\\b", "\\biphone\\b", "\\bcar\\b", "\\bgift\\b")),
    "\\bclaim (?:your )?(?:prize|gift|reward)", near("\\breward points?\\b", any("\\bexpir", "\\bredeem", "\\bclaim"), 60), "\\bnumber (?:has )?won\\b", "\\bselected for .{0,30}\\bprize\\b",
    "లాటరీ", "లక్కీ డ్రా", "బహుమతి (?:గెలు|వచ్చ)", "लॉटरी", "लकी ड्रॉ", "आपका नंबर .{0,20}जीत", "इनाम (?:जीत|मिला|निकला)",
  ),
  fee: pattern(
    "\\b(?:registration|processing|joining|activation|clearance|customs|security|training|file|redelivery|delivery) (?:fees?|charges?|deposit|duty)\\b", near("\\b(?:gst|tax)\\b", give, 25), "\\badvance (?:fee|payment)\\b",
    "(?:రిజిస్ట్రేషన్|ప్రాసెసింగ్) ఫీజు", "(?:रजिस्ट्रेशन|प्रोसेसिंग) (?:फीस|शुल्क)",
  ),
  easy_money: pattern(
    near(
      any("\\bpart[- ]?time\\b", "\\bwork from home\\b", "\\bonline (?:job|work|task)s?\\b", "\\bghar baithe\\b", "\\bintlo undi\\b", "\\blik(?:e|ing) (?:youtube )?videos\\b", "పార్ట్ ?టైమ్", "ఇంట్లో (?:నుంచి|నుండి|ఉండి|కూర్చుని)", "पार्ट ?टाइम", "घर बैठे"),
      any("\\bearn", "\\bper day\\b", "\\bdaily\\b", "\\bincome\\b", "\\bkama", "\\bsampadinch", "₹", "\\brs\\b", "సంపాదించ", "రోజుకు", "कमाएं", "कमाओ", "कमाई", "रोज"),
      60,
    ),
    "\\bdata entry (?:job|work)\\b", "\\btyping (?:job|work)\\b", "\\b(?:make|earn) (?:rs |₹ ?)?\\d[\\d,]* ?(?:rs|rupees)? (?:every|per|a) (?:day|week)\\b",
    near("\\b(?:simple|easy|online|daily) tasks?\\b", any("\\bdaily\\b", "\\bearn", "₹", "\\brs\\b", "\\bper (?:day|task)\\b"), 80),
    near(any("\\binvest", "\\btrading\\b", "\\bcrypto\\b", "\\bstock (?:tips|market)\\b", "\\bipo\\b"), any("\\bdouble\\b", "\\bguarante", "\\bprofits?\\b", "\\breturns\\b", "\\bgood money\\b", "\\bvip\\b"), 60),
    near("(?:పెట్టుబడి|ట్రేడింగ్)", "(?:లాభం|రెట్టింపు|గ్యారంటీ)", 50), near("(?:निवेश|ट्रेडिंग)", "(?:मुनाफा|दोगुना|गारंटी)", 50),
  ),
  loan_offer: pattern(
    near("\\bloan\\b", any("\\bapproved\\b", "\\binstant\\b", "\\bsanctioned\\b", "\\bno documents?\\b", "\\bdocuments?\\b", "\\bminutes?\\b"), 40),
    near("(?:లోన్|రుణం)", "(?:మంజూరు|వెంటనే|అప్రూవ్)"), near("लोन", "(?:मंजूर|तुरंत|अप्रूव)"),
  ),
  new_number: pattern(
    "\\bnew (?:phone )?number\\b", "\\bfriend'?s'? (?:phone|mobile|number)\\b", "\\bphone (?:is |got |was )?(?:lost|broken|stolen|damaged)\\b", "\\blost my phone\\b", "\\bphone fell\\b", "\\bmessage me on this number\\b", "దోస్త్ నంబర్", "ఫ్రెండ్ (?:ఫోన్|నంబర్)", "दोस्त का (?:फोन|नंबर)", "\\bkotha number\\b", "\\bnaya number\\b", "\\bphone poyindi\\b",
    "కొత్త నంబర", "ఫోన్ (?:పోయి|పాడ|పగిలి)", "नया नंबर", "फोन (?:खो|टूट|खराब|चोरी)",
  ),
  emergency: pattern(
    "\\baccident\\b", "\\bhospital\\b", "\\bemergency\\b", "\\bsurgery\\b", "\\bicu\\b", "\\bin trouble\\b", "ఇబ్బందిలో", "मुसीबत में", "\\bpolice station\\b", "పోలీస్ స్టేషన్", "पुलिस स्टेशन", "యాక్సిడెంట్", "ప్రమాద", "ఆసుపత్రి", "హాస్పిటల్", "एक्सीडेंट", "दुर्घटना", "अस्पताल", "हॉस्पिटल",
  ),
  personal_number: pattern(
    near(
      any("\\bcall\\b", "\\bcontact\\b", "\\bwhatsapp\\b", "\\bphone\\b", "కాల్", "ఫోన్", "సంప్రదించ", "వాట్సాప్", "कॉल", "फोन", "संपर्क", "व्हाट्सएप"),
      "(?<!\\d)(?:\\+?91[- ]?|0)?[6-9]\\d{4}[- ]?\\d{5}(?!\\d)",
      50,
    ),
  ),
  urgency: pattern(
    "\\bimmediate", "\\burgent", "\\bright now\\b", "\\btonight\\b", "\\bwithin \\d+ ?(?:hours?|hrs?|minutes?|mins?)\\b", "\\blast (?:chance|warning)\\b", "\\bfinal notice\\b", "\\bventane\\b", "\\bturant\\b", "\\bjaldi\\b",
    "వెంటనే", "అర్జెంట్", "ఈ ?రోజే", "ఈ రాత్రి", "तुरंत", "फौरन", "जल्दी", "अर्जेंट", "आज रात",
  ),
  call_mentioned: pattern("\\bcall", "\\bphone\\b", "కాల్", "ఫోన్", "कॉल", "फोन"),
  safety_advice: pattern(
    "\\bbeware\\b", "\\bstay alert\\b", "\\bawareness\\b", "\\breport (?:it )?(?:to|at|on) 1930\\b", "\\bcall 1930\\b", "\\bis (?:a )?(?:fake|scam|fraud)\\b",
    "జాగ్రత్తగా ఉండండి", "మోసపోకండి", "सावधान", "सतर्क रह",
  ),
};

/**
 * "Do not share your OTP" must not count as asking for the OTP, so advice like
 * that is removed first. Telugu needs nothing here: its "don't" forms are
 * different words (చెప్పకండి, not చెప్పండి).
 */
const adviceNotTo = new RegExp(
  normalizeScript(
    [
      "(?:do not|don't|dont|never|not to|should not|shouldn't) (?:ever )?(?:share|tell|send|give|provide|disclose|pay|transfer|ask|asks|enter|forward)\\b(?:(?! and | but )[^.!?,;\\n]){0,120}",
      "(?:न|ना|नहीं|मत) (?:करें|करो|कीजिए|बताएं|बताओ|बताइए|भेजें|भेजो|भेजिए|दें|दीजिए|मांगते|मांगता|मांगती)",
      "\\b(?:na|mat|nahi) (?:kar(?:e|en|o)|bata(?:o|ye|en|iye)|bhej(?:o|e|en))\\b",
      // Someone promising to pay is not someone asking for money.
      "\\b(?:i|we)(?: will|'ll) (?:send|pay|transfer|give)\\b",
    ].join("|"),
  ),
  "gu",
);

export type Signal = keyof typeof patterns | "unknown_link";

export type Signals = { has: (signal: Signal) => boolean; wordCount: number };

export function findSignals(rawText: string): Signals {
  const links = findLinks(rawText.normalize("NFKC"));
  // Links go first: words inside an address shouldn't trigger patterns.
  const withoutLinks = links.reduce((text, link) => text.replace(link, " "), rawText.normalize("NFKC"));
  const text = normalizeMessage(withoutLinks);
  const requests = text.replace(adviceNotTo, " ");
  const found = new Set<Signal>();

  for (const [id, regex] of Object.entries(patterns) as [Signal, RegExp][]) {
    // These need the full text: secrecy itself is a "don't tell" sentence.
    const needsFullText = id === "secrecy" || id === "safety_advice";
    if (regex.test(needsFullText ? text : requests)) found.add(id);
  }
  if (links.some((link) => !isKnownSite(link))) found.add("unknown_link");
  if (links.some((link) => /\.apk\b/i.test(link))) found.add("remote_app");

  return {
    has: (signal) => found.has(signal),
    wordCount: text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length,
  };
}
