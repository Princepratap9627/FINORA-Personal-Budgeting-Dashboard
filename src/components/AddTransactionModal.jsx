import { useState, useRef } from 'react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'
import { IconCheck, IconFile, IconUpload } from './Icons.jsx'
import { CATEGORIES, PAYMENT_METHODS } from '../lib/constants.js'
import { autoCategorize, RULE_MAP } from '../lib/rulesEngine.js'
import { toDateKey } from '../lib/money.js'

const TODAY_STR = toDateKey(new Date())

const METHODS = [
  { id: 'manual', label: 'Manual entry', ready: true },
  { id: 'screenshot', label: 'Screenshot', ready: true },
  { id: 'csv', label: 'CSV import', ready: false },
  { id: 'shared', label: 'Shared payment', ready: true },
]

const CONTEXT_OPTIONS = ['In-store', 'Online', 'Unknown']

const EMPTY = {
  amount: '',
  merchant: '',
  date: toDateKey(new Date()),
  category: 'Food',
  paymentMethod: 'UPI',
  context: 'Unknown',
  type: 'expense',
  note: '',
}

const EXCLUDED_MERCHANT_TERMS = [
  'google pay', 'gpay', 'phonepe', 'paytm', 'bhim', 'amazon pay', 'whatsapp pay',
  'hdfc', 'sbi', 'icici', 'axis bank', 'kotak', 'pnb', 'bank of baroda',
  'paid to', 'payment successful', 'transaction details', 'upi ref', 'ref no',
  'completed', 'debited from', 'paid via', 'transferred to', 'bill paid'
]

function parseOCRText(text) {
  if (!text) return { merchant: '', amount: '', date: '', paymentMethod: 'UPI', context: 'Unknown', confidence: 'low' }

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const lowerText = text.toLowerCase()

  // 1. Payment Method Detection
  let paymentMethod = 'UPI'
  if (/google\s*pay|gpay|phonepe|paytm|bhim|upi/i.test(text)) {
    paymentMethod = 'UPI'
  } else if (/visa|mastercard|card|credit|debit/i.test(text)) {
    paymentMethod = 'Card'
  } else if (/cash|atm/i.test(text)) {
    paymentMethod = 'Cash'
  } else if (/neft|rtgs|imps|bank\s*transfer|account\s*transfer/i.test(text)) {
    paymentMethod = 'Bank transfer'
  }

  // 2. Transaction Context Detection
  let context = 'Unknown'
  const inStoreSignals = /vishal\s*mega\s*mart|supermarket|hypermarket|store|pos|retail|mart|counter|outlet|bill\s*no|receipt|cashier/i
  const onlineSignals = /swiggy|zomato|amazon|flipkart|myntra|ajio|order\s*#|delivery|website|online\s*order|app\s*purchase/i

  if (inStoreSignals.test(text)) {
    context = 'In-store'
  } else if (onlineSignals.test(text)) {
    context = 'Online'
  }

  // 3. Merchant Extraction
  let merchant = ''
  for (const rule of RULE_MAP) {
    for (const kw of rule.keywords) {
      if (lowerText.includes(kw)) {
        merchant = kw.charAt(0).toUpperCase() + kw.slice(1)
        break
      }
    }
    if (merchant) break
  }

  if (!merchant) {
    if (lowerText.includes('vishal mega mart')) merchant = 'Vishal Mega Mart'
    else if (lowerText.includes('dmart')) merchant = 'DMart'
    else if (lowerText.includes('reliance smart')) merchant = 'Reliance Smart'
  }

  if (!merchant && lines.length > 0) {
    const candidate = lines.find((line) => {
      const l = line.toLowerCase()
      if (EXCLUDED_MERCHANT_TERMS.some((term) => l.includes(term))) return false
      if (/^[0-9₹$.,\s-/:]+$/.test(line)) return false
      return line.length >= 3 && line.length <= 40
    })
    if (candidate) {
      merchant = candidate.replace(/[^a-zA-Z0-9\s&'-]/g, '').trim()
    }
  }

  // 4. Candidate-Based Amount Parser (Preserves full integer e.g. 2,033.16 -> 2033.16)
  const amountCandidates = []

  // Pattern A: Currency-prefixed numbers (Paid ₹2,033.16, ₹2,033.16, Rs 2033.16, INR 2033.16)
  const currencyRegex = /(?:paid|total|amount|rs\.?|inr|₹|re\.?)\s*[:=]?\s*₹?\s*([0-9\s,]+(?:\.[0-9]{1,2})?)/gi
  let match
  while ((match = currencyRegex.exec(text)) !== null) {
    const rawVal = match[1].replace(/[\s,]/g, '')
    const val = parseFloat(rawVal)
    if (!isNaN(val) && val > 0) {
      amountCandidates.push({ val, raw: match[1], score: 50 + (match[1].includes('.') ? 30 : 0) })
    }
  }

  // Pattern B: Raw Rupee symbol prefix
  const rupeeRegex = /₹\s*([0-9\s,]+(?:\.[0-9]{1,2})?)/gi
  while ((match = rupeeRegex.exec(text)) !== null) {
    const rawVal = match[1].replace(/[\s,]/g, '')
    const val = parseFloat(rawVal)
    if (!isNaN(val) && val > 0) {
      amountCandidates.push({ val, raw: match[1], score: 40 + (match[1].includes('.') ? 30 : 0) })
    }
  }

  // Pattern C: Standalone numeric sequences
  const genericRegex = /\b([0-9]{1,3}(?:[,. ][0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)\b/g
  while ((match = genericRegex.exec(text)) !== null) {
    const rawVal = match[1].replace(/[\s,]/g, '')
    const val = parseFloat(rawVal)
    if (!isNaN(val) && val > 0) {
      const strVal = String(Math.floor(val))
      if (strVal.length >= 9) continue // Exclude 9+ digit UPI IDs
      if (val >= 2024 && val <= 2027 && !match[1].includes('.')) continue // Exclude Year
      if (/^\d{8}$/.test(strVal)) continue // Exclude DDMMYYYY
      amountCandidates.push({ val, raw: match[1], score: match[1].includes('.') ? 20 : 10 })
    }
  }

  let amount = ''
  let confidence = 'low'

  if (amountCandidates.length > 0) {
    amountCandidates.sort((a, b) => b.score - a.score)
    const best = amountCandidates[0]
    amount = best.val
    confidence = best.score >= 50 ? 'high' : 'medium'
  }

  // 5. Date Extraction
  let date = ''
  const monthMap = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', sept: '09', oct: '10', nov: '11', dec: '12' }
  const alphaDateMatch = text.match(/(\d{1,2})\s+([a-zA-Z]{3,9})\s+(\d{4})/)
  if (alphaDateMatch) {
    const day = alphaDateMatch[1].padStart(2, '0')
    const mStr = alphaDateMatch[2].toLowerCase().slice(0, 3)
    const month = monthMap[mStr]
    const year = alphaDateMatch[3]
    if (month) {
      const iso = `${year}-${month}-${day}`
      date = iso <= TODAY_STR ? iso : TODAY_STR
    }
  }

  if (!date) {
    const dmyMatch = text.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/)
    if (dmyMatch) {
      const iso = `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`
      date = iso <= TODAY_STR ? iso : TODAY_STR
    } else {
      const isoMatch = text.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
      if (isoMatch) {
        const iso = `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`
        date = iso <= TODAY_STR ? iso : TODAY_STR
      }
    }
  }

  return { merchant, amount, date, paymentMethod, context, confidence }
}

function preprocessImage(imageFile) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const scale = 2.0
      canvas.width = img.width * scale
      canvas.height = img.height * scale

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      for (let i = 0; i < data.length; i += 4) {
        const avg = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
        const factor = 1.2
        const adjusted = Math.min(255, Math.max(0, (avg - 128) * factor + 128))
        data[i] = adjusted
        data[i + 1] = adjusted
        data[i + 2] = adjusted
      }
      ctx.putImageData(imageData, 0, 0)
      canvas.toBlob((blob) => resolve(blob || imageFile), 'image/png')
    }
    img.onerror = () => resolve(imageFile)
    img.src = URL.createObjectURL(imageFile)
  })
}

export default function AddTransactionModal({ onClose, onSave }) {
  const [method, setMethod] = useState('manual')
  const [form, setForm] = useState(EMPTY)
  const [saved, setSaved] = useState(false)
  const [suggestedRule, setSuggestedRule] = useState(null)
  const [errors, setErrors] = useState({})

  // OCR state
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [ocrStatus, setOcrStatus] = useState('idle') // idle | processing | success | partial | warning | error
  const [ocrMessage, setOcrMessage] = useState('')
  const fileInputRef = useRef(null)

  // Shared Payment state
  const [sharedForm, setSharedForm] = useState({
    merchant: '',
    totalPayment: '',
    people: '2',
    yourShare: '',
    date: toDateKey(new Date()),
    category: 'Food',
    paymentMethod: 'UPI',
    context: 'Unknown',
    type: 'expense',
    note: '',
  })
  const [sharedSuggestedRule, setSharedSuggestedRule] = useState(null)

  function updateForm(field, value) {
    setErrors((prev) => ({ ...prev, [field]: null }))
    if (field === 'merchant') {
      const match = autoCategorize(value)
      if (match.matchedRule) {
        setForm((current) => ({ ...current, merchant: value, category: match.category }))
        setSuggestedRule(match.category)
      } else {
        setForm((current) => ({ ...current, merchant: value, category: value ? 'Needs Review' : current.category }))
        setSuggestedRule(null)
      }
    } else {
      setForm((current) => ({ ...current, [field]: value }))
      if (field === 'category') {
        setSuggestedRule(null)
      }
    }
  }

  function updateSharedForm(field, value) {
    setErrors((prev) => ({ ...prev, [field]: null }))
    setSharedForm((current) => {
      const next = { ...current, [field]: value }
      if (field === 'merchant') {
        const match = autoCategorize(value)
        if (match.matchedRule) {
          next.category = match.category
          setSharedSuggestedRule(match.category)
        } else {
          next.category = value ? 'Needs Review' : next.category
          setSharedSuggestedRule(null)
        }
      }
      if (field === 'totalPayment' || field === 'people') {
        const total = Number(field === 'totalPayment' ? value : current.totalPayment)
        const count = Number(field === 'people' ? value : current.people)
        if (total > 0 && count >= 2) {
          next.yourShare = (total / count).toFixed(2)
        }
      }
      return next
    })
  }

  function handleEqualSplit() {
    const total = Number(sharedForm.totalPayment)
    const count = Number(sharedForm.people)
    if (total > 0 && count >= 2) {
      const share = (total / count).toFixed(2)
      setSharedForm((prev) => ({ ...prev, yourShare: String(share) }))
      setErrors((prev) => ({ ...prev, yourShare: null }))
    }
  }

  function validateCommon(m, amt, dateStr) {
    const errs = {}
    if (!m || !m.trim()) {
      errs.merchant = 'Merchant is required'
    }
    const numAmt = Number(amt)
    if (!amt || isNaN(numAmt) || numAmt <= 0) {
      errs.amount = 'Amount must be greater than 0'
    }
    if (!dateStr) {
      errs.date = 'Date is required'
    } else if (dateStr > TODAY_STR) {
      errs.date = `Date cannot be in the future (${TODAY_STR})`
    }
    return errs
  }

  function handleManualSubmit(event) {
    event.preventDefault()
    const errs = validateCommon(form.merchant, form.amount, form.date)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    const match = autoCategorize(form.merchant)
    const finalCategory = form.category === 'Needs Review' ? (match.matchedRule ? match.category : 'Other') : form.category
    const finalStatus = match.matchedRule ? 'confirmed' : 'needs-review'

    onSave({
      id: `tx-${Date.now()}`,
      merchant: form.merchant.trim(),
      amount: Number(form.amount),
      type: form.type,
      date: form.date,
      category: finalCategory,
      paymentMethod: form.paymentMethod,
      context: form.context,
      status: finalStatus,
      note: form.note.trim(),
      source: 'manual',
    })
    setSaved(true)
  }

  function handleImageSelect(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.match(/^image\/(png|jpeg|jpg)$/i)) {
      setOcrStatus('error')
      setOcrMessage('Invalid image file. Please upload a PNG, JPG, or JPEG image.')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setOcrStatus('idle')
    setOcrMessage('')
  }

  function handleClearImage() {
    setImageFile(null)
    setImagePreview(null)
    setOcrStatus('idle')
    setOcrMessage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleRunOCR() {
    if (!imageFile || ocrStatus === 'processing') return
    setOcrStatus('processing')
    setOcrMessage('Reading screenshot…')

    try {
      const Tesseract = await import('tesseract.js')
      let result = await Tesseract.recognize(imageFile, 'eng')
      let text = result?.data?.text || ''
      let extracted = parseOCRText(text)

      // Multi-pass fallback if Pass 1 yield is low confidence or missing key values
      if ((!extracted.amount || extracted.confidence === 'low') && imageFile) {
        try {
          const preprocessedBlob = await preprocessImage(imageFile)
          const pass2Result = await Tesseract.recognize(preprocessedBlob, 'eng')
          const pass2Text = pass2Result?.data?.text || ''
          const pass2Extracted = parseOCRText(pass2Text)
          if (pass2Extracted.amount && (!extracted.amount || pass2Extracted.confidence === 'high')) {
            extracted = pass2Extracted
          }
        } catch {
          // Keep Pass 1 extracted values
        }
      }

      let cat = form.category
      let ruleMatch = null
      if (extracted.merchant) {
        const match = autoCategorize(extracted.merchant)
        if (match.matchedRule) {
          cat = match.category
          ruleMatch = match.category
        } else {
          cat = 'Needs Review'
        }
      }

      setForm((prev) => ({
        ...prev,
        merchant: extracted.merchant || prev.merchant || '',
        amount: extracted.amount ? String(extracted.amount) : prev.amount || '',
        date: extracted.date || prev.date || TODAY_STR,
        category: cat,
        paymentMethod: extracted.paymentMethod || prev.paymentMethod || 'UPI',
        context: extracted.context || prev.context || 'Unknown',
      }))
      setSuggestedRule(ruleMatch)

      if (extracted.merchant && extracted.amount && extracted.confidence === 'high') {
        setOcrStatus('success')
        setOcrMessage('Screenshot details extracted. Please review before saving.')
      } else if (extracted.merchant || extracted.amount) {
        setOcrStatus('warning')
        setOcrMessage('⚠️ Please verify extracted details.')
      } else {
        setOcrStatus('partial')
        setOcrMessage("Couldn't read all details. Please check the fields manually.")
      }
    } catch (err) {
      console.error('OCR Error:', err)
      setOcrStatus('error')
      setOcrMessage("Couldn't read this screenshot. Please enter the details manually.")
    }
  }

  function handleScreenshotSubmit(event) {
    event.preventDefault()
    const errs = validateCommon(form.merchant, form.amount, form.date)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    const match = autoCategorize(form.merchant)
    const finalCategory = form.category === 'Needs Review' ? (match.matchedRule ? match.category : 'Other') : form.category
    const finalStatus = match.matchedRule ? 'confirmed' : 'needs-review'

    onSave({
      id: `tx-${Date.now()}`,
      merchant: form.merchant.trim(),
      amount: Number(form.amount),
      type: form.type,
      date: form.date,
      category: finalCategory,
      paymentMethod: form.paymentMethod,
      context: form.context,
      status: finalStatus,
      note: form.note.trim() ? `[Screenshot] ${form.note.trim()}` : 'Added via screenshot OCR',
      source: 'screenshot',
    })
    setSaved(true)
  }

  function handleSharedSubmit(event) {
    event.preventDefault()
    const errs = {}
    if (!sharedForm.merchant || !sharedForm.merchant.trim()) {
      errs.merchant = 'Merchant is required'
    }
    const total = Number(sharedForm.totalPayment)
    if (!sharedForm.totalPayment || isNaN(total) || total <= 0) {
      errs.totalPayment = 'Total payment must be greater than 0'
    }
    const people = Number(sharedForm.people)
    if (!sharedForm.people || isNaN(people) || people < 2 || !Number.isInteger(people)) {
      errs.people = 'Number of people must be an integer of at least 2'
    }
    const share = Number(sharedForm.yourShare)
    if (!sharedForm.yourShare || isNaN(share) || share <= 0) {
      errs.yourShare = 'Your share must be greater than 0'
    } else if (share > total) {
      errs.yourShare = 'Your share cannot exceed total payment'
    }
    if (!sharedForm.date) {
      errs.date = 'Date is required'
    } else if (sharedForm.date > TODAY_STR) {
      errs.date = `Date cannot be in the future (${TODAY_STR})`
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    const match = autoCategorize(sharedForm.merchant)
    const finalCategory = sharedForm.category === 'Needs Review' ? (match.matchedRule ? match.category : 'Other') : sharedForm.category
    const finalStatus = match.matchedRule ? 'confirmed' : 'needs-review'

    const sharedNoteText = `Shared payment · Total ₹${total} · ${people} people`
    const finalNote = sharedForm.note.trim()
      ? `${sharedForm.note.trim()} (${sharedNoteText})`
      : sharedNoteText

    onSave({
      id: `tx-${Date.now()}`,
      merchant: sharedForm.merchant.trim(),
      amount: share, // CRITICAL: Saved amount is user's share!
      type: sharedForm.type,
      date: sharedForm.date,
      category: finalCategory,
      paymentMethod: sharedForm.paymentMethod,
      context: sharedForm.context,
      status: finalStatus,
      note: finalNote,
      source: 'shared',
    })
    setSaved(true)
  }

  return (
    <Modal
      title="Add transaction"
      subtitle="Manual entry, local browser OCR screenshot extraction, or shared expense split."
      onClose={onClose}
      wide
    >
      {saved ? (
        <div className="flex flex-col items-center py-10 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-income/15 text-income border border-income/30">
            <IconCheck size={20} />
          </div>
          <h3 className="text-lg font-bold text-ink">Transaction saved</h3>
          <p className="mt-1.5 max-w-sm text-xs text-muted">
            It is now part of your client-side transaction ledger and updates financial totals instantly.
          </p>
          <Button className="mt-6" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {METHODS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMethod(item.id)
                  setErrors({})
                }}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
                  method === item.id
                    ? 'border-accent/40 bg-accent-dim text-ink font-semibold shadow-sm'
                    : 'border-line/60 bg-surface-2/40 text-muted hover:bg-surface-2 hover:text-ink'
                }`}
              >
                <span className="block font-semibold">{item.label}</span>
                <span className="mt-0.5 block text-[10px] text-faint">
                  {item.ready ? 'Available' : 'Coming soon'}
                </span>
              </button>
            ))}
          </div>

          {/* MANUAL ENTRY TAB */}
          {method === 'manual' ? (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <Field label="Amount (₹)" error={errors.amount}>
                <input
                  required
                  min="1"
                  step="any"
                  type="number"
                  value={form.amount}
                  onChange={(event) => updateForm('amount', event.target.value)}
                  className={inputClass(errors.amount)}
                  placeholder="e.g. 450"
                />
              </Field>
              <Field label="Merchant" error={errors.merchant}>
                <input
                  required
                  value={form.merchant}
                  onChange={(event) => updateForm('merchant', event.target.value)}
                  className={inputClass(errors.merchant)}
                  placeholder="Swiggy, Uber, Amazon, Airtel…"
                />
                {suggestedRule ? (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-income font-medium">
                    ⚡ Auto-categorized as <strong className="font-semibold text-ink">{suggestedRule}</strong> by FINORA Rules Engine
                  </p>
                ) : form.merchant.trim() ? (
                  <p className="mt-1.5 text-xs text-warning font-medium">
                    Category set to Needs Review (no matching rule)
                  </p>
                ) : null}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date" error={errors.date}>
                  <input
                    type="date"
                    required
                    max={TODAY_STR}
                    value={form.date}
                    onChange={(event) => updateForm('date', event.target.value)}
                    className={inputClass(errors.date)}
                  />
                </Field>
                <Field label="Type">
                  <select
                    value={form.type}
                    onChange={(event) => updateForm('type', event.target.value)}
                    className={inputClass()}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Category">
                  <select
                    value={form.category}
                    onChange={(event) => updateForm('category', event.target.value)}
                    className={inputClass()}
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                    <option value="Needs Review">Needs Review</option>
                  </select>
                </Field>
                <Field label="Payment method">
                  <select
                    value={form.paymentMethod}
                    onChange={(event) => updateForm('paymentMethod', event.target.value)}
                    className={inputClass()}
                  >
                    {PAYMENT_METHODS.map((methodName) => (
                      <option key={methodName}>{methodName}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Transaction Context">
                  <select
                    value={form.context}
                    onChange={(event) => updateForm('context', event.target.value)}
                    className={inputClass()}
                  >
                    {CONTEXT_OPTIONS.map((ctx) => (
                      <option key={ctx}>{ctx}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Note (optional)">
                <textarea
                  rows="2"
                  value={form.note}
                  onChange={(event) => updateForm('note', event.target.value)}
                  className={`${inputClass()} resize-none`}
                  placeholder="Additional context…"
                />
              </Field>
              <div className="flex justify-end gap-2 pt-2 border-t border-line/60">
                <Button variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">Save transaction</Button>
              </div>
            </form>
          ) : null}

          {/* SCREENSHOT OCR TAB */}
          {method === 'screenshot' ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-dashed border-line/80 bg-surface-2/30 p-5 text-center">
                <p className="text-xs font-bold text-ink">Upload payment screenshot</p>
                <p className="mt-1 text-[11px] text-faint">Supported formats: PNG, JPG, JPEG</p>
                <p className="mt-2 inline-block rounded-lg bg-surface-2/80 px-3 py-1 text-[10px] font-medium text-accent">
                  🔒 Processed locally in your browser. Your screenshot is not uploaded.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleImageSelect}
                  className="hidden"
                  id="screenshot-input"
                />

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  <label htmlFor="screenshot-input">
                    <span className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-accent/90">
                      <IconUpload size={16} />
                      {imageFile ? 'Change Image' : 'Choose Image'}
                    </span>
                  </label>
                  {imageFile ? (
                    <Button variant="ghost" onClick={handleClearImage} className="text-xs">
                      Clear Image
                    </Button>
                  ) : null}
                </div>

                {imagePreview ? (
                  <div className="mt-4 flex flex-col items-center">
                    <div className="relative max-h-48 max-w-xs overflow-hidden rounded-xl border border-line bg-canvas p-1 shadow-md">
                      <img src={imagePreview} alt="Payment Screenshot Preview" className="h-full w-full object-contain rounded-lg" />
                    </div>
                    <Button
                      className="mt-3"
                      disabled={ocrStatus === 'processing'}
                      onClick={handleRunOCR}
                    >
                      {ocrStatus === 'processing' ? 'Reading screenshot…' : 'Extract details'}
                    </Button>
                  </div>
                ) : null}
              </div>

              {ocrStatus === 'processing' ? (
                <div className="flex items-center justify-center gap-2.5 rounded-xl border border-accent/30 bg-accent-dim p-4 text-xs font-semibold text-accent animate-pulse">
                  <div className="h-4 w-4 rounded-full border-2 border-accent border-t-transparent animate-spin" />
                  Reading screenshot…
                </div>
              ) : null}

              {ocrMessage && ocrStatus !== 'processing' ? (
                <div
                  className={`rounded-xl border p-3.5 text-xs font-medium ${
                    ocrStatus === 'success'
                      ? 'border-income/30 bg-income/10 text-income'
                      : ocrStatus === 'warning'
                      ? 'border-warning/40 bg-warning/15 text-warning font-semibold'
                      : ocrStatus === 'partial'
                      ? 'border-warning/30 bg-warning/10 text-warning'
                      : 'border-expense/30 bg-expense/10 text-expense'
                  }`}
                >
                  {ocrMessage}
                </div>
              ) : null}

              {/* Form fields populated by OCR or manual input */}
              <form onSubmit={handleScreenshotSubmit} className="space-y-4 pt-2 border-t border-line/60">
                <Field label="Amount (₹)" error={errors.amount}>
                  <input
                    required
                    min="0.01"
                    step="any"
                    type="number"
                    value={form.amount}
                    onChange={(event) => updateForm('amount', event.target.value)}
                    className={inputClass(errors.amount)}
                    placeholder="e.g. 2033.16"
                  />
                </Field>
                <Field label="Merchant" error={errors.merchant}>
                  <input
                    required
                    value={form.merchant}
                    onChange={(event) => updateForm('merchant', event.target.value)}
                    className={inputClass(errors.merchant)}
                    placeholder="e.g. Vishal Mega Mart"
                  />
                  {suggestedRule ? (
                    <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-income font-medium">
                      ⚡ Auto-categorized as <strong className="font-semibold text-ink">{suggestedRule}</strong> by FINORA Rules Engine
                    </p>
                  ) : form.merchant.trim() ? (
                    <p className="mt-1.5 text-xs text-warning font-medium">
                      Category set to Needs Review (no matching rule)
                    </p>
                  ) : null}
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Date" error={errors.date}>
                    <input
                      type="date"
                      required
                      max={TODAY_STR}
                      value={form.date}
                      onChange={(event) => updateForm('date', event.target.value)}
                      className={inputClass(errors.date)}
                    />
                  </Field>
                  <Field label="Type">
                    <select
                      value={form.type}
                      onChange={(event) => updateForm('type', event.target.value)}
                      className={inputClass()}
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Category">
                    <select
                      value={form.category}
                      onChange={(event) => updateForm('category', event.target.value)}
                      className={inputClass()}
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                      <option value="Needs Review">Needs Review</option>
                    </select>
                  </Field>
                  <Field label="Payment method">
                    <select
                      value={form.paymentMethod}
                      onChange={(event) => updateForm('paymentMethod', event.target.value)}
                      className={inputClass()}
                    >
                      {PAYMENT_METHODS.map((methodName) => (
                        <option key={methodName}>{methodName}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Transaction Context">
                    <select
                      value={form.context}
                      onChange={(event) => updateForm('context', event.target.value)}
                      className={inputClass()}
                    >
                      {CONTEXT_OPTIONS.map((ctx) => (
                        <option key={ctx}>{ctx}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field label="Note (optional)">
                  <textarea
                    rows="2"
                    value={form.note}
                    onChange={(event) => updateForm('note', event.target.value)}
                    className={`${inputClass()} resize-none`}
                    placeholder="Additional context…"
                  />
                </Field>
                <div className="flex justify-end gap-2 pt-2 border-t border-line/60">
                  <Button variant="ghost" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Transaction</Button>
                </div>
              </form>
            </div>
          ) : null}

          {/* CSV IMPORT TAB */}
          {method === 'csv' ? (
            <ComingSoon
              icon={<IconFile size={20} />}
              title="Import CSV"
              body="Bank statement and CSV import will land in a later phase. No file is uploaded in Phase 1."
            />
          ) : null}

          {/* SHARED PAYMENT TAB */}
          {method === 'shared' ? (
            <form onSubmit={handleSharedSubmit} className="space-y-4">
              <Field label="Merchant" error={errors.merchant}>
                <input
                  required
                  value={sharedForm.merchant}
                  onChange={(event) => updateSharedForm('merchant', event.target.value)}
                  className={inputClass(errors.merchant)}
                  placeholder="e.g. Dinner, Swiggy, Uber…"
                />
                {sharedSuggestedRule ? (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-income font-medium">
                    ⚡ Auto-categorized as <strong className="font-semibold text-ink">{sharedSuggestedRule}</strong> by FINORA Rules Engine
                  </p>
                ) : sharedForm.merchant.trim() ? (
                  <p className="mt-1.5 text-xs text-warning font-medium">
                    Category set to Needs Review (no matching rule)
                  </p>
                ) : null}
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Total Payment (₹)" error={errors.totalPayment}>
                  <input
                    required
                    min="0.01"
                    step="any"
                    type="number"
                    value={sharedForm.totalPayment}
                    onChange={(event) => updateSharedForm('totalPayment', event.target.value)}
                    className={inputClass(errors.totalPayment)}
                    placeholder="e.g. 2033.16"
                  />
                </Field>
                <Field label="Number of People" error={errors.people}>
                  <input
                    required
                    min="2"
                    step="1"
                    type="number"
                    value={sharedForm.people}
                    onChange={(event) => updateSharedForm('people', event.target.value)}
                    className={inputClass(errors.people)}
                    placeholder="e.g. 2"
                  />
                </Field>
              </div>

              <div className="rounded-xl border border-line/70 bg-surface-2/40 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <Field label="Your Share (₹)" error={errors.yourShare}>
                    <input
                      required
                      min="0.01"
                      step="any"
                      type="number"
                      value={sharedForm.yourShare}
                      onChange={(event) => updateSharedForm('yourShare', event.target.value)}
                      className={inputClass(errors.yourShare)}
                      placeholder="e.g. 1016.58"
                    />
                  </Field>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleEqualSplit}
                    className="self-end mb-0.5 text-xs"
                  >
                    Equal split
                  </Button>
                </div>
                <p className="text-[11px] text-faint">
                  ℹ️ Your share is the amount FINORA will record as your expense.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date" error={errors.date}>
                  <input
                    type="date"
                    required
                    max={TODAY_STR}
                    value={sharedForm.date}
                    onChange={(event) => updateSharedForm('date', event.target.value)}
                    className={inputClass(errors.date)}
                  />
                </Field>
                <Field label="Type">
                  <select
                    value={sharedForm.type}
                    onChange={(event) => updateSharedForm('type', event.target.value)}
                    className={inputClass()}
                  >
                    <option value="expense">Expense</option>
                  </select>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Category">
                  <select
                    value={sharedForm.category}
                    onChange={(event) => updateSharedForm('category', event.target.value)}
                    className={inputClass()}
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                    <option value="Needs Review">Needs Review</option>
                  </select>
                </Field>
                <Field label="Payment method">
                  <select
                    value={sharedForm.paymentMethod}
                    onChange={(event) => updateSharedForm('paymentMethod', event.target.value)}
                    className={inputClass()}
                  >
                    {PAYMENT_METHODS.map((methodName) => (
                      <option key={methodName}>{methodName}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Transaction Context">
                  <select
                    value={sharedForm.context}
                    onChange={(event) => updateSharedForm('context', event.target.value)}
                    className={inputClass()}
                  >
                    {CONTEXT_OPTIONS.map((ctx) => (
                      <option key={ctx}>{ctx}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Note (optional)">
                <textarea
                  rows="2"
                  value={sharedForm.note}
                  onChange={(event) => updateSharedForm('note', event.target.value)}
                  className={`${inputClass()} resize-none`}
                  placeholder="e.g. Team dinner split"
                />
              </Field>

              <div className="flex justify-end gap-2 pt-2 border-t border-line/60">
                <Button variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">Add Transaction</Button>
              </div>
            </form>
          ) : null}
        </>
      )}
    </Modal>
  )
}

function inputClass(error) {
  return `w-full rounded-xl border ${
    error ? 'border-expense bg-expense/5' : 'border-line/80 bg-canvas'
  } px-3.5 py-2.5 text-xs text-ink outline-none transition-colors focus:border-accent/60 placeholder:text-faint`
}

function Field({ label, error, children }) {
  return (
    <label className="block w-full">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
      {error ? <p className="mt-1 text-[11px] font-medium text-expense">{error}</p> : null}
    </label>
  )
}

function ComingSoon({ icon, title, body }) {
  return (
    <div className="rounded-2xl border border-dashed border-line/80 bg-surface-2/30 px-5 py-8 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-muted">{icon}</div>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs text-muted leading-relaxed">{body}</p>
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-widest text-accent">Coming soon</p>
    </div>
  )
}
