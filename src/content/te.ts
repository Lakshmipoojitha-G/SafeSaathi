import type { Verdict } from "@/types/check";

/** All Telugu interface text lives here so it is easy to review and correct. */
export const te = {
  appName: "సేఫ్ సాథి",
  tagline: "అనుమానంగా ఉందా? ఇక్కడ అడగండి",
  demoNotice: "ఇది నమూనా మాత్రమే. నిజమైన మెసేజ్‌లను ఇంకా తనిఖీ చేయదు.",
  greeting:
    "నమస్కారం! అనుమానంగా అనిపించిన మెసేజ్‌ను ఇక్కడ పేస్ట్ చేయండి. OTP, PIN, పాస్‌వర్డ్ మాత్రం ఇక్కడ రాయకండి.",
  trySample: "ఒక ఉదాహరణ నొక్కి చూడండి:",
  inputLabel: "అనుమానాస్పద మెసేజ్",
  inputPlaceholder: "మెసేజ్ ఇక్కడ పేస్ట్ చేయండి",
  send: "పంపండి",
  checking: "చూస్తున్నాను…",
  why: "ఎందుకు?",
  whatToDo: "ఇప్పుడు ఏం చేయాలి?",
  sampleTag: "నమూనా",
  error: "సమాధానం రాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.",
  helpline: "డబ్బు పోయిందా? 1930 కి కాల్ చేయండి",
  verdicts: {
    scam: "ఇది మోసం",
    suspicious: "అనుమానాస్పదం",
    no_signs: "మోసం లక్షణాలు కనిపించలేదు",
  } satisfies Record<Verdict, string>,
};
