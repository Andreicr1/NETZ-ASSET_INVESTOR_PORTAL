/**
 * EXEMPLO DE USO DOS COMPONENTES DE FORMULÁRIO COM DESIGN DO FIGMA
 * 
 * Este arquivo mostra como usar os novos componentes de formulário
 * que seguem o design do Figma importado.
 */

import { useState } from "react";
import { UserIcon, MapPinIcon } from "@heroicons/react/24/outline";
import { FormPageLayout } from "./FormPageLayout";
import { FormHeader } from "./FormHeader";
import { FormContainer } from "./FormContainer";
import { FormSection } from "./FormSection";
import { FormFooter } from "./FormFooter";
import { StepIndicator } from "./StepIndicator";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function FormExampleUsage() {
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    { number: 1, title: "Dados", description: "Informações básicas" },
    { number: 2, title: "Endereço", description: "Localização" },
    { number: 3, title: "Revisão", description: "Confirmar dados" },
  ];

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSave = () => {
    console.log("Salvando progresso...");
  };

  const handleLogout = () => {
    console.log("Fazendo logout...");
  };

  return (
    <FormPageLayout onLogout={handleLogout}>
      <FormHeader
        title="Exemplo de Formulário"
        subtitle="Este é um exemplo de como usar os componentes"
      />

      <StepIndicator steps={steps} currentStep={currentStep} />

      <FormContainer>
        {currentStep === 1 && (
          <FormSection
            icon={UserIcon}
            title="Dados Pessoais"
            subtitle="Informações básicas do investidor"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <Input id="name" placeholder="Digite seu nome" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="seu@email.com" />
              </div>
            </div>
          </FormSection>
        )}

        {currentStep === 2 && (
          <FormSection
            icon={MapPinIcon}
            title="Endereço"
            subtitle="Informações de localização"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="address">Endereço</Label>
                <Input id="address" placeholder="Rua, número" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <Input id="city" placeholder="Sua cidade" />
              </div>
            </div>
          </FormSection>
        )}
      </FormContainer>

      <FormFooter
        onBack={currentStep > 1 ? handleBack : undefined}
        onNext={currentStep < steps.length ? handleNext : undefined}
        onSave={handleSave}
        showSave={true}
        disableBack={currentStep === 1}
        disableNext={currentStep === steps.length}
      />
    </FormPageLayout>
  );
}
