type FormDataShape = any;

function normalizePhone(p: string | undefined): string {
  if (!p) return '';
  return String(p).replace(/\s+/g, ' ').trim();
}

function formatDate(d: string | Date | undefined): string {
  try {
    const date = typeof d === 'string' ? new Date(d) : (d as Date);
    if (!date || isNaN(date.getTime())) return '';
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return '';
  }
}

const SOURCE_OF_FUNDS_LABELS: Record<string, string> = {
  salary: 'Salário',
  pension: 'Pensão',
  business_income: 'Receita Empresarial',
  investment_income: 'Rendimento de Investimentos',
  investment_redemption: 'Resgate de Investimentos',
  asset_sale: 'Venda de Ativos',
  savings: 'Poupança',
  gift: 'Doação',
  other: 'Outro',
};

const SOURCE_OF_WEALTH_LABELS: Record<string, string> = {
  savings: 'Poupança',
  investment_activity: 'Atividades de Investimento',
  asset_sale: 'Venda de Ativos',
  divorce_settlement: 'Divisão em divórcio',
  salary: 'Salários',
  insurance_claim: 'Indenização de Seguros',
  corporate_profit: 'Lucros e Dividendos',
  court_settlement: 'Indenização Judicial',
  inheritance: 'Herança',
  life_policy_maturity: 'Vencimento de seguro de vida',
  gift: 'Presentes',
  other: 'Outros',
};

function shareClassLabel(code?: string): string {
  if (!code) return '';
  const c = String(code).trim().toUpperCase();
  if (c === 'A' || c === 'A2') return 'Classe A2 - Acumulação';
  if (c === 'B' || c === 'B2') return 'Classe B2 - Distribuição';
  return c;
}

export function buildIndividualTemplatePrefill(form: FormDataShape, signerName: string) {
  const today = formatDate(new Date());
  const customFields: Array<{ name: string; value: string }> = [
    { name: 'Name of Subscriber', value: signerName || form?.fullName || '' },
    { name: 'Tax Identification Number', value: form?.cpf || '' },
    { name: 'Date of Birth', value: formatDate(form?.birthDate) },
    { name: 'Place of Birth', value: form?.cityOfBirth || '' },
    { name: 'City of Birth', value: form?.cityOfBirth || '' },
    { name: 'Country of Birth', value: form?.countryOfBirth || '' },
    { name: 'Nationality', value: form?.nationality || '' },
    { name: 'Address', value: form?.address || '' },
    { name: 'City', value: form?.city || '' },
    { name: 'State', value: form?.state || '' },
    { name: 'Post Code', value: form?.zipCode || '' },
    { name: 'Country', value: form?.country || '' },
    { name: 'Email', value: form?.email || '' },
    { name: 'Telephone', value: normalizePhone(form?.phone) },
    { name: 'Bank Name', value: form?.bank?.name || '' },
    { name: 'Bank Location', value: form?.bank?.location || '' },
    { name: 'Bank Account Number  IBAN', value: form?.bank?.iban || '' },
    { name: 'Source of Funds', value: SOURCE_OF_FUNDS_LABELS[form?.sourceOfFunds] || '' },
    { name: 'Source of Wealth', value: SOURCE_OF_WEALTH_LABELS[form?.sourceOfWealth] || '' },
    { name: 'Other Sources Details', value: form?.otherSourcesDetails || '' },
    { name: 'US TIN Number', value: form?.ustin || '' },
    { name: 'Share Class', value: shareClassLabel(form?.shareClass) },
    { name: 'Date', value: today },
    { name: 'Date 2', value: today },
  ];

  // Remove vazios para evitar sobrescrever com vazio
  const filtered = customFields.filter((f) => typeof f.value === 'string' && f.value.length > 0);

  return { customFields: filtered };
}

export function buildCompanyTemplatePrefill(form: FormDataShape, signerName: string) {
  const today = formatDate(new Date());
  const companyName = form?.companyName || form?.tradeName || form?.fullName || '';
  const legalRep = form?.legalRepresentativeName || signerName || '';
  const legalRepCpf = form?.legalRepresentativeCpf || '';
  const legalRepPosition = form?.legalRepresentativePosition || '';

  const customFields: Array<{ name: string; value: string }> = [
    // Company core data
    { name: 'Name of Subscriber', value: companyName },
    { name: 'Registerd Office', value: form?.companyAddress || form?.address || '' },
    { name: 'Registered Office', value: form?.companyAddress || form?.address || '' },
    { name: 'Coutry of Formation', value: form?.country || '' },
    { name: 'Place of Establishment', value: form?.city || '' },
    { name: 'Date of Establishment', value: formatDate(form?.incorporationDate) },
    { name: 'LegalForm', value: form?.legalForm || '' },
    { name: 'Email', value: form?.email || '' },
    { name: 'Telephone', value: normalizePhone(form?.phone) },
    // Banking
    { name: 'Bank Name', value: form?.bank?.name || '' },
    { name: 'Bank Location', value: form?.bank?.location || '' },
    { name: 'Bank Account Number  IBAN', value: form?.bank?.iban || '' },
    // Investment / subscription
    { name: 'Share Class', value: shareClassLabel(form?.shareClass) },
    { name: 'Subscription Amount in Words', value: form?.subscriptionAmount || '' },
    // Signatory
    { name: 'Name of Signatory', value: legalRep },
    { name: 'Capacity 1', value: legalRepPosition },
    { name: 'Date', value: today },
    { name: 'Date2', value: today },
    // Tax/CRS basic
    { name: 'Tax Identification Number', value: form?.cnpj || form?.taxId || '' },
    { name: 'Country', value: form?.country || '' },
    { name: 'Post Code', value: form?.zipCode || '' },
    // Optional narrative fields
    { name: 'Comments  Other Information if necessary', value: form?.otherSourcesDetails || '' },
    { name: 'Other Sources Details', value: form?.otherSourcesDetails || '' },
    // Source of Wealth (label)
    { name: 'SourceOfWealth Options', value: SOURCE_OF_WEALTH_LABELS[form?.sourceOfWealth] || '' },
  ];

  const filtered = customFields.filter((f) => typeof f.value === 'string' && f.value.length > 0);
  return { customFields: filtered };
}
