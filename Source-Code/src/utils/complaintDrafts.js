import { toMoney, roundMoney, calcPriceBreakdown } from "./compare";

export const DRAFT_STORAGE_KEY = "comparebuy_complaint_draft_v1";

const TODAY = new Date().toISOString().slice(0, 10);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const INR_FORMATTER = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export function formatINR(value) {
  return INR_FORMATTER.format(toMoney(value));
}

export function fmtDateIN(iso) {
  if (!iso || typeof iso !== "string") return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  if (monthIdx < 0 || monthIdx > 11) return iso;
  return `${Number(d)} ${MONTHS[monthIdx]} ${y}`;
}

export const COMPLAINT_ISSUES = [
  {
    id: "overcharging",
    label: "Overcharging",
    tagline: "Charged above MRP or extra undisclosed fees",
    shortSubject: "overcharging above the printed MRP / advertised price",
    lawBasis: "Section 2(47) (Unfair Trade Practices) and Section 2(9)(ii) (Right to be Informed) of the Consumer Protection Act, 2019, read with applicable provisions of the Legal Metrology (Packaged Commodities) Rules regarding maximum retail price",
    groundPoints: [
      "Charging a price higher than the printed Maximum Retail Price (MRP) or agreed selling price amounts to an unfair trade practice under Section 2(47) of the Consumer Protection Act, 2019.",
      "Adding undisclosed mandatory charges or extra fees without informing the consumer beforehand violates the consumer's Right to be Informed under Section 2(9)(ii) of the Act.",
      "Under applicable Legal Metrology rules, selling a pre-packed commodity above its declared retail sale price is prohibited.",
    ],
    defaultRemedies: ["excess_refund", "bill_correction"],
  },
  {
    id: "defective",
    label: "Defective Products",
    tagline: "Faulty, damaged, or non-working items",
    shortSubject: "supply of a defective product and failure to resolve the defect",
    lawBasis: "Section 2(10) (Definition of 'Defect'), Section 2(9)(vi) (Right to Consumer Redressal), and Section 38 (Powers of District Commission) of the Consumer Protection Act, 2019",
    groundPoints: [
      "Supplying goods that suffer from a defect in quality, workmanship, or performance amounts to supplying defective goods as defined under Section 2(10) of the Consumer Protection Act, 2019.",
      "Denial of timely repair, replacement, or refund for a defective product constitutes a deficiency in service under Section 2(11) of the Act and violates the Right to Redressal.",
      "The Opposite Party is liable to make good the loss and compensate the consumer under the provisions of the Consumer Protection Act, 2019.",
    ],
    defaultRemedies: ["replacement", "full_refund"],
  },
  {
    id: "billing",
    label: "Incorrect Billing",
    tagline: "Wrong, duplicate, or inflated bill amounts",
    shortSubject: "incorrect and inflated billing for the said purchase / service",
    lawBasis: "Section 2(11) (Deficiency in Service), Section 2(47) (Unfair Trade Practices), Section 2(9)(ii) (Right to be Informed), and Section 2(9)(vi) (Right to Redressal) of the Consumer Protection Act, 2019",
    groundPoints: [
      "Raising an invoice with incorrect amounts, duplicate entries, or unauthorised charges constitutes a deficiency in service under Section 2(11) of the Consumer Protection Act, 2019.",
      "Billing a consumer for charges not agreed to or services not rendered amounts to an unfair trade practice and violates the Right to be Informed under Section 2(9)(ii) of the Act.",
      "The Consumer Protection Act, 2019 entitles the consumer to a refund of excess money collected and appropriate compensation.",
    ],
    defaultRemedies: ["bill_correction", "excess_refund"],
  },
  {
    id: "misleading",
    label: "Misleading Advertisement",
    tagline: "False claims or exaggerated features in ads",
    shortSubject: "misleading advertisement and false claims made regarding the product / service",
    lawBasis: "Section 2(28) (Misleading Advertisement), Section 2(47) (Unfair Trade Practices), Section 21 (Powers of CCPA regarding false or misleading advertisements), and Section 38 of the Consumer Protection Act, 2019",
    groundPoints: [
      "Publishing or circulating an advertisement containing false claims or concealing important facts about the nature, quality, or features of a product constitutes a misleading advertisement under Section 2(28) of the Consumer Protection Act, 2019.",
      "Advertising a product in a manner that creates a false impression about its standard, quality, or price, and then delivering something different, is an unfair trade practice under Section 2(47) of the Act.",
      "Under Section 21 of the Act, misleading advertisements are subject to strict regulatory action, and affected consumers are entitled to refund and compensation under Section 38.",
    ],
    defaultRemedies: ["full_refund", "ad_compensation"],
  },
  {
    id: "unfair",
    label: "Unfair Trade Practice",
    tagline: "Forced add-ons, 'no refund' stamps, or unfair terms",
    shortSubject: "unfair trade practices and one-sided / deceptive terms imposed on the consumer",
    lawBasis: "Section 2(47) (Unfair Trade Practices), Section 2(46) (Unfair Contracts), Section 2(9)(iii) (Right to Choose), and Section 38 of the Consumer Protection Act, 2019",
    groundPoints: [
      "Forcing a consumer to buy unwanted add-ons, applying deceptive pricing, or using one-sided clauses such as 'No refund under any condition' violates Section 2(47) and Section 2(46) of the Consumer Protection Act, 2019.",
      "Such practices deny the consumer's Right to Choose under Section 2(9)(iii) and cannot override statutory remedies guaranteed by the Act.",
      "The Opposite Party is liable to cease the unfair practice, refund wrongfully retained amounts, and compensate the consumer.",
    ],
    defaultRemedies: ["full_refund", "ad_compensation"],
  },
];

export const PAYMENT_METHODS = ["UPI / Digital Wallet", "Credit / Debit Card", "Net Banking", "Cash", "EMI / Finance"];

export const OFFICIAL_NCH_RESOURCES = [
  {
    id: "nch-call",
    badge: "Toll-Free Call",
    title: "National Consumer Helpline (NCH)",
    value: "1915",
    alt: "Alt: 1800-11-4000 · Short code / SMS: 8800001915",
    desc: "Government of India toll-free helpdesk to register grievances, get legal guidance, and track docket status.",
    href: "tel:1915",
    actionLabel: "Call 1915",
    copyText: "1915",
  },
  {
    id: "nch-portal",
    badge: "Official Portal",
    title: "NCH / INGRAM Online Portal",
    value: "consumerhelpline.gov.in",
    alt: "Department of Consumer Affairs",
    desc: "Submit your complaint draft online with invoice photos and track resolution directly with partner companies.",
    href: "https://consumerhelpline.gov.in",
    actionLabel: "Open NCH Portal ↗",
    copyText: "https://consumerhelpline.gov.in",
  },
  {
    id: "edaakhil",
    badge: "Formal Filing",
    title: "e-Daakhil Consumer Commission Portal",
    value: "edaakhil.nic.in",
    alt: "District / State / National Commissions",
    desc: "File formal consumer complaints electronically, pay nominal filing fees, upload evidence, and attend e-hearings.",
    href: "https://edaakhil.nic.in",
    actionLabel: "Open e-Daakhil ↗",
    copyText: "https://edaakhil.nic.in",
  },
  {
    id: "doca",
    badge: "Regulator Info",
    title: "Department of Consumer Affairs (CCPA)",
    value: "consumeraffairs.nic.in",
    alt: "Laws, Rules & Public Notices",
    desc: "Access official texts of the Consumer Protection Act, 2019, E-Commerce Rules, 2020, and CCPA advisories.",
    href: "https://consumeraffairs.nic.in",
    actionLabel: "Visit DoCA ↗",
    copyText: "https://consumeraffairs.nic.in",
  },
];

export const REMEDY_OPTIONS = [
  { id: "full_refund", label: "Full refund of the amount paid" },
  { id: "excess_refund", label: "Refund of the excess / wrong amount charged" },
  { id: "replacement", label: "Free replacement with a defect-free unit" },
  { id: "repair", label: "Free repair at the company's authorised service centre" },
  { id: "bill_correction", label: "Issue a corrected bill and reverse incorrect charges" },
  { id: "ad_compensation", label: "Compensation for loss and mental harassment" },
  { id: "withdraw_ad", label: "Withdraw/correct the misleading advertisement" },
];

export const BILLING_ERROR_TYPES = [
  "Charged more than the agreed quoted amount",
  "Duplicate charge for the same order / item",
  "Unauthorised add-on or subscription fee added",
  "Incorrect GST / tax amount applied",
  "Charged for an order that was cancelled",
];

export function createDefaultDraftForm() {
  return {
    issueType: "overcharging",
    consumerName: "",
    consumerAddress: "",
    consumerPhone: "",
    consumerEmail: "",
    sellerName: "",
    sellerAddress: "",
    districtName: "",
    product: "",
    brand: "",
    quantity: "1",
    paymentMethod: PAYMENT_METHODS[0],
    ticketId: "",
    unfairDetails: "",
    orderId: "",
    purchaseDate: TODAY,
    complaintDate: TODAY,
    amountPaid: "",
    expectedPrice: "",
    defectDetails: "",
    issueDate: TODAY,
    underWarranty: true,
    warrantyDetails: "",
    billingErrorType: BILLING_ERROR_TYPES[0],
    correctAmount: "",
    adClaim: "",
    actualReceived: "",
    adSource: "Online shopping website / mobile app",
    remedies: [...COMPLAINT_ISSUES[0].defaultRemedies],
    compensationAmount: "2000",
    responseDays: "15",
  };
}

export function sanitizeDraftForm(input) {
  const fallback = createDefaultDraftForm();
  if (!input || typeof input !== "object" || Array.isArray(input)) return fallback;
  const out = { ...fallback };
  for (const key of Object.keys(fallback)) {
    if (key === "remedies" || key === "issueType" || typeof fallback[key] === "boolean") continue;
    const val = input[key];
    if (val !== undefined && val !== null && typeof val !== "object" && typeof val !== "function") {
      out[key] = String(val);
    }
  }
  if (typeof input.issueType === "string" && COMPLAINT_ISSUES.some((i) => i.id === input.issueType)) {
    out.issueType = input.issueType;
  }
  if (Array.isArray(input.remedies)) {
    const clean = input.remedies
      .filter((r) => typeof r === "string" && r.trim())
      .map((r) => r.trim());
    if (clean.length) out.remedies = clean;
  }
  out.underWarranty = typeof input.underWarranty === "boolean" ? input.underWarranty : fallback.underWarranty;
  return out;
}

export function loadDraftForm() {
  const fallback = createDefaultDraftForm();
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return fallback;
    return sanitizeDraftForm(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

export function persistDraftForm(form) {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
    return true;
  } catch {
    return false;
  }
}

export function getIssueMeta(issueType) {
  return COMPLAINT_ISSUES.find((i) => i.id === issueType) || COMPLAINT_ISSUES[0];
}

function moneyOrPlaceholder(val, placeholder) {
  return val !== "" && val !== null && val !== undefined && Number.isFinite(Number(val))
    ? formatINR(val)
    : placeholder;
}

export function calculateDraftAmounts(form) {
  const f = sanitizeDraftForm(form);
  const paid = roundMoney(toMoney(f.amountPaid));
  if (f.issueType === "overcharging") {
    const expected = roundMoney(toMoney(f.expectedPrice));
    const excess = expected > 0 ? roundMoney(Math.max(paid - expected, 0)) : 0;
    return { paid, reference: expected, difference: excess };
  }
  if (f.issueType === "billing") {
    const correct = f.correctAmount !== "" ? roundMoney(toMoney(f.correctAmount)) : paid;
    const excess = f.correctAmount !== "" ? roundMoney(Math.max(paid - correct, 0)) : 0;
    return { paid, reference: correct, difference: excess };
  }
  return { paid, reference: 0, difference: 0 };
}

export function getMissingDraftFields(input) {
  const form = sanitizeDraftForm(input);
  const missing = [];
  if (!form.consumerName.trim()) missing.push("Your full name");
  if (!form.consumerAddress.trim()) missing.push("Your address");
  if (!form.sellerName.trim()) missing.push("Seller / company name");
  if (!form.product.trim()) missing.push("Product / service name");
  if (!form.purchaseDate) missing.push("Purchase date");
  if (form.amountPaid === "" || Number(form.amountPaid) <= 0) missing.push("Amount paid");
  if (form.issueType === "overcharging" && (form.expectedPrice === "" || Number(form.expectedPrice) <= 0)) missing.push("MRP / correct price");
  if (form.issueType === "defective" && !form.defectDetails.trim()) missing.push("Defect description");
  if (form.issueType === "misleading" && (!form.adClaim.trim() || !form.actualReceived.trim())) missing.push("Ad claim & actual item details");
  if (form.issueType === "unfair" && !String(form.unfairDetails || "").trim()) missing.push("Unfair practice details");
  return missing;
}

function issueSpecificNarrative(form, amt) {
  const orderText = form.orderId.trim() ? ` (Order / Invoice No. ${form.orderId.trim()})` : "";
  const dateText = fmtDateIN(form.purchaseDate) || "[Purchase Date]";
  const baseProduct = form.product.trim() || "[Product / Service Name]";
  const brandPart = String(form.brand || "").trim() ? ` (${String(form.brand).trim()})` : "";
  const qtyNum = Number(form.quantity);
  const qtyPart = Number.isInteger(qtyNum) && qtyNum > 1 ? ` — Qty: ${qtyNum}` : "";
  const productText = `${baseProduct}${brandPart}${qtyPart}`;
  const payPart = form.paymentMethod ? ` via ${form.paymentMethod}` : "";
  const ticketNote = String(form.ticketId || "").trim() ? ` Previous grievance / NCH docket reference: ${String(form.ticketId).trim()}.` : "";
  const paidText = moneyOrPlaceholder(amt.paid, "[Amount Paid]");

  if (form.issueType === "overcharging") {
    const expectedText = moneyOrPlaceholder(amt.reference, "[MRP / Advertised Price]");
    const excessText = amt.difference > 0 ? formatINR(amt.difference) : "[Excess Amount]";
    return {
      facts: [
        `That on ${dateText}, the undersigned purchased ${productText} from the Opposite Party / Seller${orderText} and paid a total sum of ${paidText}.`,
        `That while the Maximum Retail Price (MRP) printed on the package / advertised price of the said product was ${expectedText}, the Opposite Party charged and collected ${paidText} — an excess amount of ${excessText} over the lawful / advertised price.`,
        "That charging above the printed MRP or levying extra undeclared charges is arbitrary, unfair, and contrary to established consumer protection and legal metrology norms.",
        "That despite being entitled to transparent pricing, the consumer has been overcharged and made to suffer financial loss and inconvenience.",
      ],
      introLine: "illegal overcharging and excess collection beyond the Maximum Retail Price (MRP) / advertised price",
    };
  }

  if (form.issueType === "defective") {
    const issueDateText = fmtDateIN(form.issueDate) || "shortly after delivery";
    const detailsText = form.defectDetails.trim() || "[Describe the defect in detail]";
    const warrantyText = form.underWarranty
      ? `The product is well within its warranty period${form.warrantyDetails.trim() ? ` (${form.warrantyDetails.trim()})` : ""}.`
      : "The product failed due to inherent manufacturing / quality defects.";
    return {
      facts: [
        `That on ${dateText}, the undersigned purchased ${productText} from the Opposite Party / Seller${orderText} for a consideration of ${paidText}.`,
        `That on ${issueDateText}, it was discovered that the said product suffers from serious defects, namely: ${detailsText}.`,
        `That the said defect renders the product unfit for the purpose for which it was purchased. ${warrantyText}`,
        "That despite reporting the issue and expecting due redressal, the defect has not been resolved to the satisfaction of the consumer, causing inconvenience, harassment, and loss of money's worth.",
      ],
      introLine: "supply of a defective product and failure to provide timely repair, replacement, or refund",
    };
  }

  if (form.issueType === "billing") {
    const correctText = form.correctAmount !== "" ? moneyOrPlaceholder(amt.reference, "") : "[Correct Payable Amount]";
    const excessText = amt.difference > 0 ? `, which is an excess billing of ${formatINR(amt.difference)} over the correct payable amount of ${correctText}` : "";
    const detailsLine = form.correctAmount !== ""
      ? `Whereas the correct payable amount was ${correctText}, the bill raised by the Opposite Party was for ${paidText}${excessText}.`
      : "The amount billed and collected is incorrect and does not reflect the actual agreed charges.";
    return {
      facts: [
        `That on ${dateText}, the undersigned availed / purchased ${productText} from the Opposite Party${orderText} and was billed an amount of ${paidText}.`,
        `That the nature of the billing error is: ${form.billingErrorType}. ${detailsLine}`,
        "That upon scrutiny of the invoice / billing details, it is clear that the Opposite Party has charged amounts not legitimately payable by the consumer.",
        "That the consumer has made bona fide efforts to seek correction of the bill, but the erroneous charges have not been reversed, resulting in financial loss and mental agony.",
      ],
      introLine: "issuance of an incorrect and inflated bill and collection of excess charges",
    };
  }

  if (form.issueType === "unfair") {
    const unfairText = String(form.unfairDetails || "").trim() || "[Describe the unfair practice, forced add-on, or refusal]";
    return {
      facts: [
        `That on ${dateText}, the undersigned purchased / sought to purchase ${productText} from the Opposite Party / Seller${orderText} and paid a sum of ${paidText}${payPart}.`,
        `That the Opposite Party engaged in the following unfair trade practice / imposed unfair terms: ${unfairText}.${ticketNote}`,
        "That deceptive pricing, forced bundling, refusing legitimate warranty/refund rights, or citing one-sided 'No refund ever' clauses are void and prohibited under the Consumer Protection Act, 2019.",
        "That the consumer has suffered financial loss, denial of fair choice, and inconvenience due to the Opposite Party's unlawful conduct.",
      ],
      introLine: "unfair trade practice and imposition of unlawful, one-sided terms",
    };
  }

  const claimText = form.adClaim.trim() || "[Advertisement claim / promise]";
  const actualText = form.actualReceived.trim() || "[What was actually delivered / reality]";
  const sourceText = form.adSource || "[Advertisement source]";
  return {
    facts: [
      `That on ${dateText}, influenced by an advertisement seen on ${sourceText}, the undersigned purchased ${productText} from the Opposite Party${orderText} at a price of ${paidText}${payPart}.`,
      `That the said advertisement / promotional material explicitly represented and claimed: "${claimText}".`,
      `That upon delivery / availment, the consumer found that the reality was completely different, namely: "${actualText}".${ticketNote}`,
      "That such a glaring disparity between the advertised claims and the actual product/service amounts to a misleading advertisement and deceptive trade practice intended to lure consumers into making a purchase.",
    ],
    introLine: "issuing a false and misleading advertisement and making deceptive claims to induce purchase",
  };
}

function buildReliefItems(form, amt, includeCommissionCosts) {
  const paid = amt.paid;
  const excess = amt.difference;
  const comp = toMoney(form.compensationAmount) > 0 ? formatINR(form.compensationAmount) : "[Compensation Amount]";
  const items = [];
  form.remedies.forEach((id) => {
    if (id === "full_refund") items.push(`Refund the full amount of ${formatINR(paid)} paid by the consumer, with applicable interest if delayed.`);
    if (id === "excess_refund" && form.issueType !== "overcharging" && form.issueType !== "billing") items.push(`Refund the excess amount of ${formatINR(excess)} wrongfully charged.`);
    else if (id === "excess_refund" && excess > 0) items.push(`Refund the excess amount of ${formatINR(excess)} collected over and above the lawful / correct price.`);
    else if (id === "excess_refund") items.push("Refund the exact excess amount charged over the lawful / correct price.");
    if (id === "replacement") items.push("Provide a brand-new, defect-free replacement of the product at no additional cost, and bear all transportation/installation charges.");
    if (id === "repair") items.push("Carry out free and complete repair of the product through an authorised service centre within a reasonable time.");
    if (id === "bill_correction") items.push("Withdraw the erroneous bill and issue a revised, accurate invoice reflecting only the correct payable amount.");
    if (id === "ad_compensation") items.push(`Pay compensation of ${comp} towards financial loss, mental harassment, and inconvenience caused.`);
    if (id === "withdraw_ad") items.push("Immediately withdraw or correct the misleading advertisement and publish an appropriate clarification for consumers.");
  });
  if (includeCommissionCosts) {
    items.push("Pay litigation costs of ₹5,000 / actual costs incurred in pursuing this complaint.");
    items.push("Pass any other order(s) as this Hon'ble Commission deems fit and proper in the interest of justice.");
  }
  if (items.length === 0) items.push("Provide appropriate redressal for the grievance as detailed above.");
  return items;
}

export function blocksToPlainText(blocks) {
  return blocks.map((b) => {
    if (b.t === "list") {
      return b.items.map((item, idx) => (b.ordered === false ? `• ${item}` : `${idx + 1}. ${item}`)).join("\n");
    }
    return b.text;
  }).join("\n\n");
}

export function generateComplaintBlocks(input, kind) {
  const form = sanitizeDraftForm(input);
  const issue = getIssueMeta(form.issueType);
  const amt = calculateDraftAmounts(form);
  const { facts } = issueSpecificNarrative(form, amt);
  const reliefItems = buildReliefItems(form, amt, kind === "commission");

  const name = form.consumerName.trim() || "[Your Full Name]";
  const address = form.consumerAddress.trim() || "[Your Complete Postal Address]";
  const phone = form.consumerPhone.trim() || "[Your Phone Number]";
  const email = form.consumerEmail.trim() ? `, Email: ${form.consumerEmail.trim()}` : "";
  const seller = form.sellerName.trim() || "[Seller / Company Name]";
  const sellerAddr = form.sellerAddress.trim() ? form.sellerAddress.trim() : "[Shop Address / Website]";
  const product = form.product.trim() || "[Product / Service Name]";
  const orderLine = form.orderId.trim() ? ` (Order/Invoice No. ${form.orderId.trim()})` : "";
  const compDate = fmtDateIN(form.complaintDate) || "[Date]";
  const days = Number(form.responseDays) > 0 ? Number(form.responseDays) : 15;

  if (kind === "letter") {
    return [
      { t: "date", text: `Date: ${compDate}` },
      { t: "address", text: `To,\nThe Customer Grievance / Nodal Officer,\n${seller}\n${sellerAddr}` },
      { t: "address", text: `From:\n${name}\n${address}\nPhone: ${phone}${email}` },
      { t: "subject", text: `Subject: Formal Consumer Complaint regarding ${issue.shortSubject} — ${product}${orderLine}` },
      { t: "salutation", text: "Dear Sir / Madam," },
      { t: "p", text: "I am writing to formally lodge a consumer complaint regarding the above-referenced purchase. The details and facts of my grievance are set out below:" },
      { t: "list", ordered: true, items: facts },
      { t: "p", text: `The aforesaid conduct is in violation of ${issue.lawBasis}. As a consumer protected under the Consumer Protection Act, 2019, I reserve all rights to approach the Consumer Commission and National Consumer Helpline (1915) if this matter is not resolved promptly.` },
      { t: "p", text: "In view of the facts stated above, I request you to provide the following redressal:" },
      { t: "list", ordered: true, items: reliefItems },
      { t: "p", text: `Kindly treat this complaint on priority and provide a written response / resolution within ${days} days of receipt of this letter, failing which I shall be constrained to approach the National Consumer Helpline (1915) and the appropriate Consumer Disputes Redressal Commission without further notice.` },
      { t: "p", text: "Attached / available for your verification are copies of the invoice / bill, payment proof, and relevant photographs or records." },
      { t: "sign", text: `Yours sincerely,\n\n${name}\nPhone: ${phone}${email}` },
    ];
  }

  if (kind === "notice") {
    return [
      { t: "title", text: "LEGAL NOTICE" },
      { t: "date", text: `Place: ${form.districtName.trim() || "[Your City]"}        Date: ${compDate}` },
      { t: "p", text: "BY REGISTERED POST A.D. / SPEED POST / EMAIL" },
      { t: "address", text: `To,\n${seller}\n${sellerAddr}` },
      { t: "subject", text: `SUBJECT: LEGAL NOTICE FOR ${issue.label.toUpperCase()} REGARDING ${product.toUpperCase()}${orderLine}` },
      { t: "salutation", text: "Sir / Madam," },
      { t: "p", text: `I, ${name}, residing at ${address}, hereby serve upon you this Legal Notice in respect of my grievance against you as follows:` },
      { t: "list", ordered: true, items: facts },
      { t: "p", text: `Under the circumstances stated above, you have engaged in conduct prohibited by ${issue.lawBasis}, and are legally liable to make good the loss caused to me.` },
      { t: "p", text: `Notice is hereby given to you to comply with the following demands within a period of ${days} days from the date of receipt of this notice:` },
      { t: "list", ordered: true, items: reliefItems },
      { t: "p", text: `In the event of your failure to comply with the demands of this Legal Notice within ${days} days, I shall initiate appropriate civil, consumer, and regulatory proceedings against you, including filing a complaint before the competent Consumer Disputes Redressal Commission and reporting to the Central Consumer Protection Authority (CCPA) / National Consumer Helpline, at your sole risk as to costs and consequences thereof.` },
      { t: "sign", text: `Issued by:\n\n${name}\n${address}\nPhone: ${phone}${email}` },
    ];
  }

  const district = form.districtName.trim() || "[District, State]";
  return [
    { t: "title", text: `BEFORE THE HON'BLE DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION, ${district.toUpperCase()}` },
    { t: "subject", text: "CONSUMER COMPLAINT UNDER SECTION 35 OF THE CONSUMER PROTECTION ACT, 2019" },
    { t: "address", text: `IN THE MATTER OF:\n\nComplainant:\n${name}\n${address}\nPhone: ${phone}${email}\n\nVersus\n\nOpposite Party (Seller / Company):\n${seller}\n${sellerAddr}` },
    { t: "salutation", text: "The Complainant respectfully submits as follows:" },
    { t: "subject", text: "1. Particulars of the Parties" },
    { t: "p", text: `The Complainant is a consumer as defined under Section 2(7) of the Consumer Protection Act, 2019, having purchased ${product}${orderLine} from the Opposite Party for a consideration of ${formatINR(amt.paid)} paid on ${fmtDateIN(form.purchaseDate) || "[Purchase Date]"}, for personal use and not for commercial resale. The Opposite Party is the seller / trader / service provider dealing in ${product} and is responsible for the supply and quality of the said goods/services.` },
    { t: "subject", text: "2. Facts of the Case" },
    { t: "list", ordered: true, items: facts },
    { t: "subject", text: "3. Grounds of Complaint" },
    { t: "list", ordered: true, items: issue.groundPoints },
    { t: "subject", text: "4. Jurisdiction and Limitation" },
    { t: "p", text: `This Hon'ble Commission has territorial jurisdiction because the Complainant resides / works within its territorial limits or the cause of action arose within its jurisdiction. The consideration paid for the goods/services is ${formatINR(amt.paid)}, which is within the pecuniary jurisdiction of this Hon'ble District Commission (up to ₹50 lakh under prevailing jurisdiction rules).` },
    { t: "p", text: "This complaint is being filed within the period of limitation of two (2) years from the date on which the cause of action arose, as prescribed under Section 69 of the Consumer Protection Act, 2019. Prior to filing, the Complainant approached the Opposite Party seeking amicable redressal, but no satisfactory resolution was offered." },
    { t: "subject", text: "5. Prayer" },
    { t: "p", text: "In view of the foregoing facts and grounds, it is most respectfully prayed that this Hon'ble Commission may be pleased to pass an order directing the Opposite Party to:" },
    { t: "list", ordered: true, items: reliefItems },
    { t: "p", text: `VERIFICATION: I, ${name}, the Complainant above named, do hereby solemnly affirm and verify that the contents of this complaint are true and correct to my knowledge, information, and belief, and that nothing material has been concealed therefrom.` },
    { t: "sign", text: `Verified at ${form.districtName.trim() || "[City]"} on this ${compDate}.\n\nComplainant\n(${name})\nPhone: ${phone}` },
  ];
}

export function recordToDraftPatch(record) {
  if (!record || typeof record !== "object") return {};
  const opt = (Array.isArray(record.options) && record.options[0] && typeof record.options[0] === "object" && record.options[0]) || {};
  const shop = record.shop || opt.seller || "";
  const totalFromOpt = opt.price !== undefined ? calcPriceBreakdown(opt).total : 0;
  const amount = record.totalPaid || totalFromOpt || "";
  const dateSource = record.purchaseDate || (record.createdAt ? String(record.createdAt).slice(0, 10) : "");
  return {
    product: record.product ? String(record.product) : "",
    brand: (record.brand || opt.brand) ? String(record.brand || opt.brand) : "",
    quantity: opt.quantity !== undefined && opt.quantity !== "" ? String(opt.quantity) : "1",
    sellerName: shop ? String(shop) : "",
    amountPaid: amount !== "" ? String(amount) : "",
    expectedPrice: opt.price !== undefined && opt.price !== "" ? String(roundMoney(opt.price * (Number(opt.quantity) || 1))) : "",
    purchaseDate: dateSource ? String(dateSource) : TODAY,
  };
}
