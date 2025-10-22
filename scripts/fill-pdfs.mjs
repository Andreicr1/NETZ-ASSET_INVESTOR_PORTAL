import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { readFile as nread } from 'node:fs/promises'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'

async function loadJSON(path){
  return JSON.parse(await (await readFile(path, 'utf-8')))
}

function getFieldByName(form, name){
  try { return form.getField(name) } catch { return null }
}

function setFieldValue(field, value){
  if (!field) return
  const type = field.constructor?.name
  try {
    if (type === 'PDFTextField') field.setText(String(value ?? ''))
    else if (type === 'PDFCheckBox') {
      if (value) field.check(); else field.uncheck()
    } else if (type === 'PDFRadioGroup') {
      if (value) field.select(String(value))
    } else if (type === 'PDFDropdown' || type === 'PDFOptionList') {
      if (value) field.select(String(value))
    }
  } catch {}
}

async function fillAcroform(pdfPath, outPath, mapping, payload, checkboxChoices = {}, postSet){
  const pdfBytes = await readFile(pdfPath)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const form = pdfDoc.getForm()

  if (mapping && typeof mapping === 'object'){
    for (const [appKey, pdfFieldName] of Object.entries(mapping)){
      // resolve nested keys like taxResidencies[0].tin if needed
      let value = payload
      const parts = appKey.split('.')
      try {
        for (const part of parts){
          const m = part.match(/(\w+)\[(\d+)\]/)
          if (m){
            const [, key, idx] = m
            value = (value?.[key] ?? [])[Number(idx)]
          } else {
            value = value?.[part]
          }
        }
      } catch { value = undefined }
      const field = getFieldByName(form, pdfFieldName)
      setFieldValue(field, value)
    }
  }

  // apply checkbox choices if provided
  for (const [name, checked] of Object.entries(checkboxChoices || {})){
    const field = getFieldByName(form, name)
    setFieldValue(field, !!checked)
  }

  if (typeof postSet === 'function'){
    try { await postSet({ pdfDoc, form }) } catch {}
  }
  form.updateFieldAppearances()
  const bytes = await pdfDoc.save()
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, bytes)
}

async function overlayText(pdfPath, outPath, lines){
  const pdfBytes = await readFile(pdfPath)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const pages = pdfDoc.getPages()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)

  // Very basic overlay at top-left of first page as a fallback summary
  const page = pages[0]
  const x = 50
  let y = page.getHeight() - 50
  const size = 10
  for (const line of lines){
    page.drawText(line, { x, y, size, font, color: rgb(0,0,0) })
    y -= 14
    if (y < 50) break
  }
  const bytes = await pdfDoc.save()
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, bytes)
}

function resolvePath(obj, path){
  let value = obj
  for (const part of String(path).split('.')){
    const m = part.match(/(\w+)\[(\d+)\]/)
    if (m){
      const [, key, idx] = m
      value = (value?.[key] ?? [])[Number(idx)]
    } else {
      value = value?.[part]
    }
  }
  return value
}

function template(str, data){
  return String(str).replace(/\{\{([^}]+)\}\}/g, (_, p1) => {
    const v = resolvePath(data, p1.trim())
    return v == null ? '' : String(v)
  })
}

async function overlayWithConfig(pdfPath, outPath, config, data){
  const pdfBytes = await readFile(pdfPath)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const pages = pdfDoc.getPages()
  const pagesCfg = Array.isArray(config?.pages) ? config.pages : []
  for (const p of pagesCfg){
    const pageIndex = Math.max(0, Math.min((pages.length - 1), Number(p.pageIndex || 0)))
    const page = pages[pageIndex]
    for (const draw of (p.draw || [])){
      const text = template(draw.text || '', data)
      if (!text) continue
      page.drawText(text, {
        x: Number(draw.x || 50),
        y: Number(draw.y || 50),
        size: Number(draw.size || 10),
        font,
        color: rgb(0, 0, 0)
      })
    }
  }
  const out = await pdfDoc.save()
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, out)
}

async function run(){
  const base = join(process.cwd(), 'public', 'templates')
  const fieldsDir = join(base, '_fields')
  let mapping
  try {
    mapping = await loadJSON(join(fieldsDir, 'mapping.auto.json'))
  } catch {
    mapping = await loadJSON(join(fieldsDir, 'mapping.suggested.json'))
  }

  const payloadPath = process.argv[2] || join(process.cwd(), 'scripts', 'sample-payload.json')
  const sample = await loadJSON(payloadPath)

  // Ensure expected structure and defaults so frontend missing fields don't break filling
  const investorType = (sample.investorType === 'company' ? 'company' : 'individual')
  const formData = {
    fullName: '',
    companyName: '',
    address: '',
    email: '',
    phone: '',
    shareClass: '',
    subscriptionAmount: '',
    isUsCitizen: 'no',
    isPEP: 'no',
    isPep: 'no',
    cpf: '',
    cnpj: '',
    sourceOfFunds: '',
    sourceOfWealth: '',
    wealthDetails: '',
    employerName: '',
    taxResidencies: [],
    registeredOffice: '',
    ...(sample.formData || {})
  }
  const signers = Array.isArray(sample.signers) && sample.signers.length
    ? sample.signers
    : (
        investorType === 'company'
          ? [{ name: formData.fullName || formData.companyName || '' }]
          : [{ name: formData.fullName || '' }]
      )
  const checkboxChoices = sample.checkboxChoices || {}
  const outBase = join(process.cwd(), 'public', 'generated')

  // Try combined packs first (preferred). If present, fill and return.
  const packIndividuals = join(base, 'Individuals', 'Subscription Pack Individuals.pdf')
  const packCompanies = join(base, 'Companies', 'Subscription Pack Companies.pdf')

  // Helper to check if a file exists
  async function exists(p){
    try { await readFile(p); return true } catch { return false }
  }

  const hasIndividuals = await exists(packIndividuals)
  const hasCompanies = await exists(packCompanies)

  async function fillCombinedIndividuals(){
    const out = join(outBase, 'Subscription_Pack_Individuals_filled.pdf')
    const map = mapping['Subscription Pack Individuals.pdf'] || {}
    await fillAcroform(
      packIndividuals,
      out,
      map,
      formData,
      {},
      async ({ form }) => {
        // Share class A2/B2 and amounts
        const cls = String(formData.shareClass || '').toUpperCase()
        const amount = formData.subscriptionAmount || ''
        const a2 = getFieldByName(form, 'Amount Class A2')
        const b2 = getFieldByName(form, 'Amount Class B2')
        setFieldValue(a2, '')
        setFieldValue(b2, '')
        if (cls === 'A') setFieldValue(a2, amount)
        if (cls === 'B') setFieldValue(b2, amount)
        const shareRadio = getFieldByName(form, 'Share Class')
        if (shareRadio && shareRadio.constructor?.name === 'PDFRadioGroup'){
          if (cls === 'A') setFieldValue(shareRadio, 'A2')
          if (cls === 'B') setFieldValue(shareRadio, 'B2')
        }
        // US Person radio
        const usPerson = getFieldByName(form, 'USPersonOptions')
        if (usPerson && usPerson.constructor?.name === 'PDFRadioGroup'){
          const isUS = String(formData.isUsCitizen || '').toLowerCase() === 'yes'
          setFieldValue(usPerson, isUS ? 'Yes' : 'No')
        }
        // PEP radio
        const pep = getFieldByName(form, 'PEP')
        if (pep && pep.constructor?.name === 'PDFRadioGroup'){
          const isPep = String(formData.isPEP || formData.isPep || '').toLowerCase() === 'yes'
          setFieldValue(pep, isPep ? 'Yes' : 'No')
        }
        // Signers (Name of Subscriber fields and dates when present)
        const s1 = signers?.[0]
        const s2 = signers?.[1]
        setFieldValue(getFieldByName(form, 'Name of Subscriber'), s1?.name || formData.fullName || '')
        setFieldValue(getFieldByName(form, 'Date'), s1?.date || '')
        if (s2){
          setFieldValue(getFieldByName(form, 'Name of Subscriber 2'), s2?.name || '')
          setFieldValue(getFieldByName(form, 'Date 2'), s2?.date || '')
        }
      }
    )
    return out
  }

  async function fillCombinedCompanies(){
    const out = join(outBase, 'Subscription_Pack_Companies_filled.pdf')
    const map = mapping['Subscription Pack Companies.pdf'] || {}
    await fillAcroform(
      packCompanies,
      out,
      map,
      formData,
      {},
      async ({ form }) => {
        // Share class A2/B2 and amounts
        const cls = String(formData.shareClass || '').toUpperCase()
        const amount = formData.subscriptionAmount || ''
        const a2 = getFieldByName(form, 'Amount Class A2')
        const b2 = getFieldByName(form, 'Amount Class B2')
        setFieldValue(a2, '')
        setFieldValue(b2, '')
        if (cls === 'A') setFieldValue(a2, amount)
        if (cls === 'B') setFieldValue(b2, amount)
        const shareRadio = getFieldByName(form, 'Share Class')
        if (shareRadio && shareRadio.constructor?.name === 'PDFRadioGroup'){
          if (cls === 'A') setFieldValue(shareRadio, 'A2')
          if (cls === 'B') setFieldValue(shareRadio, 'B2')
        }
        // US Person radio
        const usPerson = getFieldByName(form, 'USPersonOptions')
        if (usPerson && usPerson.constructor?.name === 'PDFRadioGroup'){
          const isUS = String(formData.isUsCitizen || '').toLowerCase() === 'yes'
          setFieldValue(usPerson, isUS ? 'Yes' : 'No')
        }
        // PEP radio
        const pep = getFieldByName(form, 'PEP')
        if (pep && pep.constructor?.name === 'PDFRadioGroup'){
          const isPep = String(formData.isPEP || formData.isPep || '').toLowerCase() === 'yes'
          setFieldValue(pep, isPep ? 'Yes' : 'No')
        }
        // Company signers
        const s1 = signers?.[0]
        const s2 = signers?.[1]
        setFieldValue(getFieldByName(form, 'Name of Signatory'), s1?.name || '')
        setFieldValue(getFieldByName(form, 'Capacity 1'), s1?.capacity || '')
        setFieldValue(getFieldByName(form, 'Date'), s1?.date || '')
        if (s2){
          setFieldValue(getFieldByName(form, 'Name of Signatory 2'), s2?.name || '')
          setFieldValue(getFieldByName(form, 'Capacity 2'), s2?.capacity || '')
          setFieldValue(getFieldByName(form, 'Date2'), s2?.date || '')
        }
        // Entity name
        const entityNameField = getFieldByName(form, 'Name of Account')
        setFieldValue(entityNameField, formData.companyName || formData.fullName || '')
        // Registered office typo variants
        setFieldValue(getFieldByName(form, 'Registered Office'), formData.registeredOffice || formData.address || '')
        setFieldValue(getFieldByName(form, 'Registerd Office'), formData.registeredOffice || formData.address || '')
      }
    )
    return out
  }

  // If combined pack exists for the given investor type, prefer it and skip legacy forms
  if (investorType === 'individual' && hasIndividuals){
    await fillCombinedIndividuals()
    console.log(`Filled PDFs written to ${outBase}`)
    return
  }
  if (investorType === 'company' && hasCompanies){
    await fillCombinedCompanies()
    console.log(`Filled PDFs written to ${outBase}`)
    return
  }

  // Legacy path: 1) FATCA/CRS (individual form used for individuals). If company, skip or map representative.
  const fatcaPdf = join(base, 'FATCA_CRS_individual_self_cert_final_Dec_15.pdf')
  const fatcaOut = join(outBase, 'FATCA_CRS_filled.pdf')
  await fillAcroform(
    fatcaPdf,
    fatcaOut,
    mapping['FATCA_CRS_individual_self_cert_final_Dec_15.pdf'],
    formData,
    {},
    async ({ form }) => {
      // FATCA extra logic: row1 type = CPF/CNPJ per investorType and TIN from cpf/cnpj (fallback taxResidencies[0].tin)
      const typeField = getFieldByName(form, 'Tax reference number typeRow1')
      const numField = getFieldByName(form, 'Tax reference numberRow1')
      const countryField = getFieldByName(form, 'Countrycountries of tax residencyRow1')
      const isCompany = String(investorType) === 'company'
      setFieldValue(typeField, isCompany ? 'CNPJ' : 'CPF')
      const tin = (formData.taxResidencies?.[0]?.tin)
        || (isCompany ? formData.cnpj : formData.cpf)
      setFieldValue(numField, tin || '')
      // Ensure row1 country present if available
      if (formData.taxResidencies?.[0]?.country) setFieldValue(countryField, formData.taxResidencies[0].country)
    }
  )

  // 2) KYC Questionnaire
  const kycPdf = join(base, 'KYC Client Questionnaire - Feb 2022.pdf')
  const kycOut = join(outBase, 'KYC_Questionnaire_filled.pdf')
  // KYC yes/no logic via optional config
  let kycLogic = null
  try {
    kycLogic = JSON.parse(await readFile(join(fieldsDir, 'kyc.logic.json'), 'utf-8'))
  } catch {}
  const kycChoices = { ...(checkboxChoices?.['KYC Client Questionnaire - Feb 2022.pdf'] || {}) }
  if (kycLogic) {
    // US Citizen yes/no
    if (String(formData.isUsCitizen || '').toLowerCase() === 'yes'){
      if (kycLogic.usCitizen?.yes) kycChoices[kycLogic.usCitizen.yes] = true
      if (kycLogic.usCitizen?.no) kycChoices[kycLogic.usCitizen.no] = false
    } else {
      if (kycLogic.usCitizen?.no) kycChoices[kycLogic.usCitizen.no] = true
      if (kycLogic.usCitizen?.yes) kycChoices[kycLogic.usCitizen.yes] = false
    }
    // PEP yes/no
    if (String(formData.isPEP || '').toLowerCase() === 'yes' || String(formData.isPep || '').toLowerCase() === 'yes'){
      if (kycLogic.pep?.yes) kycChoices[kycLogic.pep.yes] = true
      if (kycLogic.pep?.no) kycChoices[kycLogic.pep.no] = false
    } else {
      if (kycLogic.pep?.no) kycChoices[kycLogic.pep.no] = true
      if (kycLogic.pep?.yes) kycChoices[kycLogic.pep.yes] = false
    }
  }
  await fillAcroform(
    kycPdf,
    kycOut,
    mapping['KYC Client Questionnaire - Feb 2022.pdf'],
    formData,
    kycChoices
  )

  // 3) Main Subscription Documents with signatories
  const subPdf = join(base, 'Netz_Private_Credit_Fund_-_Main_Subscription_Documents_-_FINAL Compacted.pdf')
  const subOut = join(outBase, 'Subscription_Package_filled.pdf')

  // extend mapping with signer fields
  const subMap = { ...mapping['Netz_Private_Credit_Fund_-_Main_Subscription_Documents_-_FINAL Compacted.pdf'] }
  // Always fill signer row 1
  subMap['signers[0].name'] = 'NameRow1'
  subMap['signers[0].date'] = 'DateRow1'
  subMap['signers[0].capacity'] = 'CapacityRow1'
  // If company and we have a 2nd signer, fill row 2
  if (investorType === 'company' && signers?.[1]){
    subMap['signers[1].name'] = 'NameRow2'
    subMap['signers[1].date'] = 'DateRow2'
    subMap['signers[1].capacity'] = 'CapacityRow2'
  }

  // Merge provided checkbox choices with auto rules
  const subAutoChoices = {}
  // If investor is not US citizen, check Non-US person box
  if (String(formData.isUsCitizen || '').toLowerCase() !== 'yes'){
    subAutoChoices['NonUS Person and NonCayman Islands Resident I amWe are neither a citizen'] = true
  }
  const subChoices = {
    ...(checkboxChoices?.['Netz_Private_Credit_Fund_-_Main_Subscription_Documents_-_FINAL Compacted.pdf'] || {}),
    ...subAutoChoices,
  }

  await fillAcroform(
    subPdf,
    subOut,
    subMap,
    { ...formData, signers },
    subChoices,
    async ({ form }) => {
      // Only fill classes A2 or B2 and their adjacent amount fields
      const cls = String(formData.shareClass || '').toUpperCase()
      const amount = formData.subscriptionAmount || ''
      // Clear all class markers just in case
      const fieldsToClear = ['A1','A2','B1','B2','C','N']
      for (const fn of fieldsToClear){
        const f = getFieldByName(form, fn); if (f) setFieldValue(f, '')
      }
      // Determine targets
      if (cls === 'A'){
        const a2 = getFieldByName(form, 'A2'); setFieldValue(a2, 'X')
        // Near A2 amount field in extracted list has suffix _2
        const amtA2 = getFieldByName(form, 'Amount in US dollars2USD 100000  USD 10000_2')
        setFieldValue(amtA2, amount)
      } else if (cls === 'B'){
        const b2 = getFieldByName(form, 'B2'); setFieldValue(b2, 'X')
        // Near B2 amount field in extracted list has suffix _4
        const amtB2 = getFieldByName(form, 'Amount in US dollars2USD 100000  USD 10000_4')
        setFieldValue(amtB2, amount)
      }
    }
  )

  // 4) Source of Funds and Wealth Form (no AcroForm) - overlay fallback
  const sowPdf = join(base, 'Source_of_Funds_and_Wealth_Form.pdf')
  const sowOut = join(outBase, 'SOW_filled.pdf')
  // Try optional overlay config for precise placement, fallback to summary overlay
  try {
    const cfgPath = join(fieldsDir, 'Source_of_Funds_and_Wealth_Form.overlay.json')
    const cfg = JSON.parse(await readFile(cfgPath, 'utf-8'))
    await overlayWithConfig(sowPdf, sowOut, cfg, { formData })
  } catch {
    const lines = [
      `Source of Wealth: ${formData.sourceOfWealth || ''}`,
      `Source of Funds: ${formData.sourceOfFunds || ''}`,
      `Wealth Details: ${formData.wealthDetails || ''}`,
      `Employer Name: ${formData.employerName || ''}`,
      `Investor Name: ${formData.fullName || formData.companyName || ''}`
    ]
    await overlayText(sowPdf, sowOut, lines)
  }

  console.log(`Filled PDFs written to ${outBase}`)
}

run().catch(e => { console.error(e); process.exit(1) })
