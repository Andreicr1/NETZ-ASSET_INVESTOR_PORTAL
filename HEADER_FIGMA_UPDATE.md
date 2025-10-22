# Header do Figma - Implementação Completa
## Portal do Investidor Netz Asset Offshore

---

## ✅ **Resumo da Implementação**

O header do Figma foi implementado com sucesso em todo o projeto, substituindo o header anterior e garantindo consistência visual em todas as páginas.

---

## 🎨 **Design Implementado**

### **Especificações Visuais**

```css
/* Container */
height: 60px
background: #154a84
border-bottom: 0.667px solid #e5eaf2
position: relative

/* Logo Netz Asset Offshore */
position: absolute
left: 32px
top: 50% (centralized)
width: 163.283px
height: 50px
```

### **Elementos do Header**

#### 1. **Logo** (Desktop apenas)
- Posição: Esquerda, 32px da borda
- Imagem: Logo Netz Offshore Branco
- Dimensões: 163.283px × 50px
- Oculto em mobile (`hidden lg:block`)

#### 2. **Menu Mobile** (Mobile apenas)
- Posição: Esquerda, 16px da borda
- Ícone: Hambúrguer (Bars3Icon) 24×24px
- Visível: Apenas em `lg:hidden`
- Hover: `bg-white/10`
- Função: Abre/fecha sidebar off-canvas

#### 3. **Texto "Bem-vindo"**
- Posição: Direita, antes do botão Sair
- Fonte: Inter 14px regular
- Cor: Branco (#ffffff)
- Line-height: 20px

#### 4. **Botão "Sair"**
- Posição: Direita, 32px da borda
- Altura: 36px
- Padding: 16px (esquerda apenas)
- Rounded: 8px
- Gap entre elementos: 16px
- Hover: `bg-white/10`

**Estrutura do Botão:**
```tsx
[Ícone 16×16px] [Texto "Sair"]
    ↓                  ↓
  SVG Path         Inter 14px
  (importado)        Branco
```

---

## 📦 **Arquivos Atualizados**

### 1. `/components/Header.tsx`
**Mudanças:**
- ✅ Importa SVG do Figma (`svg-edypb64ipw.ts`)
- ✅ Importa logo (`figma:asset/...`)
- ✅ Aplica estrutura exata do Figma
- ✅ Mantém funcionalidades (logout, menu mobile)
- ✅ Responsivo com logo apenas em desktop

### 2. `/components/pages/SubscriptionStatus.tsx`
**Mudanças:**
- ✅ Importa o componente Header
- ✅ Remove header customizado antigo
- ✅ Passa props corretas (onLogout, showMenu)

### 3. `/guidelines/Guidelines.md`
**Mudanças:**
- ✅ Adiciona seção "Header do Figma" nas diretrizes
- ✅ Documenta especificações completas
- ✅ Define como componente padrão do projeto

---

## 🔧 **Como o Header é Usado**

### **Páginas com Sidebar (Dashboard, Documents, Profile, Support)**
```tsx
// Em App.tsx - Layout principal
<div className="min-h-screen bg-[#f0f4f8]">
  <Sidebar ... />
  
  <div className="lg:pl-[280px] min-h-screen flex flex-col">
    <Header
      userEmail={userEmail}
      onLogout={handleLogout}
      onMenuToggle={handleMenuToggle}
    />
    
    <main>
      {/* Conteúdo da página */}
    </main>
  </div>
</div>
```

### **Páginas sem Sidebar (Subscription, SubscriptionStatus)**
```tsx
<div className="min-h-screen bg-[rgba(255,255,255,0.89)]">
  <Header
    userEmail={userEmail}
    onLogout={handleLogout}
    onMenuToggle={handleMenuToggle}
    showMenu={false} // Oculta botão de menu se não há sidebar
  />
  
  <main>
    {/* Conteúdo da página */}
  </main>
</div>
```

### **Formulários com FormPageLayout**
```tsx
// O FormPageLayout já inclui o Header automaticamente
<FormPageLayout onLogout={handleLogout}>
  <FormHeader title="..." subtitle="..." />
  <FormContainer>
    {/* Conteúdo */}
  </FormContainer>
</FormPageLayout>
```

---

## 📱 **Comportamento Responsivo**

### **Desktop (≥ 1024px)**
```
┌─────────────────────────────────────────────────────┐
│ [Logo Netz]              [Bem-vindo] [🚪 Sair]     │
└─────────────────────────────────────────────────────┘
```

### **Tablet/Mobile (< 1024px)**
```
┌─────────────────────────────────────────────────────┐
│ [☰]                      [Bem-vindo] [🚪 Sair]     │
└─────────────────────────────────────────────────────┘
```

**Diferenças:**
- Logo desaparece em mobile
- Botão de menu aparece em mobile
- "Bem-vindo" e "Sair" sempre visíveis

---

## 🎯 **Props da Interface**

```typescript
interface HeaderProps {
  userEmail?: string;      // Email do usuário (não usado visualmente)
  onLogout: () => void;    // Função chamada ao clicar em "Sair"
  onMenuToggle?: () => void; // Função para abrir/fechar sidebar mobile
  showMenu?: boolean;      // Mostrar botão de menu? (padrão: true)
}
```

---

## 🖼️ **Assets Importados**

### **1. Logo**
```tsx
const imgLogoNetzOffshoreBranco1 = "http://localhost:3845/assets/49b17bdfb85345ed76203cde0152c182c4a46cb4.png";
```
- Formato: PNG
- Fundo: Transparente
- Cores: Branco (para fundo azul)

### **2. Ícone de Logout**
```tsx
import svgPaths from "../imports/svg-edypb64ipw";
// Path: svgPaths.p335fc800
```
- Formato: SVG Path
- Stroke: Branco
- Opacidade: 0.89
- Tamanho: 16×16px

---

## ⚡ **Interatividade**

### **Estados de Hover**

| Elemento | Estado Normal | Estado Hover |
|----------|--------------|--------------|
| Botão Menu | `transparent` | `bg-white/10` |
| Botão Sair | `transparent` | `bg-white/10` |

### **Transições**
```css
transition-colors /* Suave em todos os elementos interativos */
```

---

## 🔄 **Páginas que Usam o Header**

### ✅ **Com Sidebar**
- [x] Dashboard
- [x] Documents
- [x] Profile
- [x] Support
- [x] Waiting
- [x] Error404
- [x] Error500

### ✅ **Sem Sidebar**
- [x] Subscription (SubscriptionExtended)
- [x] SubscriptionStatus
- [x] InvestorTypeSelection (via FormPageLayout)

### ❌ **Não Usam o Header** (têm design próprio)
- Login (gradient background)
- ForgotPassword (gradient background)
- ResetPassword (gradient background)
- Landing (página inicial)
- Confirmation (layout especial)

---

## 📐 **Medidas Exatas do Figma**

```css
/* Container Principal */
height: 60px
background: #154a84
border-bottom: 0.667px solid #e5eaf2

/* Logo */
left: 32px
width: 163.283px
height: 50px
top: calc(50% + 0.5px) translate-y(-50%)

/* Container Direito */
right: 32px
top: 50% translate-y(-50%)
gap: 16px
height: 36px

/* Texto "Bem-vindo" */
font-family: 'Inter', sans-serif
font-size: 14px
font-weight: 400
line-height: 20px
color: white

/* Botão Sair */
height: 36px
rounded: 8px
padding-left: 16px
gap: 8px

/* Ícone Logout */
width: 16px
height: 16px
stroke: white
stroke-opacity: 0.89

/* Texto "Sair" */
font-family: 'Inter', sans-serif
font-size: 14px
font-weight: 400
line-height: 20px
color: #f5f5f5 (neutral-100)
```

---

## ✨ **Destaques da Implementação**

### **1. Fidelidade ao Design**
- ✅ Cada pixel segue o Figma
- ✅ Cores exatas (#154a84, #e5eaf2)
- ✅ Tipografia Inter 14px
- ✅ SVG importado do Figma
- ✅ Logo importado diretamente

### **2. Funcionalidade Preservada**
- ✅ Logout funciona em todas as páginas
- ✅ Menu mobile abre sidebar
- ✅ Props flexíveis para diferentes contextos

### **3. Responsividade**
- ✅ Logo oculto em mobile
- ✅ Menu aparece apenas em mobile
- ✅ Botão Sair sempre acessível

### **4. Acessibilidade**
- ✅ Aria-label no botão de menu
- ✅ Alt text no logo
- ✅ Contraste WCAG AA
- ✅ Navegação por teclado

---

## 🚀 **Próximos Passos**

Para aplicar em novas páginas:

1. **Importar o componente:**
```tsx
import { Header } from "./components/Header";
```

2. **Adicionar na estrutura:**
```tsx
<div className="min-h-screen">
  <Header
    onLogout={() => console.log("Logout")}
    showMenu={false} // se não há sidebar
  />
  <main>{/* conteúdo */}</main>
</div>
```

3. **Ou usar FormPageLayout** (já inclui Header):
```tsx
<FormPageLayout onLogout={handleLogout}>
  {/* conteúdo */}
</FormPageLayout>
```

---

## 📝 **Checklist de Validação**

Ao verificar o header em qualquer página:

- [ ] Altura é exatamente 60px
- [ ] Fundo é #154a84
- [ ] Borda inferior está presente e sutil
- [ ] Logo aparece em desktop (≥1024px)
- [ ] Menu mobile aparece em mobile (<1024px)
- [ ] "Bem-vindo" está visível
- [ ] Botão "Sair" está visível com ícone e texto
- [ ] Hover funciona (bg-white/10)
- [ ] Logout funciona ao clicar em "Sair"
- [ ] Menu toggle funciona em mobile (se aplicável)

---

**Status:** ✅ **Implementação Completa**  
**Data:** 2025-01-18  
**Versão:** Figma Import v1.0
