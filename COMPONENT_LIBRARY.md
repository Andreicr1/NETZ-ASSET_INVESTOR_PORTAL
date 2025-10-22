# 📚 Biblioteca de Componentes - Portal Netz Asset

## Componentes Customizados

### 🎨 Layout Components

#### `Sidebar.tsx`

Menu lateral com navegação principal do portal.

**Props:**

```typescript
interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
}
```

**Recursos:**

- Responsivo (fixo em desktop, off-canvas em mobile)
- Animações suaves
- Estado ativo visual
- Hover effects
- Logo + menu items + footer

---

#### `Header.tsx`

Cabeçalho com informações do usuário e logout.

**Props:**

```typescript
interface HeaderProps {
  userEmail: string;
  onLogout: () => void;
  onMenuToggle: () => void;
}
```

**Recursos:**

- Botão de menu mobile
- Email do usuário
- Botão de logout
- Border bottom sutil

---

#### `QuickNav.tsx`

Navegação rápida flutuante (apenas para demo).

**Props:**

```typescript
interface QuickNavProps {
  onNavigate: (page: string) => void;
}
```

**Recursos:**

- Botão flutuante no canto inferior direito
- Menu expansível com lista de páginas
- Útil para demonstrações

---

### 📋 Data Display

#### `InfoCard.tsx`

Card para exibir informações com ícone.

**Props:**

```typescript
interface InfoCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  variant?: "default" | "success" | "warning" | "danger";
}
```

**Exemplo de uso:**

```tsx
<InfoCard
  title="Investimento Total"
  value="R$ 250.000"
  icon={DollarSign}
  subtitle="Atualizado em 17/10/2025"
/>
```

---

#### `ActionCard.tsx`

Card clicável para ações com animação hover.

**Props:**

```typescript
interface ActionCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: "primary" | "secondary";
}
```

**Recursos:**

- Hover com elevação
- Borda animada no topo
- Ícone com background
- Duas variantes (primary/secondary)

**Exemplo de uso:**

```tsx
<ActionCard
  title="Nova Subscrição"
  description="Solicite uma nova subscrição em poucos passos"
  icon={PlusCircle}
  onClick={() => navigate("subscription")}
  variant="primary"
/>
```

---

### 📝 Forms & Inputs

#### `FileUpload.tsx`

Upload de arquivos com drag & drop.

**Props:**

```typescript
interface FileUploadProps {
  onFilesChange: (files: UploadedFile[]) => void;
  acceptedTypes?: string;
  maxSize?: number;
}
```

**Recursos:**

- Drag and drop
- Preview de arquivos
- Barra de progresso
- Validação de tipo/tamanho
- Estados: uploading, success, error
- Remove individual de arquivos

**Exemplo de uso:**

```tsx
<FileUpload
  onFilesChange={(files) => setUploadedFiles(files)}
  acceptedTypes=".pdf,.jpg,.jpeg,.png"
  maxSize={10}
/>
```

---

#### `StepIndicator.tsx`

Indicador de progresso para formulários multi-step.

**Props:**

```typescript
interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
}

interface Step {
  number: number;
  title: string;
  description: string;
}
```

**Recursos:**

- Progress bar animada
- Estados: completed, active, pending
- Ícones dinâmicos (número ou checkmark)
- Responsivo

**Exemplo de uso:**

```tsx
<StepIndicator
  steps={[
    { number: 1, title: "Dados", description: "Informações" },
    {
      number: 2,
      title: "Endereço",
      description: "Localização",
    },
  ]}
  currentStep={1}
/>
```

---

### 🔔 Feedback Components

#### `Toast.tsx`

Notificação temporária para feedback ao usuário.

**Props:**

```typescript
interface ToastProps {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
  duration?: number; // ms, padrão 5000
}
```

**Recursos:**

- Auto-dismiss configurável
- Animação de entrada/saída
- 3 variantes (success, error, info)
- Ícones contextuais
- Botão de fechar manual

**Exemplo de uso:**

```tsx
{
  showToast && (
    <Toast
      message="Subscrição enviada com sucesso!"
      type="success"
      onClose={() => setShowToast(false)}
    />
  );
}
```

---

#### `Loading.tsx`

Indicador de carregamento.

**Props:**

```typescript
interface LoadingProps {
  fullScreen?: boolean;
  message?: string;
}
```

**Recursos:**

- Modo fullscreen ou inline
- Spinner animado
- Mensagem customizável
- Backdrop com blur (fullscreen)

**Exemplo de uso:**

```tsx
// Inline
<Loading message="Carregando documentos..." />

// Fullscreen
<Loading fullScreen message="Processando..." />
```

---

#### `Modal.tsx`

Modal genérico e reutilizável.

**Props:**

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}
```

**Recursos:**

- Backdrop com blur
- Scroll interno no conteúdo
- Footer customizável
- 4 tamanhos predefinidos
- Fecha com ESC ou click fora
- Bloqueia scroll do body

**Exemplo de uso:**

```tsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirmar Ação"
  size="md"
  footer={
    <>
      <Button
        variant="outline"
        onClick={() => setIsOpen(false)}
      >
        Cancelar
      </Button>
      <Button onClick={handleConfirm}>Confirmar</Button>
    </>
  }
>
  <p>Tem certeza que deseja continuar?</p>
</Modal>
```

---

## 🎨 ShadCN UI Components

O projeto inclui 40+ componentes do ShadCN UI em `/components/ui/`:

### Principais componentes:

#### Forms

- `Input` - Campo de texto
- `Textarea` - Campo de texto multilinha
- `Select` - Dropdown de seleção
- `Checkbox` - Caixa de seleção
- `RadioGroup` - Grupo de radio buttons
- `Switch` - Toggle switch
- `Slider` - Controle deslizante
- `Calendar` - Seletor de data
- `Form` - Wrapper de formulário com validação

#### Data Display

- `Table` - Tabela com sort/filter
- `Card` - Container de conteúdo
- `Badge` - Tag/label pequena
- `Avatar` - Imagem de perfil
- `Separator` - Divisor visual
- `Skeleton` - Placeholder de loading

#### Feedback

- `Alert` - Mensagem de aviso
- `AlertDialog` - Diálogo de confirmação
- `Toast` / `Sonner` - Notificações
- `Progress` - Barra de progresso

#### Overlay

- `Dialog` - Modal/diálogo
- `Sheet` - Painel lateral
- `Popover` - Popover flutuante
- `Tooltip` - Dica ao hover
- `DropdownMenu` - Menu dropdown
- `ContextMenu` - Menu de contexto
- `HoverCard` - Card ao hover

#### Navigation

- `Tabs` - Abas de navegação
- `Accordion` - Accordion expansível
- `Breadcrumb` - Breadcrumb navigation
- `Pagination` - Paginação
- `NavigationMenu` - Menu de navegação
- `Menubar` - Barra de menu

#### Outros

- `Button` - Botão
- `Collapsible` - Conteúdo recolhível
- `Command` - Paleta de comandos
- `Drawer` - Gaveta lateral
- `Carousel` - Carrossel
- `Resizable` - Painéis redimensionáveis
- `ScrollArea` - Área com scroll customizado
- `Sidebar` - Sidebar component

---

## 📖 Como Usar os Componentes

### Importação

```tsx
// Componentes customizados
import { InfoCard } from "./components/InfoCard";
import { FileUpload } from "./components/FileUpload";

// ShadCN UI
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
```

### Exemplo Completo

```tsx
import { useState } from "react";
import { InfoCard } from "./components/InfoCard";
import { ActionCard } from "./components/ActionCard";
import { FileUpload } from "./components/FileUpload";
import { Toast } from "./components/Toast";
import { Modal } from "./components/Modal";
import { Button } from "./components/ui/button";
import { DollarSign, PlusCircle } from "lucide-react";

function MyPage() {
  const [showToast, setShowToast] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [files, setFiles] = useState([]);

  return (
    <div className="space-y-8 p-8">
      {/* Info Cards */}
      <div className="grid grid-cols-3 gap-6">
        <InfoCard
          title="Total"
          value="R$ 100.000"
          icon={DollarSign}
          subtitle="Atualizado hoje"
        />
      </div>

      {/* Action Card */}
      <ActionCard
        title="Nova Ação"
        description="Clique para começar"
        icon={PlusCircle}
        onClick={() => setShowModal(true)}
        variant="primary"
      />

      {/* File Upload */}
      <FileUpload
        onFilesChange={setFiles}
        acceptedTypes=".pdf,.jpg"
        maxSize={10}
      />

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Confirmação"
        footer={
          <Button
            onClick={() => {
              setShowModal(false);
              setShowToast(true);
            }}
          >
            Confirmar
          </Button>
        }
      >
        <p>Deseja continuar?</p>
      </Modal>

      {/* Toast */}
      {showToast && (
        <Toast
          message="Ação concluída!"
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
```

---

## 🎨 Variantes e Temas

### Botões

```tsx
<Button variant="default">Default</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>

<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

### Cards

```tsx
<InfoCard variant="default" {...props} />
<InfoCard variant="success" {...props} />
<InfoCard variant="warning" {...props} />
<InfoCard variant="danger" {...props} />
```

### Alerts

```tsx
<Alert variant="default">Info</Alert>
<Alert variant="destructive">Error</Alert>
```

---

## 🎯 Boas Práticas

### 1. Sempre use componentes reutilizáveis

❌ **Errado:**

```tsx
<div className="p-6 bg-white rounded-lg border">
  <h3>Título</h3>
  <p>Conteúdo</p>
</div>
```

✅ **Correto:**

```tsx
<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
  </CardHeader>
  <CardContent>
    <p>Conteúdo</p>
  </CardContent>
</Card>
```

### 2. Use ícones do Lucide React

```tsx
import { User, Home, Settings } from "lucide-react";

<User className="w-5 h-5" />;
```

### 3. Mantenha a consistência de cores

Use as cores do design system:

- `#0f3c6e` - Azul sidebar
- `#154a84` - Azul botões
- `#f0f4f8` - Background
- `#64748b` - Texto secundário
- `#16a34a` - Sucesso
- `#dc2626` - Erro

### 4. Responsividade

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* Conteúdo */}
</div>
```

### 5. Estados de Loading

```tsx
{
  isLoading ? <Loading message="Carregando..." /> : <Content />;
}
```

---

## 📚 Recursos Adicionais

- **Tailwind CSS Docs**: https://tailwindcss.com/docs
- **ShadCN UI**: https://ui.shadcn.com/
- **Lucide Icons**: https://lucide.dev/
- **React Docs**: https://react.dev/

---

**Última atualização:** 17/10/2025