import type { Messages } from "./types";

export const en: Messages = {
  headline: "Got a strange message? Check it here first.",
  intro: "SafeSaathi helps your family spot scam messages before any money is lost.",
  steps: [
    "Paste the message you received",
    "See if it looks like a scam, and why",
    "Follow the simple steps to stay safe",
  ],
  languageLabel: "Choose language",
  demoNotice: "Demo version: only the three examples get a result for now.",
  greeting:
    "Hello! Paste any message that worries you. Please don't type your OTP, PIN or password here.",
  trySample: "Or try an example:",
  inputLabel: "Message to check",
  inputPlaceholder: "Paste the message here",
  send: "Check",
  checking: "Checking the message",
  notChecked:
    "I can't check this message yet. If you're unsure, don't send money, don't share an OTP, and call your family.",
  error: "Couldn't get an answer. Please try again.",
  helpline: "Lost money? Call 1930",
  whatToDo: "What to do now",
  why: "Why?",
  sampleTag: "Example",
  verdicts: {
    scam: "This is a scam",
    suspicious: "This looks suspicious",
    no_signs: "No scam signs found",
  },
  reasons: {
    digital_arrest_not_real: "There is no such thing as a \"digital arrest\" in law.",
    police_never_ask_money: "The police and CBI don't ask for money over the phone.",
    pressure_and_fear: "They are using fear and hurry to make you pay.",
    unknown_link: "It asks you to open a link you don't know.",
    sender_unclear: "It doesn't say which company sent it.",
    nothing_risky_asked: "It doesn't ask for money, an OTP or a link click.",
  },
  actions: {
    hang_up: "Hang up the call now.",
    do_not_pay_or_share: "Don't send money. Don't share your OTP or PIN.",
    call_family_now: "Call your son or daughter right away.",
    do_not_open_link: "Don't open the link.",
    check_order_with_family: "Check with your family whether you ordered anything.",
    never_share_otp: "Still, never share your OTP or PIN with anyone.",
    call_family_if_unsure: "If you feel unsure, call your son or daughter.",
  },
  samples: {
    police: {
      label: "Police threat",
      text: "I am a CBI officer. There is a case against your Aadhaar. You are under digital arrest. Send money immediately.",
    },
    parcel: {
      label: "Parcel link",
      text: "Your parcel delivery is on hold. Update your address using this link: http://parcel-update.example",
    },
    family: {
      label: "Family message",
      text: "Mom, I have left the office. I will be home by eight.",
    },
  },
};
