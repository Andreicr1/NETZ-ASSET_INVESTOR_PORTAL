import { useState } from "react";
import {
  ChevronRightIcon,
  ChevronLeftIcon,
  CheckCircleIcon,
  UserIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";

interface SubscriptionProps {
  onNavigate: (page: string) => void;
}

export function Subscription({
  onNavigate,
}: SubscriptionProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    cpf: "",
    email: "",
    phone: "",
    amount: "",
    paymentMethod: "ted",
    observations: "",
  });

  const totalSteps = 3;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // Mock submission
    alert(
      "Subscrição enviada com sucesso! Você receberá um email com os próximos passos.",
    );
    onNavigate("dashboard");
  };

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const steps = [
    { number: 1, title: "Dados Pessoais", icon: UserIcon },
    {
      number: 2,
      title: "Investimento",
      icon: CurrencyDollarIcon,
    },
    { number: 3, title: "Revisão", icon: DocumentTextIcon },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="mb-2">Nova Subscrição de Cotas</h1>
        <p className="text-[#64748b]">
          Preencha os dados para solicitar uma nova subscrição
          de cotas.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="bg-white rounded-xl border border-[#e5eaf2] p-8">
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;

            return (
              <div
                key={step.number}
                className="flex items-center flex-1"
              >
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`
                      w-12 h-12 rounded-full flex items-center justify-center mb-2
                      transition-all duration-300
                      ${isActive ? "bg-[#154a84] text-white scale-110" : ""}
                      ${isCompleted ? "bg-[#16a34a] text-white" : ""}
                      ${!isActive && !isCompleted ? "bg-[#e5eaf2] text-[#64748b]" : ""}
                    `}
                  >
                    {isCompleted ? (
                      <CheckCircleIcon className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  <p
                    className={`text-sm text-center ${isActive ? "text-[#0f172a]" : "text-[#64748b]"}`}
                  >
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`
                      h-1 flex-1 mx-4 rounded
                      transition-colors duration-300
                      ${currentStep > step.number ? "bg-[#16a34a]" : "bg-[#e5eaf2]"}
                    `}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Step 1: Personal Data */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h3 className="mb-4">Dados Pessoais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">
                  Nome Completo *
                </Label>
                <Input
                  id="fullName"
                  placeholder="Digite seu nome completo"
                  value={formData.fullName}
                  onChange={(e) =>
                    handleChange("fullName", e.target.value)
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF *</Label>
                <Input
                  id="cpf"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) =>
                    handleChange("cpf", e.target.value)
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    handleChange("email", e.target.value)
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone *</Label>
                <Input
                  id="phone"
                  placeholder="(00) 00000-0000"
                  value={formData.phone}
                  onChange={(e) =>
                    handleChange("phone", e.target.value)
                  }
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Investment Details */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h3 className="mb-4">Detalhes do Investimento</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="amount">
                  Valor do Investimento (R$) *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0,00"
                  value={formData.amount}
                  onChange={(e) =>
                    handleChange("amount", e.target.value)
                  }
                  required
                />
                <p className="text-sm text-[#64748b]">
                  Investimento mínimo: R$ 10.000,00
                </p>
              </div>
              <div className="space-y-2">
                <Label>Forma de Pagamento *</Label>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border border-[#e5eaf2] rounded-lg cursor-pointer hover:border-[#154a84] transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="ted"
                      checked={formData.paymentMethod === "ted"}
                      onChange={(e) =>
                        handleChange(
                          "paymentMethod",
                          e.target.value,
                        )
                      }
                      className="mr-3"
                    />
                    <div>
                      <p className="text-[#0f172a]">TED/DOC</p>
                      <p className="text-sm text-[#64748b]">
                        Transferência bancária
                      </p>
                    </div>
                  </label>
                  <label className="flex items-center p-4 border border-[#e5eaf2] rounded-lg cursor-pointer hover:border-[#154a84] transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="pix"
                      checked={formData.paymentMethod === "pix"}
                      onChange={(e) =>
                        handleChange(
                          "paymentMethod",
                          e.target.value,
                        )
                      }
                      className="mr-3"
                    />
                    <div>
                      <p className="text-[#0f172a]">PIX</p>
                      <p className="text-sm text-[#64748b]">
                        Transferência instantânea
                      </p>
                    </div>
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="observations">
                  Observações
                </Label>
                <Textarea
                  id="observations"
                  placeholder="Informações adicionais (opcional)"
                  value={formData.observations}
                  onChange={(e) =>
                    handleChange("observations", e.target.value)
                  }
                  rows={4}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h3 className="mb-4">Revisão dos Dados</h3>
            <div className="space-y-4">
              <div className="bg-[#f0f4f8] p-6 rounded-lg">
                <h4 className="mb-3 text-[#0f172a]">
                  Dados Pessoais
                </h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="text-[#64748b]">
                      Nome:
                    </span>{" "}
                    <span className="text-[#0f172a]">
                      {formData.fullName || "—"}
                    </span>
                  </p>
                  <p>
                    <span className="text-[#64748b]">CPF:</span>{" "}
                    <span className="text-[#0f172a]">
                      {formData.cpf || "—"}
                    </span>
                  </p>
                  <p>
                    <span className="text-[#64748b]">
                      Email:
                    </span>{" "}
                    <span className="text-[#0f172a]">
                      {formData.email || "—"}
                    </span>
                  </p>
                  <p>
                    <span className="text-[#64748b]">
                      Telefone:
                    </span>{" "}
                    <span className="text-[#0f172a]">
                      {formData.phone || "—"}
                    </span>
                  </p>
                </div>
              </div>
              <div className="bg-[#f0f4f8] p-6 rounded-lg">
                <h4 className="mb-3 text-[#0f172a]">
                  Investimento
                </h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="text-[#64748b]">
                      Valor:
                    </span>{" "}
                    <span className="text-[#0f172a]">
                      R$ {formData.amount || "—"}
                    </span>
                  </p>
                  <p>
                    <span className="text-[#64748b]">
                      Forma de Pagamento:
                    </span>{" "}
                    <span className="text-[#0f172a]">
                      {formData.paymentMethod === "ted"
                        ? "TED/DOC"
                        : "PIX"}
                    </span>
                  </p>
                  {formData.observations && (
                    <p>
                      <span className="text-[#64748b]">
                        Observações:
                      </span>{" "}
                      <span className="text-[#0f172a]">
                        {formData.observations}
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <p className="text-sm text-[#154a84]">
                  ⓘ Ao confirmar, você receberá um email com as
                  instruções de pagamento e os próximos passos.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#e5eaf2]">
          <Button
            onClick={handlePrevious}
            variant="outline"
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Anterior
          </Button>
          <div className="text-sm text-[#64748b]">
            Passo {currentStep} de {totalSteps}
          </div>
          {currentStep < totalSteps ? (
            <Button
              onClick={handleNext}
              className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
            >
              Próximo
              <ChevronRightIcon className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-[#16a34a] hover:bg-green-700"
            >
              <CheckCircleIcon className="w-4 h-4" />
              Confirmar Subscrição
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}