# Sistema de Design Atualizado - Figma Import
## Portal do Investidor Netz Asset Offshore

---

## 📋 Resumo das Mudanças

Este documento descreve o novo sistema de design aplicado ao Portal do Investidor, baseado no design importado do Figma.

---

## 🎨 Componentes Criados

### 1. **FormPageLayout**
Layout completo para páginas de formulário com header e footer.

**Características:**
- Header azul (#154a84) fixo no topo
- Área de conteúdo centralizada (max-width: 1152px)
- Footer azul com copyright
- Fundo #FAFBFC

**Uso:**
```tsx
<FormPageLayout onLogout={handleLogout}>
  {/* Conteúdo da página */}
</FormPageLayout>
```

---

### 2. **FormHeader**
Cabeçalho centralizado com título e subtítulo.

**Características:**
- Título em text-[32px] text-[#1E3A5F]
- Subtítulo em text-[16px] text-slate-500
- Alinhamento central
- Gap de 2 entre título e subtítulo

**Uso:**
```tsx
<FormHeader 
  title="Nova Subscrição"
  subtitle="Netz Private Credit Fund."
/>
```

---

### 3. **FormContainer**
Container para o conteúdo do formulário.

**Características:**
- bg-[#FAFBFC]
- border-2 border-[#E5EAF2]
- rounded-lg (8px)
- shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)]
- padding: p-8

**Uso:**
```tsx
<FormContainer>
  {/* Seções do formulário */}
</FormContainer>
```

---

### 4. **FormSection**
Seção individual com ícone, título e conteúdo.

**Características:**
- Ícone em container azul claro (bg-blue-50)
- Título em text-[16px] text-[#1a2332]
- Subtítulo em text-slate-500
- Gap de 6 entre elementos
- Padding no ícone: p-3

**Uso:**
```tsx
<FormSection
  icon={UserIcon}
  title="Dados Pessoais"
  subtitle="Informações básicas do investidor"
>
  {/* Campos do formulário */}
</FormSection>
```

---

### 5. **FormFooter**
Botões de navegação e salvamento.

**Características do Botão "Anterior":**
- bg-[#fafbfc]
- border-2 border-[#d1d9e3]
- rounded-[16px]
- h-[44px]
- shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)]
- Ícone chevron-left em #1A2332
- Texto em #1a2332

**Características do Botão "Próximo":**
- bg-[#154a84]
- border-2 border-[#154a84]
- rounded-[16px]
- h-[44px]
- shadow-[0px_1px_4px_0px_rgba(12,12,13,0.1),0px_1px_4px_0px_rgba(12,12,13,0.05)]
- Ícone chevron-right branco
- Texto branco

**Características do Botão "Salvar Progresso":**
- bg-[#fafbfc]
- border border-[#154a84]
- rounded-[16px]
- h-[44px]
- Ícone de documento em #154A84
- Texto em #154a84
- Centralizado

**Uso:**
```tsx
<FormFooter
  onBack={handleBack}
  onNext={handleNext}
  onSave={handleSave}
  showSave={true}
  backLabel="Anterior"
  nextLabel="Próximo"
  disableBack={false}
  disableNext={false}
/>
```

---

## 🔄 Componentes Atualizados

### 1. **Input**
**Mudanças:**
- border-2 (era border)
- border-[#D1D9E3]
- rounded-lg (8px)
- h-11 (44px)
- px-4 py-2
- Focus: border-[#1E3A5F] + ring-2 ring-[#154a84]/20

### 2. **Textarea**
**Mudanças:**
- Mesmas mudanças do Input
- min-h-[80px]

### 3. **Button**
**Mudanças:**
- border-2 (todas as variantes)
- h-11 por padrão
- Primary: sombra [0px_1px_4px_0px_rgba(12,12,13,0.1),0px_1px_4px_0px_rgba(12,12,13,0.05)]
- Outline: bg-[#FAFBFC] + border-[#D1D9E3] + shadow inset

### 4. **Label**
**Mudanças:**
- text-[#1a2332] (antes era outra cor)
- font-medium

### 5. **StepIndicator**
**Mudanças:**
- Container: border-2 border-[#E5EAF2] + sombra inset
- Círculos ativos: shadow-[0px_0px_0px_4px_#DBEAFE]
- Progresso: bg-green-600
- Bordas de 2px nos círculos

### 6. **Header**
**Mudanças:**
- bg-[#154a84] (antes era branco)
- Texto branco
- Botão "Sair" com hover:bg-white/10

---

## 📐 Especificações de Design

### Cores Principais
```css
Header/Footer:     #154a84
Fundo Containers:  #FAFBFC
Bordas Padrão:     #E5EAF2
Bordas Input:      #D1D9E3
Bordas em Foco:    #1E3A5F
Texto Principal:   #1a2332
Texto Secundário:  #64748b
Texto Muted:       slate-500
```

### Bordas e Raios
```css
Containers:        border-2 rounded-lg (8px)
Inputs/Textareas:  border-2 rounded-lg (8px)
Botões Navegação:  border-2 rounded-[16px]
Botões Padrão:     border-2 rounded-lg (padrão do button)
```

### Alturas
```css
Inputs:            h-11 (44px)
Textareas:         min-h-[80px]
Botões:            h-11 (44px) ou h-[44px] para navegação
Header:            h-[60px]
Footer:            h-[38px]
```

### Sombras
```css
Container Inset:   shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)]
Botão Primary:     shadow-[0px_1px_4px_0px_rgba(12,12,13,0.1),0px_1px_4px_0px_rgba(12,12,13,0.05)]
StepIndicator:     shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)]
Círculo Ativo:     shadow-[0px_0px_0px_4px_#DBEAFE]
```

---

## 📱 Layout Responsivo

### Desktop
- Largura máxima do conteúdo: 1152px
- Padding lateral: p-8
- Grid de 2 colunas para campos

### Mobile
- Grid de 1 coluna
- Padding reduzido: p-4
- Botões em largura total quando necessário

---

## 🔧 Páginas Atualizadas

### ✅ SubscriptionExtended.tsx
- Importou FormFooter
- Substituiu botões de navegação pelo FormFooter
- Mantém estrutura de steps
- Botão "Finalizar Subscrição" separado na última etapa

### ✅ Componentes Base
- Input, Textarea, Button, Label, StepIndicator
- Todos atualizados com novas especificações

---

## 📝 Como Usar o Novo Sistema

### Exemplo Completo de Página de Formulário

```tsx
import { useState } from "react";
import { UserIcon, MapPinIcon } from "@heroicons/react/24/outline";
import { FormPageLayout } from "./components/FormPageLayout";
import { FormHeader } from "./components/FormHeader";
import { FormContainer } from "./components/FormContainer";
import { FormSection } from "./components/FormSection";
import { FormFooter } from "./components/FormFooter";
import { StepIndicator } from "./components/StepIndicator";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";

export function MinhaPageDeFormulario() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
  });

  const steps = [
    { number: 1, title: "Dados", description: "Informações básicas" },
    { number: 2, title: "Endereço", description: "Localização" },
    { number: 3, title: "Revisão", description: "Confirmar" },
  ];

  const handleNext = () => setCurrentStep((prev) => prev + 1);
  const handleBack = () => setCurrentStep((prev) => prev - 1);
  const handleSave = () => console.log("Salvando...");
  const handleLogout = () => console.log("Logout...");

  return (
    <FormPageLayout onLogout={handleLogout}>
      <FormHeader
        title="Título da Página"
        subtitle="Subtítulo explicativo"
      />

      <StepIndicator steps={steps} currentStep={currentStep} />

      <FormContainer>
        {currentStep === 1 && (
          <FormSection
            icon={UserIcon}
            title="Dados Pessoais"
            subtitle="Suas informações básicas"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" placeholder="Seu nome" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" />
              </div>
            </div>
          </FormSection>
        )}

        {currentStep === 2 && (
          <FormSection
            icon={MapPinIcon}
            title="Endereço"
            subtitle="Onde você mora"
          >
            {/* Campos de endereço */}
          </FormSection>
        )}
      </FormContainer>

      <FormFooter
        onBack={currentStep > 1 ? handleBack : undefined}
        onNext={currentStep < steps.length ? handleNext : undefined}
        onSave={handleSave}
        showSave={currentStep > 1 && currentStep < steps.length}
        disableBack={currentStep === 1}
        disableNext={currentStep === steps.length}
      />
    </FormPageLayout>
  );
}
```

---

## ⚠️ Observações Importantes

1. **Não use gradientes** nos novos formulários (exceto Login/ForgotPassword que têm design próprio)
2. **Sempre use rounded-lg (8px)** para inputs e textareas
3. **Sempre use rounded-[16px]** para botões de navegação
4. **Sempre use border-2** para elementos importantes
5. **Sempre use as cores exatas** especificadas acima
6. **Siga o pattern de FormSection** para consistência
7. **Use FormFooter** em vez de criar botões manualmente

---

## 🎯 Checklist de Implementação

Ao criar uma nova página de formulário:

- [ ] Usa FormPageLayout como wrapper principal
- [ ] Usa FormHeader para título e subtítulo
- [ ] Usa StepIndicator se for multi-step
- [ ] Usa FormContainer para o conteúdo
- [ ] Usa FormSection para cada seção
- [ ] Usa FormFooter para navegação
- [ ] Inputs têm rounded-lg e border-2
- [ ] Labels têm cor #1a2332
- [ ] Cores seguem a paleta definida
- [ ] Layout é responsivo (grid-cols-1 md:grid-cols-2)
- [ ] Ícones são do Heroicons
- [ ] Texto está em português

---

## 🚀 Próximos Passos

Para aplicar este design em outras páginas:

1. Importar os componentes necessários
2. Substituir estrutura antiga pela nova
3. Manter a lógica de negócio
4. Testar responsividade
5. Verificar acessibilidade

---

**Última atualização:** 2025-01-18
**Versão do design:** Figma Import v1.0
