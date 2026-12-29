<p align="center">
  <img src="./Source-Code/public/logo.svg" alt="CompareBuy logo" width="96" height="96" />
</p>

# CompareBuy_Legal_app

**Domain:** CompareBuy — a consumer purchase comparison and legal awareness platform (CompareBuy – Legal Awareness).

## Problem Description and solution

**Problem:** Lack of accessible awareness about consumer purchase comparison records may lead to confusion or poor decisions.

**Solution:** This solution offers clear educational content that helps users understand the issue and possible lawful next steps.

## Application and Outcome/Use

> Users can enter relavent details for consumer purchase comparison record,examine calculated or side-by-side results, and make a better informed choice

This is supported by the comparison form (`PurchaseForm` / `ComparisonTool`), calculated cost breakdowns and value scores (`src/utils/compare.js`), saved records (`src/utils/storage.js`), and side-by-side comparison pages.

## How the app addresses it

- **Purchase comparison records:** Users record purchase details and compare costs/terms side by side; records are saved locally in the browser (`localStorage`).
- **Clear educational content:** Plain-language consumer rights, red flags, checklists, and FAQs in Simple English and सरल हिन्दी, plus an interactive quiz.
- **Lawful next steps:** Practical steps after a purchase problem (written seller contact, official dispute channels, evidence keeping) and guided draft templates for a seller complaint letter, legal notice, and consumer commission complaint.

Legal content is general awareness information, not legal advice.

## Run and build

The React + Vite application lives in `Source-Code/`:

```powershell
cd Source-Code
npm.cmd install
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
```
