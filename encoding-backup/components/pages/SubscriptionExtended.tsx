import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpTrayIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  EyeIcon,
  GlobeAltIcon,
  MapPinIcon,
  PencilIcon,
  PencilSquareIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { FileUpload } from "../FileUpload";
import { FormFooter } from "../FormFooter";
import { StepIndicator } from "../StepIndicator";
import { Checkbox } from "../ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { makeServerRequest } from "../../utils/api/client";
import { useAuthUser } from "../../utils/use-auth-user";
import {
  createEmbeddedSignature,
  createEmbeddedSignatureWithTemplate,
  getSignatureStatus,
  openDropboxSignOverlay,
} from "../../utils/dropbox-sign";
import {
  buildCompanyTemplatePrefill,
  buildIndividualTemplatePrefill,
} from "../../utils/templates/prefill";
import {
  fetchTemplatesManifest,
  requestFill,
  TemplatesManifest,
} from "../../utils/templates/api";

type InvestorType = "individual" | "company" | null;

interface SubscriptionExtendedProps {
  onComplete: () => void;
}

interface TaxResidency {
  country: string;
  tin: string;
}

interface BankInfo {
  iban: string;
  name: string;
  location: string;
}

interface SubscriptionFormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;

  cpf: string;
  birthDate: string;
  nationality: string;
  countryOfBirth: string;
  cityOfBirth: string;
  occupation: string;

  cnpj: string;
  companyName: string;
  tradeName: string;
  incorporationDate: string;
  companyAddress: string;
  legalRepresentativeName: string;
  legalRepresentativeCpf: string;
  legalRepresentativePosition: string;

  isPEP: "yes" | "no";
  pepDetails: string;
  pepPosition: string;
  pepCountry: string;

  isUsCitizen: "yes" | "no";
  ustin: string;
  taxResidencies: TaxResidency[];

  sourceOfWealth: string;
  sourceOfFunds: string;
  otherSourcesDetails: string;

  subscriptionAmount: string;
  shareClass: "A" | "B";

  bank: BankInfo;

  uploadedFiles: any[];
  termsAccepted: boolean;
}

const SOURCE_OF_WEALTH_OPTIONS = [
  { value: "savings", label: "Poupanca" },
  { value: "investment_activity", label: "Atividades de Investimento" },
  { value: "asset_sale", label: "Venda de Ativos" },
  { value: "divorce_settlement", label: "Divisao em divorcio" },
  { value: "salary", label: "Salarios" },
  { value: "insurance_claim", label: "Indenizacao de Seguros" },
  { value: "corporate_profit", label: "Lucros e Dividendos" },
  { value: "court_settlement", label: "Indenizacao Judicial" },
  { value: "inheritance", label: "Heranca" },
  { value: "life_policy_maturity", label: "Vencimento de seguro de vida" },
  { value: "gift", label: "Presentes" },
  { value: "other", label: "Outros" },
];

const SOURCE_OF_FUNDS_OPTIONS = [
  { value: "salary", label: "Salario" },
  { value: "pension", label: "Pensao" },
  { value: "business_income", label: "Receita empresarial" },
  { value: "investment_income", label: "Rendimento de investimentos" },
  { value: "investment_redemption", label: "Resgate de investimentos" },
  { value: "asset_sale", label: "Venda de ativos" },
  { value: "savings", label: "Poupanca" },
  { value: "gift", label: "Doacao" },
  { value: "other", label: "Outro" },
];

const COUNTRIES = [
  { code: "BR", name: "Brasil" },
  { code: "AR", name: "Argentina" },
  { code: "AU", name: "Australia" },
  { code: "AT", name: "Austria" },
  { code: "BE", name: "Belgica" },
  { code: "CA", name: "Canada" },
  { code: "CL", name: "Chile" },
  { code: "CN", name: "China" },
  { code: "CO", name: "Colombia" },
  { code: "DK", name: "Dinamarca" },
  { code: "AE", name: "Emirados Arabes Unidos" },
  { code: "ES", name: "Espanha" },
  { code: "US", name: "Estados Unidos" },
  { code: "FI", name: "Finlandia" },
  { code: "FR", name: "Franca" },
  { code: "DE", name: "Alemanha" },
  { code: "IE", name: "Irlanda" },
  { code: "IL", name: "Israel" },
  { code: "IT", name: "Italia" },
  { code: "JP", name: "Japao" },
  { code: "LU", name: "Luxemburgo" },
  { code: "MX", name: "Mexico" },
  { code: "NL", name: "Países Baixos" },
  { code: "PE", name: "Peru" },
  { code: "PT", name: "Portugal" },
  { code: "GB", name: "Reino Unido" },
  { code: "CH", name: "Suica" },
  { code: "SE", name: "Suecia" },
  { code: "UY", name: "Uruguai" },
].sort((a, b) => {
  if (a.name === "Brasil") return -1;
  if (b.name === "Brasil") return 1;
  return a.name.localeCompare(b.name, "pt-BR");
});

const initialFormData: SubscriptionFormData = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  country: "",
  zipCode: "",

  cpf: "",
  birthDate: "",
  nationality: "",
  countryOfBirth: "",
  cityOfBirth: "",
  occupation: "",

  cnpj: "",
  companyName: "",
  tradeName: "",
  incorporationDate: "",
  companyAddress: "",
  legalRepresentativeName: "",
  legalRepresentativeCpf: "",
  legalRepresentativePosition: "",

  isPEP: "no",
  pepDetails: "",
  pepPosition: "",
  pepCountry: "",

  isUsCitizen: "no",
  ustin: "",
  taxResidencies: [],

  sourceOfWealth: "",
  sourceOfFunds: "",
  otherSourcesDetails: "",

  subscriptionAmount: "",
  shareClass: "A",

  bank: {
    iban: "",
    name: "",
    location: "",
  },

  uploadedFiles: [],
  termsAccepted: false,
};

const digitsOnly = (value: string) => value.replace(/\D+/g, "");

const formatPhone = (raw: string) => {
  const digits = digitsOnly(raw);
  const parts: string[] = [];
  if (digits.length > 0) parts.push(`+${digits.slice(0, 2)}`);
  if (digits.length > 2) parts.push(digits.slice(2, 4));
  if (digits.length > 4) parts.push(digits.slice(4, 9));
  if (digits.length > 9) parts.push(digits.slice(9, 13));
  return parts.join(" ").trim();
};

const formatCurrency = (raw: string) => {
  const digits = digitsOnly(raw);
  if (!digits) return "";
  const intPart = digits.slice(0, Math.max(0, digits.length - 2)) || "0";
  const decimal = digits.slice(-2).padStart(2, "0");
  const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${formatted}.${decimal}`;
};

const badgeByStatus = (status: string) => {
  switch (status) {
    case "completed":
      return {
        label: "Assinatura concluÃ­da",
        className: "bg-green-100 text-green-700 border-green-200",
      };
    case "pending":
      return {
        label: "Aguardando assinatura",
        className: "bg-yellow-100 text-yellow-700 border-yellow-200",
      };
    case "error":
      return {
        label: "Erro na assinatura",
        className: "bg-red-100 text-red-700 border-red-200",
      };
    default:
      return {
        label: "Assinatura nÃ£o iniciada",
        className: "bg-gray-100 text-gray-700 border-gray-200",
      };
  }
};

type WizardStep = {
  number: number;
  title: string;
  description: string;
};

export function SubscriptionExtended({ onComplete }: SubscriptionExtendedProps) {
  const { userId } = useAuthUser();

  const [investorType, setInvestorType] = useState<InvestorType>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<SubscriptionFormData>(initialFormData);
  const [signerName, setSignerName] = useState("");
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const [signatureRequestId, setSignatureRequestId] = useState<string | null>(null);
  const [signatureId, setSignatureId] = useState<string | null>(null);
  const [signatureStatus, setSignatureStatus] = useState<"idle" | "pending" | "completed" | "error">("idle");
  const [signatureError, setSignatureError] = useState<string | null>(null);
  const [signatureProcessing, setSignatureProcessing] = useState(false);
  const [generatedDocument, setGeneratedDocument] = useState<{ url: string; fileName: string } | null>(null);
  const [taxResidencyCountryToAdd, setTaxResidencyCountryToAdd] = useState<string>("Brasil");
  const [submitting, setSubmitting] = useState(false);
  const [templatesManifest, setTemplatesManifest] = useState<TemplatesManifest | null>(null);
  const [templatesError, setTemplatesError] = useState<string | null>(null);
  const [templatesLoading, setTemplatesLoading] = useState(false);

  const signatureInfo = useMemo(() => badgeByStatus(signatureStatus), [signatureStatus]);

  useEffect(() => {
    if (!signerName) {
      const fallback =
        formData.fullName ||
        formData.legalRepresentativeName ||
        formData.companyName ||
        "";
      if (fallback) setSignerName(fallback);
    }
  }, [
    signerName,
    formData.fullName,
    formData.legalRepresentativeName,
    formData.companyName,
  ]);

  useEffect(() => {
    if (!userId) return;

    const loadLatest = async () => {
      try {
        const data = await makeServerRequest(`/users/${userId}/subscriptions`, "GET");
        const subs: any[] = Array.isArray(data?.subscriptions) ? data.subscriptions : [];
        if (!subs.length) return;
        const latest = subs
          .sort(
            (a, b) =>
              new Date(b.updatedAt || b.createdAt).getTime() -
              new Date(a.updatedAt || a.createdAt).getTime(),
          )[0];
        if (!latest) return;

        setSubscriptionId(latest.id);
        if (typeof latest.currentStep === "number") {
          setCurrentStep(Math.max(0, Math.min(6, latest.currentStep)));
        }
        if (latest.signatureRequestId) setSignatureRequestId(latest.signatureRequestId);
        if (latest.signatureId) setSignatureId(latest.signatureId);
        if (latest.signatureStatus) setSignatureStatus(latest.signatureStatus);
        if (latest.signerName && !signerName) setSignerName(latest.signerName);
        if (latest.investorType) setInvestorType(latest.investorType);
        if (latest.generatedDocumentUrl && latest.signatureDocumentFileName) {
          setGeneratedDocument({
            url: latest.generatedDocumentUrl,
            fileName: latest.signatureDocumentFileName,
          });
        }

        const restored: SubscriptionFormData = { ...formData };
        (Object.keys(restored) as (keyof SubscriptionFormData)[]).forEach((key) => {
          if (key in latest && typeof latest[key] !== "undefined") {
            (restored as Record<keyof SubscriptionFormData, unknown>)[key] = latest[key];
          }
        });
        if (latest.bank && typeof latest.bank === "object") {
          restored.bank = { ...restored.bank, ...latest.bank };
        }
        if (Array.isArray(latest.taxResidencies)) {
          restored.taxResidencies = latest.taxResidencies;
        }
        setFormData(restored);
      } catch (err) {
        console.warn("Falha ao restaurar subscriÃ§Ã£o:", err);
      }
    };

    loadLatest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    const loadManifest = async () => {
      setTemplatesLoading(true);
      try {
        const manifest = await fetchTemplatesManifest();
        if (!cancelled) {
          setTemplatesManifest(manifest);
          setTemplatesError(null);
        }
      } catch (error) {
        if (!cancelled) {
          console.warn("Falha ao carregar manifest de templates:", error);
          setTemplatesError(
            error instanceof Error ? error.message : "Não foi possivel carregar templates."
          );
        }
      } finally {
        if (!cancelled) {
          setTemplatesLoading(false);
        }
      }
    };

    loadManifest();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeTemplate = useMemo(() => {
    const entries = templatesManifest?.templates;
    if (!Array.isArray(entries) || entries.length === 0) return null;
    const desiredKind = (investorType === "company" ? "company" : "individual").toLowerCase();
    const candidates = entries.filter((tpl) => (tpl.kind || "individual").toLowerCase() === desiredKind);
    return (candidates[0] ?? entries[0]) || null;
  }, [templatesManifest, investorType]);

  const steps = useMemo<WizardStep[]>(() => {
    if (investorType === "individual") {
      return [
        { number: 0, title: "Tipo", description: "Selecao do investidor" },
        { number: 1, title: "Dados basicos", description: "Dados pessoais e endereco" },
        { number: 2, title: "Compliance", description: "PEP, FATCA e recursos" },
        { number: 3, title: "SubscriÃ§Ã£o", description: "Valor e dados bancários" },
        { number: 4, title: "Documentos", description: "Envio de comprovantes" },
        { number: 5, title: "Revisão", description: "Conferir informações" },
        { number: 6, title: "Assinatura", description: "Assinatura eletrÃ´nica" },
      ];
    }
    if (investorType === "company") {
      return [
        { number: 0, title: "Tipo", description: "Selecao do investidor" },
        { number: 1, title: "Dados da empresa", description: "Empresa e endereco" },
        { number: 2, title: "Compliance", description: "PEP, FATCA e recursos" },
        { number: 3, title: "SubscriÃ§Ã£o", description: "Valor e dados bancários" },
        { number: 4, title: "Documentos", description: "Envio de comprovantes" },
        { number: 5, title: "Revisão", description: "Conferir informações" },
        { number: 6, title: "Assinatura", description: "Assinatura eletrÃ´nica" },
      ];
    }
    return [{ number: 0, title: "Tipo", description: "Selecione o investidor" }];
  }, [investorType]);

  const totalSteps = Math.max(0, steps.length - 1);

  const updateForm = <K extends keyof SubscriptionFormData>(field: K, value: SubscriptionFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateBank = (field: keyof BankInfo, value: string) => {
    setFormData((prev) => ({ ...prev, bank: { ...prev.bank, [field]: value } }));
  };

  const resolveSignerName = () =>
    signerName || formData.legalRepresentativeName || formData.fullName || formData.companyName || "";

  const persistSubscription = async (status: string, overrides: Record<string, any> = {}) => {
    if (!userId) throw new Error("Usuário não autenticado");

    const payload = {
      investorType,
      ...formData,
      signerName: resolveSignerName(),
      signatureStatus,
      signatureRequestId,
      signatureId,
      generatedDocumentUrl: generatedDocument?.url,
      signatureDocumentFileName: generatedDocument?.fileName,
      currentStep,
      status,
      ...(subscriptionId ? { id: subscriptionId } : {}),
      ...overrides,
    };

    const response = await makeServerRequest("/subscriptions", "POST", {
      userId,
      subscriptionData: payload,
    });

    const newId = response?.subscriptionId || response?.subscription?.id || null;
    if (newId) setSubscriptionId(newId);
    return newId;
  };

  const generateAndUploadPack = async (targetId: string) => {
    if (!userId) {
      throw new Error("Usuário não autenticado");
    }

    const template = activeTemplate;
    if (!template?.key) {
      throw new Error("Template não configurado para este tipo de investidor.");
    }

    const baseFileName = template.downloadFileName || `subscription_${targetId}.pdf`;
    const finalFileName = baseFileName.includes("{subscriptionId}")
      ? baseFileName.replace(/\{subscriptionId\}/gi, targetId)
      : baseFileName;

    const fillResponse = await requestFill({
      subscriptionId: targetId,
      templateKey: template.key,
      fileName: finalFileName,
      fieldsKey: template.fieldsKey,
      payload: {
        investorType: investorType === "company" ? "company" : "individual",
        formData,
        signerName: resolveSignerName(),
      },
    });

    if (!fillResponse?.signedUrl) {
      throw new Error("Falha ao gerar documento de assinatura.");
    }

    const documentInfo = {
      url: fillResponse.signedUrl,
      signedUrl: fillResponse.signedUrl,
      fileName: finalFileName,
    };
    setGeneratedDocument({ url: documentInfo.url, fileName: documentInfo.fileName });

    if (Array.isArray(formData.uploadedFiles) && formData.uploadedFiles.length) {
      const { uploadViaAwsS3 } = await import("../../utils/upload");
      for (const entry of formData.uploadedFiles) {
        const uploadFile =
          entry instanceof File ? entry : entry?.file instanceof File ? entry.file : null;
        if (!uploadFile) continue;
        const category = (entry?.category as string) || "supporting";
        try {
          await uploadViaAwsS3(uploadFile, { userId, subscriptionId: targetId, category });
        } catch (err) {
          console.warn("Erro ao enviar documento:", err);
        }
      }
    }

    return {
      document: documentInfo,
      s3Key: fillResponse.s3Key,
    };
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => {
        const next = Math.min(prev + 1, totalSteps);
        if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        persistSubscription("draft", { currentStep: next }).catch(() => {});
        return next;
      });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => {
        const next = Math.max(prev - 1, 0);
        if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        persistSubscription("draft", { currentStep: next }).catch(() => {});
        return next;
      });
    }
  };

  const handleTypeSelection = (type: InvestorType) => {
    setInvestorType(type);
    const nextStep = type ? 1 : 0;
    setCurrentStep(nextStep);
    persistSubscription("draft", { investorType: type, currentStep: nextStep }).catch(() => {});
  };

  const handleZipCodeSearch = async () => {
    const zip = digitsOnly(formData.zipCode || "");
    if (zip.length !== 8) return;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${zip}/json/`);
      const data = await response.json();
      if (data?.erro) return;
      const address = [data.logradouro, data.bairro].filter(Boolean).join(", ");
      setFormData((prev) => ({
        ...prev,
        address: address || prev.address,
        companyAddress: investorType === "company" ? address || prev.companyAddress : prev.companyAddress,
        city: data.localidade || prev.city,
        state: data.uf || prev.state,
        country: prev.country || "Brasil",
      }));
    } catch (error) {
      console.warn("Falha ao buscar CEP:", error);
    }
  };

  const handlePhoneChange = (value: string) => {
    updateForm("phone", formatPhone(value));
  };

  const handleSubscriptionAmountChange = (value: string) => {
    updateForm("subscriptionAmount", formatCurrency(value));
  };

  const handleAddTaxResidency = () => {
    if (!taxResidencyCountryToAdd) return;
    setFormData((prev) => {
      if (prev.taxResidencies.some((item) => item.country === taxResidencyCountryToAdd)) {
        return prev;
      }
      return {
        ...prev,
        taxResidencies: [...prev.taxResidencies, { country: taxResidencyCountryToAdd, tin: "" }],
      };
    });
  };

  const updateTaxResidency = (index: number, field: keyof TaxResidency, value: string) => {
    setFormData((prev) => ({
      ...prev,
      taxResidencies: prev.taxResidencies.map((entry, idx) =>
        idx === index ? { ...entry, [field]: value } : entry,
      ),
    }));
  };

  const removeTaxResidency = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      taxResidencies: prev.taxResidencies.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveProgress = async () => {
    if (!investorType) return;
    try {
      setSubmitting(true);
      const status =
        signatureStatus === "completed"
          ? "signature_completed"
          : signatureStatus === "pending"
          ? "signature_pending"
          : "draft";
      await persistSubscription(status);
      alert("Progresso salvo com sucesso.");
    } catch (error) {
      console.error("Erro ao salvar progresso:", error);
      alert("Não foi possivel salvar o progresso no momento.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignatureModalComplete = async () => {
    try {
      if (signatureRequestId) {
        const status = await getSignatureStatus(signatureRequestId);
        if (status.status === "completed") {
          setSignatureStatus("completed");
          await persistSubscription("signature_completed", {
            signatureStatus: "completed",
            signatureCompletedAt: new Date().toISOString(),
          });
        } else if (status.status === "pending") {
          setSignatureStatus("pending");
        } else {
          setSignatureStatus("error");
        }
      } else {
        setSignatureStatus("completed");
      }
    } catch (error) {
      console.warn("Falha ao atualizar status da assinatura:", error);
      setSignatureStatus("completed");
    }
  };

  const startSignatureRequest = async (targetId: string, documentUrl: string) => {
    const clientIdEnv = import.meta.env.VITE_DROPBOX_SIGN_CLIENT_ID as string | undefined;
    const template = activeTemplate;
    const manifestTemplateId = template?.dropboxTemplateId;
    const envTemplateId =
      investorType === "company"
        ? (import.meta as any).env?.VITE_DROPBOX_SIGN_TEMPLATE_ID_COMPANY
        : (import.meta as any).env?.VITE_DROPBOX_SIGN_TEMPLATE_ID_INDIVIDUAL;
    const templateId = manifestTemplateId || envTemplateId;
    const signerRole =
      template?.dropboxSignerRole ||
      (import.meta as any).env?.VITE_DROPBOX_SIGN_TEMPLATE_SIGNER_ROLE ||
      "Signer";
    const signerDisplayName = resolveSignerName();
    const documentTitle = template?.displayName
      ? `${template.displayName} - ${targetId}`
      : `Contrato de SubscriÃ§Ã£o - ${targetId}`;

    const prefill =
      investorType === "company"
        ? buildCompanyTemplatePrefill(formData, signerDisplayName)
        : buildIndividualTemplatePrefill(formData, signerDisplayName);

    const signatureResponse = templateId
      ? await createEmbeddedSignatureWithTemplate({
          templateId,
          signerEmail: formData.email,
          signerName: signerDisplayName,
          signerRole,
          title: documentTitle,
          subject: "Assinatura do contrato de subscriÃ§Ã£o",
          clientId: clientIdEnv || undefined,
          customFields: prefill.customFields,
        })
      : await createEmbeddedSignature({
          subscriptionId: targetId,
          signerEmail: formData.email,
          signerName: signerDisplayName,
          documentTitle,
          documentUrl,
          clientId: clientIdEnv || undefined,
          investorType: investorType === "company" ? "company" : "individual",
        });

    setSignatureRequestId(signatureResponse.signatureRequestId);
    setSignatureId(signatureResponse.signatureId);

    await openDropboxSignOverlay(signatureResponse.signatureId, {
      clientId: clientIdEnv,
      onComplete: handleSignatureModalComplete,
      onCancel: () => {},
      onError: (message) => {
        setSignatureError(message);
        setSignatureStatus("error");
      },
    });
  };

  const handleStartSignature = async () => {
    if (!investorType) {
      alert("Selecione o tipo de investidor antes de iniciar a assinatura.");
      return;
    }
    if (!formData.termsAccepted) {
      alert("Aceite os termos antes de iniciar a assinatura.");
      return;
    }
    if (!formData.email) {
      alert("Informe um email valido para o signatario.");
      return;
    }
    if (!resolveSignerName()) {
      alert("Informe o nome do signatario.");
      return;
    }
    if (templatesLoading) {
      alert("Aguarde o carregamento dos templates antes de iniciar a assinatura.");
      return;
    }
    if (!activeTemplate?.key) {
      alert(
        templatesError
          ? `Templates indisponiveis: ${templatesError}`
          : "Nenhum template configurado para este tipo de investidor."
      );
      return;
    }

    try {
      setSignatureProcessing(true);
      setSignatureError(null);
      setSignatureStatus("pending");

      const targetId =
        (await persistSubscription("signature_pending", { signatureStatus: "pending" })) ||
        subscriptionId;

      if (!targetId) {
        throw new Error("Não foi possivel registrar a subscriÃ§Ã£o.");
      }

      const generationResponse = await generateAndUploadPack(targetId);
      const documentUrl = generationResponse?.document?.signedUrl || generatedDocument?.url;

      if (!documentUrl) {
        throw new Error("Documento de assinatura nÃ£o disponivel.");
      }

      await startSignatureRequest(targetId, documentUrl);
    } catch (error: any) {
      console.error("Erro ao iniciar assinatura:", error);
      setSignatureStatus("error");
      setSignatureError(error?.message || "Não foi possivel iniciar a assinatura.");
    } finally {
      setSignatureProcessing(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.termsAccepted) {
      alert("Aceite os termos antes de finalizar.");
      return;
    }
    if (signatureStatus !== "completed") {
      alert("Conclua a assinatura eletrÃ´nica antes de finalizar.");
      return;
    }
    if (!signatureRequestId || !signatureId) {
      alert("Nenhuma assinatura vinculada a esta subscriÃ§Ã£o.");
      return;
    }

    try {
      setSubmitting(true);
      await persistSubscription("pending", {
        signatureStatus: "completed",
        signatureCompletedAt: new Date().toISOString(),
      });
      onComplete();
    } catch (error) {
      console.error("Erro ao finalizar subscriÃ§Ã£o:", error);
      alert("Não foi possivel finalizar a subscriÃ§Ã£o.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderInvestorTypeStep = () => (
    <div className="flex flex-col gap-8">
      <div className="text-center space-y-2">
        <h2 className="text-xl text-[#0f3c6e] font-semibold">Tipo de investidor</h2>
        <p className="text-sm text-[#475569]">Selecione para prosseguir</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => handleTypeSelection("individual")}
          className={`border-2 rounded-[10px] p-6 transition-all duration-200 shadow-sm hover:border-[#154a84] ${
            investorType === "individual" ? "border-[#154a84]" : "border-[#e5eaf2]"
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <UserIcon className="w-12 h-12 text-[#154a84]" strokeWidth={1.5} />
            <div className="space-y-1 text-center">
              <h3 className="text-lg text-[#0f3c6e] font-semibold">Pessoa fÃ­sica</h3>
              <p className="text-sm text-[#475569]">Investidores individuais</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => handleTypeSelection("company")}
          className={`border-2 rounded-[10px] p-6 transition-all duration-200 shadow-sm hover:border-[#154a84] ${
            investorType === "company" ? "border-[#154a84]" : "border-[#e5eaf2]"
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <BuildingOfficeIcon className="w-12 h-12 text-[#154a84]" strokeWidth={1.5} />
            <div className="space-y-1 text-center">
              <h3 className="text-lg text-[#0f3c6e] font-semibold">Pessoa jurÃ­dica</h3>
              <p className="text-sm text-[#475569]">Empresas e entidades</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  const renderIndividualStep1 = () => (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <UserIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Dados pessoais</h3>
            <p className="text-sm text-[#64748b]">InformaÃ§Ãµes basicas do investidor</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nome completo</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(event) => updateForm("fullName", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cpf">CPF</Label>
            <Input
              id="cpf"
              value={formData.cpf}
              onChange={(event) => updateForm("cpf", event.target.value)}
              placeholder="000.000.000-00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="birthDate">Data de nascimento</Label>
            <Input
              id="birthDate"
              type="date"
              value={formData.birthDate}
              onChange={(event) => updateForm("birthDate", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nationality">Nacionalidade</Label>
            <Input
              id="nationality"
              value={formData.nationality}
              onChange={(event) => updateForm("nationality", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="countryOfBirth">País de nascimento</Label>
            <Input
              id="countryOfBirth"
              value={formData.countryOfBirth}
              onChange={(event) => updateForm("countryOfBirth", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cityOfBirth">Cidade de nascimento</Label>
            <Input
              id="cityOfBirth"
              value={formData.cityOfBirth}
              onChange={(event) => updateForm("cityOfBirth", event.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="occupation">Profissao</Label>
            <Input
              id="occupation"
              value={formData.occupation}
              onChange={(event) => updateForm("occupation", event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <MapPinIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Endereco e contato</h3>
            <p className="text-sm text-[#64748b]">Localizacao e contato</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="zipCode">CEP</Label>
            <div className="flex gap-2">
              <Input
                id="zipCode"
                value={formData.zipCode}
                onChange={(event) => updateForm("zipCode", event.target.value)}
                onBlur={handleZipCodeSearch}
              />
              <Button type="button" variant="outline" size="sm" onClick={handleZipCodeSearch}>
                Buscar
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Endereco completo</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(event) => updateForm("address", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">Cidade</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(event) => updateForm("city", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">Estado</Label>
            <Input
              id="state"
              value={formData.state}
              onChange={(event) => updateForm("state", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country-individual">País</Label>
            <select
              id="country-individual"
              value={formData.country}
              onChange={(event) => updateForm("country", event.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="">Selecione...</option>
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.name}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(event) => handlePhoneChange(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(event) => updateForm("email", event.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderIndividualStep2 = () => (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <ShieldCheckIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">PEP e compliance</h3>
            <p className="text-sm text-[#64748b]">Pessoa politicamente exposta</p>
          </div>
        </div>

        <div className="space-y-4">
          <Label>VocÃª ou alguém próximo é PEP?</Label>
          <RadioGroup
            value={formData.isPEP}
            onValueChange={(value) => updateForm("isPEP", value as "yes" | "no")}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="pep-no" />
              <Label htmlFor="pep-no" className="cursor-pointer">
                Não
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="pep-yes" />
              <Label htmlFor="pep-yes" className="cursor-pointer">
                Sim
              </Label>
            </div>
          </RadioGroup>
        </div>

        {formData.isPEP === "yes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-blue-50 rounded-lg">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="pepDetails">Detalhes da função PEP</Label>
              <Textarea
                id="pepDetails"
                rows={3}
                value={formData.pepDetails}
                onChange={(event) => updateForm("pepDetails", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pepPosition">Cargo</Label>
              <Input
                id="pepPosition"
                value={formData.pepPosition}
                onChange={(event) => updateForm("pepPosition", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pepCountry">País</Label>
              <Input
                id="pepCountry"
                value={formData.pepCountry}
                onChange={(event) => updateForm("pepCountry", event.target.value)}
              />
            </div>
          </div>
        )}

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm text-amber-900">
            <strong>Importante:</strong> PEP inclui pessoas que exercem ou exerceram cargos públicos
            relevantes nos últimos 5 anos, bem como familiares e associados.
          </p>
        </div>
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <GlobeAltIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">FATCA/CRS</h3>
            <p className="text-sm text-[#64748b]">Residência fiscal</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <Label>Você é cidadão ou residente americano?</Label>
            <RadioGroup
              value={formData.isUsCitizen}
              onValueChange={(value) => updateForm("isUsCitizen", value as "yes" | "no")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="us-no" />
                <Label htmlFor="us-no" className="cursor-pointer">
                  Não
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="us-yes" />
                <Label htmlFor="us-yes" className="cursor-pointer">
                  Sim
                </Label>
              </div>
            </RadioGroup>
          </div>

          {formData.isUsCitizen === "yes" && (
            <div className="space-y-2 p-6 bg-blue-50 rounded-lg">
              <Label htmlFor="ustin">US TIN</Label>
              <Input
                id="ustin"
                value={formData.ustin}
                onChange={(event) => updateForm("ustin", event.target.value)}
              />
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Label className="text-sm">Residências fiscais</Label>
              <select
                value={taxResidencyCountryToAdd}
                onChange={(event) => setTaxResidencyCountryToAdd(event.target.value)}
                className="px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
                title="Selecionar país para adicionar"
              >
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
              <Button type="button" variant="outline" size="sm" onClick={handleAddTaxResidency}>
                + Adicionar país
              </Button>
            </div>

            {renderTaxResidencyList()}
          </div>
        </div>
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <CurrencyDollarIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Origem dos recursos</h3>
            <p className="text-sm text-[#64748b]">Source of wealth e source of funds</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="sourceOfWealth-individual">Source of wealth</Label>
            <select
              id="sourceOfWealth-individual"
              value={formData.sourceOfWealth}
              onChange={(event) => updateForm("sourceOfWealth", event.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="">Selecione...</option>
              {SOURCE_OF_WEALTH_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sourceOfFunds-individual">Source of funds</Label>
            <select
              id="sourceOfFunds-individual"
              value={formData.sourceOfFunds}
              onChange={(event) => updateForm("sourceOfFunds", event.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="">Selecione...</option>
              {SOURCE_OF_FUNDS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {(formData.sourceOfWealth === "other" || formData.sourceOfFunds === "other") && (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="otherSourcesDetails-individual">Descricao adicional</Label>
              <Textarea
                id="otherSourcesDetails-individual"
                rows={4}
                value={formData.otherSourcesDetails}
                onChange={(event) => updateForm("otherSourcesDetails", event.target.value)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderCompanyStep1 = () => (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <BuildingOfficeIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Dados da empresa</h3>
            <p className="text-sm text-[#64748b]">InformaÃ§Ãµes cadastrais</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="companyName">Razao social</Label>
            <Input
              id="companyName"
              value={formData.companyName}
              onChange={(event) => updateForm("companyName", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tradeName">Nome fantasia</Label>
            <Input
              id="tradeName"
              value={formData.tradeName}
              onChange={(event) => updateForm("tradeName", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cnpj">CNPJ</Label>
            <Input
              id="cnpj"
              value={formData.cnpj}
              onChange={(event) => updateForm("cnpj", event.target.value)}
              placeholder="00.000.000/0000-00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="incorporationDate">Data de constituicao</Label>
            <Input
              id="incorporationDate"
              type="date"
              value={formData.incorporationDate}
              onChange={(event) => updateForm("incorporationDate", event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <MapPinIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Endereco da sede</h3>
            <p className="text-sm text-[#64748b]">Localizacao e contato</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="zipCode-company">CEP</Label>
            <div className="flex gap-2">
              <Input
                id="zipCode-company"
                value={formData.zipCode}
                onChange={(event) => updateForm("zipCode", event.target.value)}
                onBlur={handleZipCodeSearch}
              />
              <Button type="button" variant="outline" size="sm" onClick={handleZipCodeSearch}>
                Buscar
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="companyAddress">Endereco completo</Label>
            <Input
              id="companyAddress"
              value={formData.companyAddress}
              onChange={(event) => updateForm("companyAddress", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city-company">Cidade</Label>
            <Input
              id="city-company"
              value={formData.city}
              onChange={(event) => updateForm("city", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state-company">Estado</Label>
            <Input
              id="state-company"
              value={formData.state}
              onChange={(event) => updateForm("state", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country-company">País</Label>
            <select
              id="country-company"
              value={formData.country}
              onChange={(event) => updateForm("country", event.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="">Selecione...</option>
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.name}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone-company">Telefone</Label>
            <Input
              id="phone-company"
              value={formData.phone}
              onChange={(event) => handlePhoneChange(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email-company">Email</Label>
            <Input
              id="email-company"
              type="email"
              value={formData.email}
              onChange={(event) => updateForm("email", event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <UserIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Representantes legais</h3>
            <p className="text-sm text-[#64748b]">Signatarios autorizados</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="legalRepresentativeName">Nome completo</Label>
            <Input
              id="legalRepresentativeName"
              value={formData.legalRepresentativeName}
              onChange={(event) => updateForm("legalRepresentativeName", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="legalRepresentativeCpf">CPF</Label>
            <Input
              id="legalRepresentativeCpf"
              value={formData.legalRepresentativeCpf}
              onChange={(event) => updateForm("legalRepresentativeCpf", event.target.value)}
              placeholder="000.000.000-00"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="legalRepresentativePosition">Cargo</Label>
            <Input
              id="legalRepresentativePosition"
              value={formData.legalRepresentativePosition}
              onChange={(event) => updateForm("legalRepresentativePosition", event.target.value)}
            />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-[#0f3c6e]">
            O representante indicado sera responsavel por assinar os documentos em nome da empresa.
          </p>
        </div>
      </div>
    </div>
  );

  const renderCompanyStep2 = () => (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <ShieldCheckIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">PEP e compliance</h3>
            <p className="text-sm text-[#64748b]">Verificacao de PEP</p>
          </div>
        </div>

        <div className="space-y-4">
          <Label>A empresa ou beneficiarios finais sao PEP?</Label>
          <RadioGroup
            value={formData.isPEP}
            onValueChange={(value) => updateForm("isPEP", value as "yes" | "no")}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="pep-company-no" />
              <Label htmlFor="pep-company-no" className="cursor-pointer">
                Não
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="pep-company-yes" />
              <Label htmlFor="pep-company-yes" className="cursor-pointer">
                Sim
              </Label>
            </div>
          </RadioGroup>
        </div>

        {formData.isPEP === "yes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-blue-50 rounded-lg">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="pepDetails-company">Detalhes da função PEP</Label>
              <Textarea
                id="pepDetails-company"
                rows={3}
                value={formData.pepDetails}
                onChange={(event) => updateForm("pepDetails", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pepPosition-company">Cargo</Label>
              <Input
                id="pepPosition-company"
                value={formData.pepPosition}
                onChange={(event) => updateForm("pepPosition", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pepCountry-company">País</Label>
              <Input
                id="pepCountry-company"
                value={formData.pepCountry}
                onChange={(event) => updateForm("pepCountry", event.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <GlobeAltIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">FATCA/CRS</h3>
            <p className="text-sm text-[#64748b]">Residência fiscal</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <Label>A empresa e norte-americana?</Label>
            <RadioGroup
              value={formData.isUsCitizen}
              onValueChange={(value) => updateForm("isUsCitizen", value as "yes" | "no")}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="us-company-no" />
                <Label htmlFor="us-company-no" className="cursor-pointer">
                  Não
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="us-company-yes" />
                <Label htmlFor="us-company-yes" className="cursor-pointer">
                  Sim
                </Label>
              </div>
            </RadioGroup>
          </div>

          {formData.isUsCitizen === "yes" && (
            <div className="space-y-2 p-6 bg-blue-50 rounded-lg">
              <Label htmlFor="ustin-company">EIN</Label>
              <Input
                id="ustin-company"
                value={formData.ustin}
                onChange={(event) => updateForm("ustin", event.target.value)}
              />
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Label className="text-sm">Residências fiscais</Label>
              <select
                value={taxResidencyCountryToAdd}
                onChange={(event) => setTaxResidencyCountryToAdd(event.target.value)}
                className="px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
                title="Selecionar país para adicionar"
              >
                {COUNTRIES.map((country) => (
                  <option key={country.code} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
              <Button type="button" variant="outline" size="sm" onClick={handleAddTaxResidency}>
                + Adicionar país
              </Button>
            </div>

            {renderTaxResidencyList()}
          </div>
        </div>
      </div>

      <div className="border-t border-[#e5eaf2]" />

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <CurrencyDollarIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h3 className="text-lg text-[#0f3c6e] font-semibold">Origem dos recursos</h3>
            <p className="text-sm text-[#64748b]">Source of wealth e source of funds</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="sourceOfWealth-company">Source of wealth</Label>
            <select
              id="sourceOfWealth-company"
              value={formData.sourceOfWealth}
              onChange={(event) => updateForm("sourceOfWealth", event.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="">Selecione...</option>
              {SOURCE_OF_WEALTH_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sourceOfFunds-company">Source of funds</Label>
            <select
              id="sourceOfFunds-company"
              value={formData.sourceOfFunds}
              onChange={(event) => updateForm("sourceOfFunds", event.target.value)}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="">Selecione...</option>
              {SOURCE_OF_FUNDS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {(formData.sourceOfWealth === "other" || formData.sourceOfFunds === "other") && (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="otherSourcesDetails-company">Descricao adicional</Label>
              <Textarea
                id="otherSourcesDetails-company"
                rows={4}
                value={formData.otherSourcesDetails}
                onChange={(event) => updateForm("otherSourcesDetails", event.target.value)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSubscriptionStep = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-50 rounded-lg">
          <CurrencyDollarIcon className="w-6 h-6 text-[#154a84]" />
        </div>
        <div>
          <h3 className="text-lg text-[#0f3c6e] font-semibold">Detalhes da subscriÃ§Ã£o</h3>
          <p className="text-sm text-[#64748b]">Valor e informações bancárias</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="shareClass">Classe de cotas</Label>
            <select
              id="shareClass"
              value={formData.shareClass}
              onChange={(event) => updateForm("shareClass", event.target.value as "A" | "B")}
              className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="A">Classe A</option>
              <option value="B">Classe B</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="subscriptionAmount">Valor da subscriÃ§Ã£o (USD)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]">$</span>
              <Input
                id="subscriptionAmount"
                className="pl-8"
                value={formData.subscriptionAmount}
                onChange={(event) => handleSubscriptionAmountChange(event.target.value)}
              />
            </div>
          </div>
          <div className="hidden md:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="iban">Conta/IBAN</Label>
            <Input
              id="iban"
              value={formData.bank.iban}
              onChange={(event) => updateBank("iban", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bankName">Banco</Label>
            <Input
              id="bankName"
              value={formData.bank.name}
              onChange={(event) => updateBank("name", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bankLocation">Local do banco</Label>
            <Input
              id="bankLocation"
              value={formData.bank.location}
              onChange={(event) => updateBank("location", event.target.value)}
            />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-2 text-sm text-[#475569]">
          <p>Investimento minimo: USD 50.000.</p>
          <p>Periodo de carencia: 12 meses.</p>
          <p>Taxa de administracao: 1.5% ao ano.</p>
        </div>
      </div>
    </div>
  );

  const renderDocumentsStep = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-50 rounded-lg">
          <ArrowUpTrayIcon className="w-6 h-6 text-[#154a84]" />
        </div>
        <div>
          <h3 className="text-lg text-[#0f3c6e] font-semibold">Upload de documentos</h3>
          <p className="text-sm text-[#64748b]">Envie os documentos necessarios para anÃ¡lise</p>
        </div>
      </div>

      <FileUpload
        onFilesChange={(files) => updateForm("uploadedFiles", files)}
        acceptedTypes=".pdf,.jpg,.jpeg,.png"
        maxSize={10}
        categories={
          investorType === "company"
            ? [
                { id: "company_docs", label: "Documentos societarios" },
                { id: "representatives", label: "Representantes legais" },
                { id: "other", label: "Outros" },
              ]
            : [
                { id: "id_document", label: "Documento de identificacao" },
                { id: "cpf_proof", label: "CPF" },
                { id: "residency_proof", label: "Comprovante de residÃªncia" },
                { id: "other", label: "Outros" },
              ]
        }
      />

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 space-y-2 text-sm text-amber-900">
        <h4 className="font-semibold text-[#92400e]">Documentos necessarios</h4>
        {investorType === "individual" ? (
          <ul className="list-disc pl-5 space-y-1">
            <li>Documento de identidade (RG/CNH) ou passaporte.</li>
            <li>Comprovante de CPF.</li>
            <li>Comprovante de residÃªncia (últimos 3 meses).</li>
          </ul>
        ) : (
          <ul className="list-disc pl-5 space-y-1">
            <li>Contrato social atualizado.</li>
            <li>Cartao CNPJ.</li>
            <li>Documentos dos representantes legais.</li>
            <li>Comprovante de endereco da empresa.</li>
          </ul>
        )}
      </div>
    </div>
  );

  const renderReviewStep = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-50 rounded-lg">
          <EyeIcon className="w-6 h-6 text-[#154a84]" />
        </div>
        <div>
          <h3 className="text-lg text-[#0f3c6e] font-semibold">Revisão</h3>
          <p className="text-sm text-[#64748b]">Confira as informações antes de prosseguir</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-[#f0f4f8] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[#0f3c6e] font-semibold">
              {investorType === "individual" ? "Dados pessoais" : "Dados da empresa"}
            </h4>
            <button
              onClick={() => setCurrentStep(1)}
              className="text-sm text-[#154a84] hover:underline flex items-center gap-1"
            >
              <PencilIcon className="w-4 h-4" />
              Editar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 text-sm text-[#0f172a]">
            {investorType === "individual" ? (
              <>
                <div>
                  <span className="text-[#64748b]">Nome:</span>
                  <p>{formData.fullName || "-"}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">CPF:</span>
                  <p>{formData.cpf || "-"}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">Nascimento:</span>
                  <p>{formData.birthDate || "-"}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">Nacionalidade:</span>
                  <p>{formData.nationality || "-"}</p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="text-[#64748b]">Razao social:</span>
                  <p>{formData.companyName || "-"}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">CNPJ:</span>
                  <p>{formData.cnpj || "-"}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">Nome fantasia:</span>
                  <p>{formData.tradeName || "-"}</p>
                </div>
                <div>
                  <span className="text-[#64748b]">Constituicao:</span>
                  <p>{formData.incorporationDate || "-"}</p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="bg-[#f0f4f8] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[#0f3c6e] font-semibold">Endereco e contato</h4>
            <button
              onClick={() => setCurrentStep(1)}
              className="text-sm text-[#154a84] hover:underline flex items-center gap-1"
            >
              <PencilIcon className="w-4 h-4" />
              Editar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 text-sm text-[#0f172a]">
            <div>
              <span className="text-[#64748b]">Endereco:</span>
              <p>{formData.address || formData.companyAddress || "-"}</p>
            </div>
            <div>
              <span className="text-[#64748b]">Cidade/Estado:</span>
              <p>
                {formData.city && formData.state ? `${formData.city} - ${formData.state}` : "-"}
              </p>
            </div>
            <div>
              <span className="text-[#64748b]">Email:</span>
              <p>{formData.email || "-"}</p>
            </div>
            <div>
              <span className="text-[#64748b]">Telefone:</span>
              <p>{formData.phone || "-"}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#f0f4f8] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[#0f3c6e] font-semibold">SubscriÃ§Ã£o</h4>
            <button
              onClick={() => setCurrentStep(3)}
              className="text-sm text-[#154a84] hover:underline flex items-center gap-1"
            >
              <PencilIcon className="w-4 h-4" />
              Editar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 text-sm text-[#0f172a]">
            <div>
              <span className="text-[#64748b]">Classe:</span>
              <p>{formData.shareClass}</p>
            </div>
            <div>
              <span className="text-[#64748b]">Valor:</span>
              <p>
                {formData.subscriptionAmount
                  ? `$ ${formatCurrency(formData.subscriptionAmount)}`
                  : "-"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3 p-4 border border-[#e5eaf2] rounded-lg">
            <Checkbox
              id="terms"
              checked={formData.termsAccepted}
              onCheckedChange={(checked) => updateForm("termsAccepted", Boolean(checked))}
            />
            <div className="space-y-1">
              <Label htmlFor="terms" className="cursor-pointer text-sm">
                Li e concordo com os termos e confirmo que as informações sao verdadeiras.
              </Label>
              <p className="text-xs text-[#64748b]">
                Essa declaracao e obrigatoria para o envio da subscriÃ§Ã£o.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSignatureStep = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-50 rounded-lg">
          <PencilSquareIcon className="w-6 h-6 text-[#154a84]" />
        </div>
        <div>
          <h3 className="text-lg text-[#0f3c6e] font-semibold">Assinatura eletrÃ´nica</h3>
          <p className="text-sm text-[#64748b]">Finalize a subscriÃ§Ã£o com a assinatura eletrÃ´nica</p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h4 className="text-sm text-[#0f3c6e] font-semibold mb-2">Fluxo de assinatura</h4>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li>O documento Ã© preenchido automaticamente com seus dados.</li>
              <li>A assinatura ocorre no prÃ³prio navegador via Dropbox Sign.</li>
              <li>Ao concluir, o status Ã© atualizado para â€œAssinadoâ€.</li>
            </ul>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium ${signatureInfo.className}`}
          >
            {signatureInfo.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="signerName">Nome do signatÃ¡rio</Label>
          <Input
            id="signerName"
            value={signerName}
            onChange={(event) => setSignerName(event.target.value)}
            placeholder="Nome completo"
          />
              <p className="text-xs text-[#64748b]">Informe o nome exatamente como deve constar na assinatura.</p>
        </div>
        <div className="space-y-2">
          <Label>Documento gerado</Label>
          <div className="flex items-center gap-3 p-3 bg-white border border-[#e5eaf2] rounded-lg">
            <DocumentTextIcon className="w-5 h-5 text-[#154a84]" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#0f172a] truncate">
                {generatedDocument?.fileName || "Ainda nÃ£o gerado"}
              </p>
              <p className="text-xs text-[#64748b]">O PDF serÃ¡ gerado automaticamente ao iniciar a assinatura.</p>
            </div>
            {generatedDocument?.url && (
              <a
                href={generatedDocument.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#154a84] hover:underline"
              >
                Ver
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={handleStartSignature}
          disabled={signatureProcessing || signatureStatus === "completed"}
          className="h-11 px-6 bg-[#154a84] text-white hover:bg-[#0f3c6e] transition-colors"
        >
          {signatureProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Preparando assinatura...
            </>
          ) : signatureStatus === "completed" ? (
            <>
              <CheckCircleIcon className="w-5 h-5 mr-2" />
              Assinatura concluÃ­da
            </>
          ) : (
            <>Iniciar assinatura eletrÃ´nica</>
          )}
        </Button>
        {signatureRequestId && (
          <span className="text-xs text-[#64748b]">
            Solicitacao #{signatureRequestId}
          </span>
        )}
      </div>

      {signatureError && (
        <div className="border border-red-200 bg-red-50 text-red-700 rounded-lg px-4 py-3 text-sm">
          {signatureError}
        </div>
      )}

      {signatureStatus === "completed" && (
        <div className="flex items-start gap-3 border border-green-200 bg-green-50 rounded-lg p-4">
          <CheckCircleIcon className="w-6 h-6 text-green-600" />
          <div>
            <p className="text-sm text-green-700 font-medium">Documento assinado com sucesso</p>
            <p className="text-xs text-green-600 mt-1">Status atualizado. VocÃª pode concluir a subscriÃ§Ã£o.</p>
          </div>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs text-amber-900">
        <strong>Aviso legal:</strong> Assinaturas eletrÃ´nicas sao validas e vinculantes conforme a
        legislacao aplicavel.
      </div>
    </div>
  );


  const renderTaxResidencyList = () => {
    if (!formData.taxResidencies.length) {
      return (
        <p className="text-sm text-[#64748b]">
          Adicione pelo menos um pais de residÃªncia fiscal.
        </p>
      );
    }

    return formData.taxResidencies.map((entry, index) => (
      <div
        key={`${entry.country}-${index}`}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-[#e5eaf2] rounded-lg"
      >
        <div className="space-y-2">
          <Label>País</Label>
          <select
            title="País de residÃªncia fiscal"
            value={entry.country}
            onChange={(event) => updateTaxResidency(index, "country", event.target.value)}
            className="w-full px-3 py-2 border-2 border-[#e5eaf2] rounded focus:outline-none focus:ring-2 focus:ring-[#154a84]"
          >
            <option value="">Selecione...</option>
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>TIN (Tax Identification Number)</Label>
          <div className="flex gap-2">
            <Input
              placeholder=""
              value={entry.tin}
              onChange={(event) => updateTaxResidency(index, "tin", event.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => removeTaxResidency(index)}
            >
              Remover
            </Button>
          </div>
        </div>
      </div>
    ));
  };

  const renderCurrentStep = () => {
    if (currentStep === 0) return renderInvestorTypeStep();

    if (investorType === "individual") {
      if (currentStep === 1) return renderIndividualStep1();
      if (currentStep === 2) return renderIndividualStep2();
    }

    if (investorType === "company") {
      if (currentStep === 1) return renderCompanyStep1();
      if (currentStep === 2) return renderCompanyStep2();
    }

    if (currentStep === 3) return renderSubscriptionStep();
    if (currentStep === 4) return renderDocumentsStep();
    if (currentStep === 5) return renderReviewStep();
    if (currentStep === 6) return renderSignatureStep();

    return null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-[#0f3c6e]">Nova subscriÃ§Ã£o</h1>
        <p className="text-sm text-[#475569] mt-2">Netz Private Credit Fund</p>
      </div>

      {investorType && steps.length > 1 && (
        <StepIndicator steps={steps} currentStep={currentStep} />
      )}

      <div className="bg-white border-[3px] border-[#e5eaf2] rounded-[12px] shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)] px-[32px] py-[32px] space-y-10">
        {renderCurrentStep()}
      </div>

      {investorType && currentStep > 0 && (
        <FormFooter
          onBack={currentStep > 0 ? handlePrevious : undefined}
          onNext={currentStep < totalSteps ? handleNext : undefined}
          onSave={currentStep > 0 && currentStep < totalSteps ? handleSaveProgress : undefined}
          showSave={currentStep > 0 && currentStep < totalSteps}
          disableBack={currentStep === 0}
          disableNext={signatureProcessing || submitting}
        />
      )}

      {investorType && currentStep === totalSteps && (
        <div className="flex justify-center">
          <Button
            onClick={handleSubmit}
            disabled={
              !formData.termsAccepted || signatureStatus !== "completed" || submitting
            }
            className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e] text-white h-11 px-8"
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Processando...
              </>
            ) : (
              <>
                <CheckCircleIcon className="w-5 h-5" />
                Finalizar subscriÃ§Ã£o
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}



