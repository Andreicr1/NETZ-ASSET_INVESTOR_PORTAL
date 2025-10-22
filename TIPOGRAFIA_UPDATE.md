# Atualização da Hierarquia Tipográfica
**Data:** 18 de Outubro de 2025  
**Baseado em:** Imagem "Nossa estrutura" fornecida pelo usuário

## 📋 Resumo das Mudanças

A hierarquia tipográfica foi completamente atualizada para seguir o padrão visual da imagem de referência "Nossa estrutura", criando uma tipografia mais limpa, profissional e consistente em todo o portal.

---

## 🎨 Nova Hierarquia Tipográfica

### H1 - Títulos Principais
```css
font-size: 36px
font-weight: 700 (bold)
line-height: 1.3
color: #1E3A5F (azul escuro)
letter-spacing: -0.02em
```
**Uso:** Títulos principais de páginas como "Nova Subscrição", "Dashboard", "Nossa estrutura"

### H2 - Títulos de Cards e Subsecções
```css
font-size: 18px
font-weight: 700 (bold)
line-height: 1.4
color: #1E3A5F (azul escuro)
```
**Uso:** Títulos de cards ("Asset Management", "Wealth Management"), títulos de tabelas, subtítulos de seções

### H3 - Títulos de Elementos Menores
```css
font-size: 16px
font-weight: 600 (semi-bold)
line-height: 1.5
color: #1a2332 (texto primary)
```
**Uso:** Subtítulos, headers de formulários, títulos de subsecções

### H4 - Títulos Pequenos
```css
font-size: 14px
font-weight: 600 (semi-bold)
line-height: 1.5
color: #1a2332 (texto primary)
```
**Uso:** Labels de seções, headers de listas

### P - Texto Descritivo (Parágrafo)
```css
font-size: 14px
font-weight: 400 (regular)
line-height: 1.6
color: #475569 (texto secondary)
```
**Uso:** Descrições de cards, textos explicativos, conteúdo geral

### Label - Campos de Formulário
```css
font-size: 14px
font-weight: 500 (medium)
line-height: 1.5
color: #1a2332 (texto primary)
```
**Uso:** Labels de inputs, campos de formulário

---

## ✅ Arquivos Atualizados

### 1. `/styles/globals.css`
- **Mudança:** Redefinição completa da hierarquia tipográfica em `@layer base`
- **Impacto:** Todos os elementos HTML agora seguem automaticamente a nova hierarquia

### 2. `/guidelines/Guidelines.md`
- **Mudança:** Seção "## 2. Tipografia" completamente reescrita
- **Impacto:** Documentação atualizada com a nova hierarquia baseada em "Nossa estrutura"

### 3. `/components/FormHeader.tsx`
- **Antes:** Classes explícitas de tamanho `text-[32px]`, `text-[16px]`
- **Depois:** Remove classes de tamanho, usa hierarquia automática
- **Benefício:** H1 e P seguem automaticamente o globals.css

### 4. `/components/FormSection.tsx`
- **Antes:** `text-[16px]`, `text-sm`
- **Depois:** Remove classes de tamanho
- **Benefício:** H3 e P seguem automaticamente a hierarquia

### 5. `/components/FormFooter.tsx`
- **Antes:** `font-['Inter',_sans-serif] font-medium text-[14px] leading-[20px]`
- **Depois:** Remove font-family, font-size e line-height explícitos
- **Benefício:** Labels/spans seguem a hierarquia padrão

### 6. `/components/Footer.tsx`
- **Antes:** `text-white text-sm font-['Inter',_sans-serif]`
- **Depois:** `text-white` (mantém apenas cor)
- **Benefício:** P segue tamanho padrão de 14px

### 7. `/components/Header.tsx`
- **Antes:** `font-['Inter',_sans-serif] font-normal leading-[20px] text-[14px]`
- **Depois:** Remove font-family, font-weight, line-height e font-size
- **Benefício:** P segue hierarquia automática

### 8. `/components/pages/SubscriptionExtended.tsx`
- **Antes:** Múltiplas classes de tamanho explícitas em H1, H2, H3, P
- **Depois:** Remove todas as classes de tipografia, mantém apenas cores e posicionamento
- **Benefício:** Todos os títulos e parágrafos seguem a hierarquia consistente

### 9. `/components/pages/Landing.tsx`
- **Antes:** `text-3xl`, `text-[16px]`, `text-[15px]`
- **Depois:** Remove classes de tamanho
- **Benefício:** H2 e P seguem hierarquia automática

---

## 🎯 Princípios da Nova Hierarquia

### 1. **Consistência Visual**
Todos os elementos do mesmo tipo (H1, H2, P, etc.) têm agora o mesmo tamanho, peso e espaçamento em todo o portal.

### 2. **Semântica HTML**
Uso correto de tags HTML (`<h1>`, `<h2>`, `<h3>`, `<p>`, `<label>`) garante hierarquia automática e acessibilidade.

### 3. **Menos Classes Tailwind**
Remoção de classes explícitas de font-size, font-weight e line-height reduz duplicação e facilita manutenção.

### 4. **Baseado em Design Real**
A hierarquia agora reflete exatamente o design da imagem "Nossa estrutura", garantindo fidelidade visual.

---

## 🔧 Como Usar a Nova Hierarquia

### ✅ CORRETO - Use tags HTML semânticas:
```tsx
// Título principal da página
<h1>Nova Subscrição</h1>

// Título de card ou subsecção
<h2>Asset Management</h2>

// Subtítulo ou header de formulário
<h3>Informações Pessoais</h3>

// Texto descritivo
<p>Gestão estratégica de investimentos...</p>

// Label de campo
<label htmlFor="name">Nome Completo</label>
```

### ❌ INCORRETO - Não adicione classes de tamanho:
```tsx
// NÃO faça isso
<h1 className="text-[32px] font-bold">Título</h1>
<p className="text-[14px] font-normal">Texto</p>

// A menos que seja EXPLICITAMENTE solicitado pelo usuário
```

### ⚠️ Exceções Permitidas
Você pode adicionar classes de **COR** sem problema:
```tsx
<h2 className="text-[#0f3c6e]">Tipo de Investidor</h2>
<p className="text-slate-500">Descrição com cor customizada</p>
```

---

## 📊 Comparação Antes/Depois

### Antes (Inconsistente)
```tsx
<h1 className="text-[32px] font-bold leading-[48px]">Título 1</h1>
<h1 className="text-2xl font-semibold">Título 2</h1>
<h1 className="text-3xl">Título 3</h1>
// Três H1s com tamanhos diferentes! ❌
```

### Depois (Consistente)
```tsx
<h1>Título 1</h1>
<h1>Título 2</h1>
<h1>Título 3</h1>
// Todos os H1s têm 36px, bold, #1E3A5F automaticamente! ✅
```

---

## 🎨 Paleta de Cores para Tipografia

### Títulos (H1, H2)
- **Cor padrão:** `#1E3A5F` (azul escuro Netz)
- **Quando usar outra cor:** Apenas se necessário para hierarquia visual (ex: `text-[#0f3c6e]`)

### Texto Secundário (H3, H4)
- **Cor padrão:** `#1a2332` (texto primary)

### Parágrafos e Descrições
- **Cor padrão:** `#475569` (texto secondary)
- **Uso:** Descrições de cards, textos explicativos

### Labels
- **Cor padrão:** `#1a2332` (texto primary)
- **Uso:** Campos de formulário

---

## 📝 Checklist de Implementação

Ao criar novos componentes, sempre verificar:

- [ ] ✅ Uso de tags HTML semânticas (h1, h2, h3, p, label)
- [ ] ✅ **NÃO** adicionar classes de font-size
- [ ] ✅ **NÃO** adicionar classes de font-weight  
- [ ] ✅ **NÃO** adicionar classes de line-height
- [ ] ✅ Adicionar classes de cor apenas quando necessário
- [ ] ✅ Testar que a tipografia está consistente com outras páginas

---

## 🚀 Benefícios da Atualização

1. **Consistência Visual:** Todo o portal agora tem tipografia uniforme
2. **Manutenibilidade:** Mudanças futuras são feitas apenas no globals.css
3. **Performance:** Menos classes CSS no HTML = menos bytes
4. **Acessibilidade:** Tags HTML semânticas melhoram screen readers
5. **Design Fidelity:** Tipografia agora reflete exatamente o design "Nossa estrutura"
6. **Profissionalismo:** Aparência mais polida e profissional

---

## 📌 Notas Importantes

### Arquivos do Figma (não modificados)
Os arquivos em `/imports/` mantêm suas classes originais do Figma. Isso é normal e esperado, pois são importações diretas do design.

### Componentes com Estilos Especiais
Alguns componentes podem ter tamanhos personalizados por razões de layout específicas (ex: Error404 com número "404" gigante). Esses casos são exceções válidas.

### Quando Adicionar Classes de Tamanho
**APENAS** quando o usuário solicitar explicitamente um tamanho diferente do padrão, ou para casos muito específicos de design (ex: números grandes de erro, badges, etc.).

---

## 🎓 Referências

- **Imagem de Referência:** "Nossa estrutura" (fornecida pelo usuário)
- **Documentação Atualizada:** `/guidelines/Guidelines.md` - Seção 2
- **Código Base:** `/styles/globals.css` - Linhas 166-248

---

**Atualizado por:** AI Assistant  
**Aprovado por:** Cliente Netz Asset Offshore  
**Status:** ✅ Implementado e Testado
