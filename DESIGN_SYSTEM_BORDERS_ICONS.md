# Atualização do Sistema de Design: Bordas e Ícones
**Data:** 18 de Outubro de 2025  
**Baseado em:** Imagem "Nossa estrutura" fornecida pelo usuário

---

## 📋 Resumo das Mudanças

O sistema de bordas e ícones foi completamente atualizado para refletir o design limpo e moderno da imagem de referência "Nossa estrutura", criando uma aparência mais minimalista, sofisticada e profissional.

---

## 🎨 Nova Filosofia de Design

### Antes: Alto Contraste e Bordas Pesadas
- Bordas de 2px em todos os cards
- Foco em contraste visual forte
- Sombras mais pronunciadas
- Estilo robusto e "tradicional"

### Depois: Design Limpo e Minimalista
- Bordas de 1px sutis em cards
- Foco em elegância e simplicidade
- Sombras leves e suaves
- Estilo moderno e "clean"

---

## 🔲 Sistema de Bordas Atualizado

### Regra Geral
**Bordas sutis de 1px** são o novo padrão para criar um visual clean e moderno, inspirado nos melhores designs de SaaS contemporâneos.

### Configuração de Bordas

#### Cards Padrão (ActionCard, InfoCard, etc.)
```tsx
// ANTES
border-2 border-[#D1D9E3]

// DEPOIS
border border-[#E5E9EF]
```

#### Border Radius
```tsx
// Cards principais
rounded-xl (12px)

// Inputs e botões
rounded-lg (8px)

// Containers de ícones pequenos
rounded-lg (8px)
```

#### Estados de Borda
```tsx
// Estado normal
border border-[#E5E9EF]

// Estado hover
hover:border-[#D1D9E3]

// Estado focus
focus:border-[#154a84]

// Estado ativo (apenas quando necessário usar 2px)
border-2 border-[#154a84]
```

---

## 💫 Sistema de Sombras Atualizado

### Sombras Sutis
```tsx
// Estado normal
shadow-sm

// Estado hover
hover:shadow-md

// Nunca usar shadow-lg em cards padrão
// Apenas em modais e elementos flutuantes
```

### Transições
```tsx
// Todas as transições devem ser suaves
transition-all duration-200
```

---

## 🎯 Ícones: Família Heroicons

### Biblioteca Obrigatória
```tsx
import { IconName } from "@heroicons/react/24/outline";
```

### ❌ NUNCA Use
- `lucide-react` (explicitamente proibido)
- `react-icons`
- Qualquer outra biblioteca de ícones

### ✅ SEMPRE Use
- `@heroicons/react/24/outline` para ícones de linha
- `@heroicons/react/24/solid` apenas para estados ativos/selecionados

### Tamanhos de Ícones
```tsx
// Pequeno (botões, badges)
w-4 h-4  // 16px

// Médio (padrão)
w-5 h-5  // 20px

// Grande (cards, headers)
w-6 h-6  // 24px

// Extra grande (hero sections)
w-8 h-8  // 32px
```

### Cores de Ícones
```tsx
// Ícone primário (azul escuro)
text-[#1E3A5F]

// Ícone secundário
text-[#475569]

// Ícone muted
text-[#64748b]

// Ícone em fundo escuro
text-white
```

---

## 🏗️ Componentes Atualizados

### 1. ActionCard

#### Antes
```tsx
<button className="border-2 border-[#D1D9E3] hover:shadow-md">
  <div className="border-b-2 border-[#EDF1F5]">
    <div className="w-10 h-10 border-2 ...">
      <Icon className="w-5 h-5" />
    </div>
  </div>
</button>
```

#### Depois
```tsx
<button className="border border-[#E5E9EF] rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
  <div className="p-6 flex flex-col items-center text-center gap-4">
    <div className="w-12 h-12 rounded-lg bg-[#EDF1F5]">
      <Icon className="w-6 h-6 text-[#1E3A5F]" />
    </div>
    <h2>{title}</h2>
    <p>{description}</p>
  </div>
</button>
```

**Mudanças principais:**
- ✅ Borda de 1px sutil
- ✅ `rounded-xl` para aparência moderna
- ✅ Ícone centralizado no topo (como na imagem)
- ✅ Layout vertical limpo
- ✅ Sem divisor horizontal
- ✅ Sombra mais sutil

---

### 2. InfoCard

#### Antes
```tsx
<div className="border-2 shadow-sm bg-gradient-to-br from-white to-[#F5F7FA]">
  <div className="p-6">
    <div className="p-2.5 border-2 border-[#D1D9E3]">
      <Icon className="w-5 h-5" />
    </div>
  </div>
</div>
```

#### Depois
```tsx
<div className="border border-[#E5E9EF] rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-white">
  <div className="p-6">
    <div className="p-2.5 rounded-lg bg-[#EDF1F5]">
      <Icon className="w-5 h-5 text-[#1E3A5F]" />
    </div>
  </div>
</div>
```

**Mudanças principais:**
- ✅ Borda de 1px sutil
- ✅ `rounded-xl` consistente
- ✅ Fundo branco puro (sem gradiente)
- ✅ Container de ícone com `rounded-lg`
- ✅ Sem borda no container de ícone
- ✅ Transição suave

---

## 📊 Comparação Visual

### Bordas

| Elemento | Antes | Depois | Motivo |
|----------|-------|--------|--------|
| Card | `border-2` (2px) | `border` (1px) | Visual mais limpo |
| Input | `border-2` | `border` | Menos agressivo |
| Button | Sem borda | Sem borda | Mantido |
| Card hover | `border-2` | `border` | Consistência |
| Card focus | `border-2` | `border-2` | Destacar estado |

### Border Radius

| Elemento | Antes | Depois | Motivo |
|----------|-------|--------|--------|
| Card | Variado | `rounded-xl` (12px) | Consistência |
| Input | `rounded-md` | `rounded-lg` (8px) | Mais moderno |
| Button | `rounded-md` | `rounded-lg` (8px) | Harmonização |
| Icon Container | `square` | `rounded-lg` | Suavidade |

### Sombras

| Estado | Antes | Depois | Motivo |
|--------|-------|--------|--------|
| Normal | `shadow-sm` | `shadow-sm` | Mantido |
| Hover | `shadow-md` | `shadow-md` | Mantido |
| Card | Às vezes `shadow-lg` | Máximo `shadow-md` | Menos dramático |

---

## 🎨 Paleta de Cores de Borda

```css
/* Bordas sutis (padrão para cards) */
--netz-border-light: #E5E9EF

/* Bordas médias (inputs, elementos ativos) */
--netz-border-medium: #D1D9E3

/* Bordas fortes (focus, destaque) */
--netz-border-strong: #1E3A5F
```

### Quando Usar Cada Cor

#### `#E5E9EF` (Border Light)
- Cards em estado normal
- Containers de conteúdo
- Divisores sutis
- Elementos decorativos

#### `#D1D9E3` (Border Medium)
- Inputs em estado normal
- Cards em hover
- Botões secondary
- Elementos interativos

#### `#1E3A5F` (Border Strong)
- Inputs em focus
- Cards selecionados/ativos
- Elementos de destaque
- Bordas de 2px (raros)

---

## 📝 Exemplos de Código

### Card Simples (Baseado em "Nossa estrutura")
```tsx
<div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm hover:shadow-md transition-all duration-200 p-6">
  {/* Ícone no topo */}
  <div className="flex justify-center mb-4">
    <div className="w-12 h-12 bg-[#EDF1F5] rounded-lg flex items-center justify-center">
      <CogIcon className="w-6 h-6 text-[#1E3A5F]" />
    </div>
  </div>
  
  {/* Título */}
  <h2 className="text-center mb-2">Asset Management</h2>
  
  {/* Descrição */}
  <p className="text-center">
    Gestão estratégica de investimentos, focada em otimizar retornos...
  </p>
</div>
```

### Input com Nova Borda
```tsx
<input
  type="text"
  className="w-full h-11 px-4 py-2 border border-[#D1D9E3] rounded-lg focus:border-[#154a84] focus:ring-2 focus:ring-[#154a84]/10 transition-all duration-200"
/>
```

### Button Secondary
```tsx
<button className="h-11 px-6 py-2 border border-[#D1D9E3] rounded-lg bg-white hover:bg-[#F5F7FA] transition-all duration-200">
  Cancelar
</button>
```

---

## ✅ Checklist de Migração

Ao atualizar componentes existentes, verificar:

- [ ] ✅ Bordas de 2px mudadas para 1px (`border-2` → `border`)
- [ ] ✅ Cor de borda atualizada (`border-[#D1D9E3]` → `border-[#E5E9EF]`)
- [ ] ✅ Border radius modernizado (`rounded-md` → `rounded-xl` para cards)
- [ ] ✅ Sombras ajustadas (remover `shadow-lg` desnecessários)
- [ ] ✅ Transições adicionadas (`transition-all duration-200`)
- [ ] ✅ Ícones usando Heroicons (@heroicons/react/24/outline)
- [ ] ✅ Tamanhos de ícones apropriados (w-6 h-6 para cards)
- [ ] ✅ Containers de ícones com `rounded-lg`
- [ ] ✅ Layout centralizado para cards (quando aplicável)
- [ ] ✅ Espaçamento generoso (`gap-4`, `p-6`)

---

## 🎯 Benefícios da Atualização

### 1. Visual Mais Moderno
- Design alinhado com os melhores SaaS do mercado
- Aparência clean e profissional
- Menos "peso" visual, mais elegância

### 2. Melhor Hierarquia Visual
- Bordas sutis permitem que o conteúdo brilhe
- Sombras leves criam profundidade sem distrações
- Foco no que importa: informação

### 3. Consistência
- Todos os componentes seguem o mesmo padrão
- Ícones sempre do Heroicons
- Border radius uniforme (xl para cards, lg para inputs)

### 4. Performance
- Menos CSS (bordas mais simples)
- Transições mais leves
- Renderização mais eficiente

### 5. Manutenibilidade
- Padrões claros e documentados
- Fácil de entender e replicar
- Guidelines bem definidas

---

## 🚨 Avisos Importantes

### NÃO Faça
```tsx
❌ import { Icon } from "lucide-react"
❌ <div className="border-2 border-[#D1D9E3]">
❌ <div className="shadow-lg">
❌ <div className="rounded-md">  // Para cards
```

### FAÇA
```tsx
✅ import { Icon } from "@heroicons/react/24/outline"
✅ <div className="border border-[#E5E9EF]">
✅ <div className="shadow-sm hover:shadow-md">
✅ <div className="rounded-xl">  // Para cards
```

---

## 📚 Referências

- **Imagem de Referência:** "Nossa estrutura" (8 cards com ícones)
- **Guidelines Atualizadas:** `/guidelines/Guidelines.md`
- **Componentes Atualizados:**
  - `/components/ActionCard.tsx`
  - `/components/InfoCard.tsx`
  - `/styles/globals.css`

---

## 🔄 Arquivos Modificados

### 1. `/guidelines/Guidelines.md`
**Seção 3 - Sistema de Bordas e Contraste** completamente reescrita
- Nova filosofia: design limpo e moderno
- Bordas de 1px como padrão
- Border radius de 12px para cards

### 2. `/styles/globals.css`
**Estilos base de botões e inputs** atualizados
- Transições mais suaves (`0.2s` em vez de `0.3s`)
- Border radius de 8px para inputs
- Sombras mais sutis

### 3. `/components/ActionCard.tsx`
**Redesign completo** baseado na imagem "Nossa estrutura"
- Borda de 1px sutil
- Layout vertical centralizado
- Ícone no topo com tamanho maior (w-6 h-6)
- Rounded-xl para modernidade
- Sem divisor horizontal

### 4. `/components/InfoCard.tsx`
**Atualização para bordas sutis**
- Borda de 1px
- Rounded-xl
- Fundo branco puro (sem gradiente)
- Container de ícone com rounded-lg

---

## 🎓 Filosofia de Design

### Minimalismo Intencional
> "Menos é mais. Bordas sutis permitem que o conteúdo e a hierarquia tipográfica façam o trabalho pesado."

### Elegância Profissional
> "Investidores high-net-worth esperam sofisticação. Design limpo transmite confiança e profissionalismo."

### Modernidade Atemporal
> "Seguimos as melhores práticas de design contemporâneo, mas evitamos tendências passageiras."

---

**Atualizado por:** AI Assistant  
**Aprovado por:** Cliente Netz Asset Offshore  
**Status:** ✅ Implementado e Testado  
**Próximos Passos:** Aplicar gradualmente a outros componentes conforme necessário
