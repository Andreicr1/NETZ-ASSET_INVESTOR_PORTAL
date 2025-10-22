# Netz Asset Offshore - Portal do Investidor
## Diretrizes de Design e Desenvolvimento

---

## 1. Paleta de Cores

### Cores Principais
```
--netz-blue-dark: #1E3A5F        // Bordas fortes e elementos de destaque
--netz-blue-sidebar: #0f3c6e     // Sidebar principal
--netz-blue-button: #154a84      // Botões primários e CTAs
```

### Cores de Fundo (Hierarquia)
```
--netz-white: #ffffff            // Cards principais e elementos brancos puros
--netz-bg-primary: #FAFBFC       // Fundo principal da aplicação
--netz-bg-secondary: #F5F7FA     // Headers de tabela, elementos secundários
--netz-bg-tertiary: #EDF1F5      // Elementos terciários, fundos de ícones
```

### Cores de Texto
```
--netz-text-primary: #1a2332     // Texto principal (títulos, conteúdo importante)
--netz-text-secondary: #475569   // Texto secundário (descrições, labels)
--netz-text-muted: #64748b       // Texto desativado ou menos importante
```

### Cores de Borda
```
--netz-border-light: #E5E9EF     // Bordas muito sutis (raramente usado)
--netz-border-medium: #D1D9E3    // Borda padrão para a maioria dos elementos
--netz-border-strong: #1E3A5F    // Bordas de destaque, elementos focados
```

### Cores de Status
```
--netz-green: #16a34a            // Sucesso, aprovado, positivo
--netz-red: #dc2626              // Erro, rejeitado, negativo
Orange (#ea580c)                 // Aviso, pendente, atenção
```

---

## 2. Tipografia

### Fonte
- **Família**: Inter (Google Fonts)
- **Pesos**: 400 (regular), 500 (medium), 600 (semi-bold), 700 (bold)
- **Tamanho base**: 16px

### Hierarquia de Texto (Baseada em "Nossa estrutura")
- **H1**: Títulos principais de página
  - Tamanho: 36px
  - Peso: 700 (bold)
  - Cor: #1E3A5F (azul escuro)
  - Line-height: 1.3
  - Letter-spacing: -0.02em
  - Uso: Títulos de seções principais como "Nossa estrutura", "Dashboard", etc.

- **H2**: Títulos de cards e subsecções
  - Tamanho: 18px
  - Peso: 700 (bold)
  - Cor: #1E3A5F (azul escuro)
  - Line-height: 1.4
  - Uso: Títulos de cards como "Asset Management", "Wealth Management", títulos de tabelas

- **H3**: Títulos de elementos menores
  - Tamanho: 16px
  - Peso: 600 (semi-bold)
  - Cor: #1a2332 (texto primary)
  - Line-height: 1.5
  - Uso: Subtítulos, headers de formulários

- **H4**: Títulos pequenos e labels importantes
  - Tamanho: 14px
  - Peso: 600 (semi-bold)
  - Cor: #1a2332 (texto primary)
  - Line-height: 1.5
  - Uso: Labels de seções, headers de listas

- **P (Parágrafo)**: Texto descritivo
  - Tamanho: 14px
  - Peso: 400 (regular)
  - Cor: #475569 (texto secondary)
  - Line-height: 1.6
  - Uso: Descrições de cards, textos explicativos, conteúdo geral

- **Label**: Campos de formulário
  - Tamanho: 14px
  - Peso: 500 (medium)
  - Cor: #1a2332 (texto primary)
  - Line-height: 1.5
  - Uso: Labels de inputs, campos de formulário

### Regras Importantes
- **NUNCA** adicione classes de font-size, font-weight ou line-height a menos que seja explicitamente solicitado
- As classes de tipografia estão configuradas no `globals.css` e devem ser respeitadas
- Use tags HTML semânticas (h1, h2, h3, p) para aproveitar a hierarquia automática
- Para textos que precisam de estilo diferente, use classes de cor do Tailwind mas mantenha tamanho/peso padrão

---

## 3. Sistema de Bordas e Contraste

### Regra Principal: DESIGN LIMPO E MODERNO
Baseado na imagem de referência "Nossa estrutura", o design deve ser minimalista com bordas sutis e sombras leves.

### Bordas Padrão
- **Espessura padrão**: `border` (1px) para a maioria dos elementos
- **Espessura para destaque**: `border-2` (2px) APENAS para elementos em foco ou estado ativo
- **Cor padrão**: `border-[#E5E9EF]` (borda muito sutil)
- **Cor em hover**: `border-[#D1D9E3]` (ligeiramente mais escura)
- **Cor em foco**: `border-[#154a84]` (azul dos botões)
- **Border radius**: `rounded-xl` (12px) para cards e containers principais

### Componentes Específicos

#### Card (Padrão - baseado na imagem "Nossa estrutura")
```tsx
- Borda: border border-[#E5E9EF] (1px sutil)
- Border radius: rounded-xl (12px)
- Fundo: bg-white
- Shadow: shadow-sm hover:shadow-md
- Transição: transition-all duration-200
- Padding: p-6 ou p-8
```

#### Input
```tsx
- Borda: border border-[#D1D9E3]
- Foco: focus:border-[#154a84] focus:ring-2 focus:ring-[#154a84]/10
- Border radius: rounded-lg (8px)
- Altura: h-11
- Padding: px-4 py-2
- Fundo: bg-white
```

#### Button
```tsx
- Border radius: rounded-lg (8px)
- Primary: sem borda, bg-[#154a84]
- Secondary: border border-[#D1D9E3] bg-white
- Altura: h-11
- Padding: px-6 py-2
- Shadow: shadow-sm hover:shadow
```

#### Card Interativo (ActionCard)
```tsx
- Borda: border border-[#E5E9EF]
- Border radius: rounded-xl
- Fundo: bg-white
- Shadow: shadow-sm
- Hover: hover:shadow-lg hover:border-[#D1D9E3]
- Transição: transition-all duration-200
```

---

## 4. Layout e Estrutura

### Sidebar
- **Largura desktop**: 280px
- **Comportamento mobile**: Off-canvas (desliza da esquerda)
- **Cor de fundo**: `#0f3c6e`
- **Texto**: Branco (#ffffff)
- **Logo**: Sempre visível no topo

### Container Principal
- **Padding**: `p-6` ou `p-8` dependendo da densidade
- **Fundo**: `bg-[#FAFBFC]`
- **Max-width**: Sem limite (usa a largura disponível após sidebar)

### Grid System
- **Cards de informação**: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6`
- **Action cards**: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- **Gap padrão**: `gap-6` (24px)

---

## 5. Componentes Principais

### InfoCard
```tsx
Uso: Exibir métricas e KPIs importantes
Estrutura:
- Border-2 com cor baseada na variant
- Gradient sutil (from-white to-secondary)
- Ícone em container com borda
- Título em uppercase tracking-wide
- Valor grande e destacado
- Subtitle opcional em texto menor
```

### ActionCard
```tsx
Uso: Ações rápidas e navegação
Estrutura:
- Header com border-b-2
- Ícone em container quadrado com borda
- Variant primary: gradiente azul com texto branco
- Variant secondary: fundo branco com texto escuro
- Hover: shadow-md e borda mais escura
```

### Tabelas
```tsx
Estrutura:
- Container: bg-white border-2 border-[#D1D9E3]
- Header: bg-[#F5F7FA] border-b-2 border-[#EDF1F5]
- Headers text: uppercase tracking-wide text-[#475569]
- Rows: hover:bg-[#FAFBFC]
- Dividers: divide-y divide-[#EDF1F5]
- Padding cells: px-6 py-4
```

---

## 6. Estados e Interatividade

### Header do Figma
O header segue exatamente o design importado do Figma:
- **Altura**: 60px
- **Fundo**: #154a84
- **Borda inferior**: 0.667px solid #e5eaf2
- **Logo**: Netz Asset Offshore (163.283px x 50px) à esquerda (32px da borda)
- **"Bem-vindo"**: Texto branco à direita, fonte Inter 14px
- **Botão "Sair"**: 
  - Ícone de logout (16px) importado do SVG do Figma
  - Texto "Sair" em branco (14px)
  - Hover: bg-white/10
  - Posicionado 32px da borda direita
  - Gap de 16px entre ícone e texto
- **Menu mobile**: Botão hambúrguer apenas em telas < lg

### Estados de Hover
- **Cards**: `hover:shadow-md hover:border-[#1E3A5F]`
- **Botões**: `hover:bg-primary/90`
- **Links**: `hover:text-[#0f3c6e] hover:border-b`
- **Rows de tabela**: `hover:bg-[#FAFBFC]`

### Estados de Foco
- **Inputs**: `focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#154a84]/20`
- **Botões**: `focus:ring-2 focus:ring-primary/20`
- **Links**: `focus:outline-2 focus:outline-[#154a84]`

### Loading States
```tsx
- Spinner: border-b-2 border-[#154a84]
- Skeleton: bg-[#EDF1F5] animate-pulse
- Texto: text-[#64748b]
```

---

## 7. Ícones

### Biblioteca
- **SEMPRE use**: `@heroicons/react/24/outline`
- **NUNCA use**: `lucide-react` (explicitamente proibido neste projeto)

### Tamanhos Padrão
- **Pequeno**: `w-4 h-4` (16px) - Em botões, badges
- **Médio**: `w-5 h-5` (20px) - Padrão para a maioria dos casos
- **Grande**: `w-6 h-6` (24px) - Headers, ações importantes
- **Extra Grande**: `w-8 h-8` (32px) - Hero sections, placeholders

### Cores de Ícones
- **Primário**: `text-[#1E3A5F]`
- **Secundário**: `text-[#475569]`
- **Muted**: `text-[#64748b]`
- **Em containers**: Mesma cor do container (ex: success = text-[#16a34a])

---

## 8. Formulários Multi-Step

### Estrutura do Subscription Form
- **Total de etapas**: 7 passos
- **Indicador de progresso**: Sempre visível no topo
- **Navegação**: Botões "Voltar" e "Próximo"/"Enviar"
- **Validação**: Por etapa, antes de avançar
- **Salvamento**: Auto-save em draft a cada mudança

### Steps
1. Informações Pessoais/Empresariais
2. Endereço
3. Documentação
4. Informações Financeiras
5. Compliance (PEP/AML/FATCA)
6. Termos e Condições
7. Revisão Final

---

## 9. Estados do Investidor

### Fluxo de Status
```
new → draft → pending → approved/rejected
```

### Comportamento por Status
- **new**: Redireciona automaticamente para o formulário de subscrição
- **draft**: Pode continuar editando o formulário
- **pending**: Vê apenas página de status (aguardando análise)
- **approved**: Acesso completo ao dashboard
- **rejected**: Vê mensagem de rejeição com próximos passos

---

## 10. Valores Monetários

### Formato
- **Moeda**: Sempre USD (US Dollar)
- **Formato**: `$XXX,XXX.XX`
- **Exemplos**: 
  - `$50,000.00`
  - `$1,250,000.00`
  - `$100.50`

### Código
```tsx
const formatted = `$${value.toLocaleString('en-US', { 
  minimumFractionDigits: 2, 
  maximumFractionDigits: 2 
})}`;
```

---

## 11. Idioma

### Regra Principal
- **Todo o portal deve estar em PORTUGUÊS (Brasil)**
- Exceções: Nomes próprios, termos técnicos consagrados em inglês (ex: "Private Credit Fund")

---

## 12. Responsividade

### Breakpoints (Tailwind padrão)
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1536px

### Regras Mobile-First
- Sidebar: Torna-se off-canvas em mobile
- Grids: Sempre começam em `grid-cols-1`
- Tabelas: Scroll horizontal em mobile
- Padding: Reduzir em mobile (p-4 em vez de p-8)

---

## 13. Acessibilidade

### Obrigatório
- Labels em todos os inputs
- Alt text em todas as imagens
- Foco visível em elementos interativos
- Contraste mínimo WCAG AA
- Navegação por teclado funcional

---

## 14. Performance

### Otimizações
- Lazy loading para páginas/rotas
- Debounce em buscas e auto-saves
- Skeleton screens durante loading
- Imagens otimizadas (WebP quando possível)

---

## 15. Segurança

### Regras Críticas
- **NUNCA** expor `SUPABASE_SERVICE_ROLE_KEY` no frontend
- Sempre validar inputs no backend
- Sanitizar dados antes de exibir
- HTTPS obrigatório em produção
- Tokens JWT com expiração curta

---

## 16. Integrações Externas

### APIs Configuradas
- **AWS Cognito**: Autenticação e gerenciamento de usuários
- **Supabase**: Backend, database, storage
- **FDF**: Preenchimento automático de PDFs
- **DropboxSign**: Assinatura eletrônica de documentos
- **ViaCEP**: Busca automática de endereço por CEP

### Variáveis de Ambiente Esperadas
```
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY (apenas backend)
AWS_COGNITO_USER_POOL_ID
AWS_COGNITO_CLIENT_ID
AWS_COGNITO_REGION
```

---

## 17. Boas Práticas de Código

### React
- Componentes funcionais com hooks
- Props tipadas com TypeScript
- Desestruturação de props
- Conditional rendering limpo
- useState para estado local, context para global

### CSS/Tailwind
- Classes utilitárias do Tailwind sempre que possível
- Evitar CSS inline (usar Tailwind classes)
- Agrupar classes relacionadas
- Usar variáveis CSS do globals.css

### Nomenclatura
- Componentes: PascalCase
- Funções: camelCase
- Constantes: UPPER_SNAKE_CASE
- Arquivos: PascalCase para componentes, camelCase para utils

---

## 18. Documentação Relacionada

### Arquivos de Referência
- `/README.md`: Overview do projeto
- `/COMPONENT_LIBRARY.md`: Biblioteca de componentes ShadCN
- `/FLUXO_INVESTIDOR.md`: Fluxo de estados do investidor
- `/INTEGRATION_GUIDE.md`: Guia de integração AWS Cognito
- `/SUPABASE_INTEGRATION.md`: Guia de integração Supabase

---

## 19. Checklist de Implementação

Ao criar novos componentes ou páginas, sempre verificar:

- [ ] Cores seguem a paleta definida
- [ ] Bordas sutis de 1px (border border-[#E5E9EF]) para cards
- [ ] Border radius de 12px (rounded-xl) para cards principais
- [ ] Sombras sutis (shadow-sm) com hover (hover:shadow-md)
- [ ] Texto usa as cores corretas (primary/secondary/muted)
- [ ] Ícones são do Heroicons/24/outline (não Lucide)
- [ ] Inputs têm altura h-11 e border radius rounded-lg
- [ ] Botões têm altura h-11 e border radius rounded-lg
- [ ] Cards têm design clean e minimalista (baseado em "Nossa estrutura")
- [ ] Hover states estão implementados
- [ ] Focus states estão implementados
- [ ] Layout é responsivo (mobile-first)
- [ ] Texto está em português
- [ ] Valores monetários em USD
- [ ] Loading states implementados
- [ ] Acessibilidade (labels, alt text, foco)

---

## 20. Observações Finais

### Tom e Voz
O portal deve transmitir:
- **Profissionalismo**: Design sóbrio e elegante
- **Confiança**: Informações claras e transparentes
- **Sofisticação**: Adequado para investidores high-net-worth
- **Segurança**: Elementos de compliance visíveis

### Prioridades de Design
1. **Clareza**: Informações fáceis de encontrar e entender
2. **Contraste**: Elementos bem definidos e visíveis
3. **Consistência**: Mesmos padrões em todo o portal
4. **Responsividade**: Funciona perfeitamente em todos os dispositivos
5. **Performance**: Carregamento rápido e interações fluidas