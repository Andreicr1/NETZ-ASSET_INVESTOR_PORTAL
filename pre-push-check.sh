#!/bin/bash

# ============================================================================
# PRE-PUSH CHECK SCRIPT
# Portal do Investidor - Netz Asset Offshore
# ============================================================================
# Este script verifica se o repositório está pronto para push no GitLab
# Execute antes de fazer o primeiro push: bash pre-push-check.sh
# ============================================================================

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║          VERIFICAÇÃO PRÉ-PUSH - NETZ ASSET GITLAB             ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Contadores
CHECKS_PASSED=0
CHECKS_FAILED=0
WARNINGS=0

# ============================================================================
# FUNÇÃO: Verificar arquivo existe
# ============================================================================
check_file_exists() {
    local file=$1
    local description=$2
    
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅${NC} $description"
        ((CHECKS_PASSED++))
        return 0
    else
        echo -e "${RED}❌${NC} $description - ARQUIVO NÃO ENCONTRADO: $file"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# ============================================================================
# FUNÇÃO: Verificar arquivo NÃO existe (segurança)
# ============================================================================
check_file_not_exists() {
    local file=$1
    local description=$2
    
    if [ ! -f "$file" ]; then
        echo -e "${GREEN}✅${NC} $description"
        ((CHECKS_PASSED++))
        return 0
    else
        echo -e "${RED}❌ PERIGO!${NC} $description - ARQUIVO ENCONTRADO: $file"
        echo -e "${YELLOW}   ⚠️  Este arquivo NÃO deve ser commitado!${NC}"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# ============================================================================
# FUNÇÃO: Verificar conteúdo no arquivo
# ============================================================================
check_content_in_file() {
    local file=$1
    local pattern=$2
    local description=$3
    
    if grep -q "$pattern" "$file" 2>/dev/null; then
        echo -e "${GREEN}✅${NC} $description"
        ((CHECKS_PASSED++))
        return 0
    else
        echo -e "${YELLOW}⚠️${NC}  $description - NÃO ENCONTRADO"
        ((WARNINGS++))
        return 1
    fi
}

# ============================================================================
# FUNÇÃO: Verificar diretório NÃO existe
# ============================================================================
check_dir_not_exists() {
    local dir=$1
    local description=$2
    
    if [ ! -d "$dir" ]; then
        echo -e "${GREEN}✅${NC} $description"
        ((CHECKS_PASSED++))
        return 0
    else
        echo -e "${RED}❌ PERIGO!${NC} $description - DIRETÓRIO ENCONTRADO: $dir"
        echo -e "${YELLOW}   ⚠️  Este diretório NÃO deve ser commitado!${NC}"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# ============================================================================
# 1. VERIFICAR ARQUIVOS DE CONFIGURAÇÃO
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1️⃣  Arquivos de Configuração GitLab"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

check_file_exists ".gitignore" ".gitignore existe"
check_file_exists ".gitlab-ci.yml" ".gitlab-ci.yml existe"
check_file_exists ".env.example" ".env.example existe"

# ============================================================================
# 2. VERIFICAR DOCUMENTAÇÃO
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "2️⃣  Arquivos de Documentação"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

check_file_exists "README.md" "README.md existe"
check_file_exists "README_GITLAB.md" "README_GITLAB.md existe"
check_file_exists "CONTRIBUTING.md" "CONTRIBUTING.md existe"
check_file_exists "CHANGELOG.md" "CHANGELOG.md existe"
check_file_exists "SETUP_GITLAB.md" "SETUP_GITLAB.md existe"
check_file_exists "GITLAB_CHECKLIST.md" "GITLAB_CHECKLIST.md existe"

# ============================================================================
# 3. VERIFICAR SEGURANÇA (ARQUIVOS QUE NÃO DEVEM EXISTIR)
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "3️⃣  Verificação de Segurança (arquivos que NÃO devem existir)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

check_file_not_exists ".env" ".env NÃO deve existir"
check_file_not_exists ".env.local" ".env.local NÃO deve existir"
check_file_not_exists ".env.development" ".env.development NÃO deve existir"
check_file_not_exists ".env.production" ".env.production NÃO deve existir"
check_dir_not_exists "node_modules" "node_modules/ NÃO deve existir"
check_dir_not_exists "dist" "dist/ NÃO deve existir"
check_dir_not_exists "build" "build/ NÃO deve existir"

# ============================================================================
# 4. VERIFICAR .gitignore
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "4️⃣  Verificar conteúdo do .gitignore"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

check_content_in_file ".gitignore" "node_modules" "node_modules/ está no .gitignore"
check_content_in_file ".gitignore" ".env" ".env* está no .gitignore"
check_content_in_file ".gitignore" "dist" "dist/ está no .gitignore"
check_content_in_file ".gitignore" "build" "build/ está no .gitignore"

# ============================================================================
# 5. VERIFICAR ESTRUTURA DO PROJETO
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "5️⃣  Verificar Estrutura do Projeto"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

check_file_exists "App.tsx" "App.tsx existe"
check_file_exists "components/Header.tsx" "components/Header.tsx existe"
check_file_exists "components/Sidebar.tsx" "components/Sidebar.tsx existe"
check_file_exists "components/pages/Login.tsx" "Login.tsx existe"
check_file_exists "components/pages/Dashboard.tsx" "Dashboard.tsx existe"
check_file_exists "supabase/functions/server/index.tsx" "Backend index.tsx existe"
check_file_exists "styles/globals.css" "globals.css existe"

# ============================================================================
# 6. VERIFICAR GIT
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "6️⃣  Verificar Git"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ -d ".git" ]; then
    echo -e "${GREEN}✅${NC} Repositório Git inicializado"
    ((CHECKS_PASSED++))
else
    echo -e "${YELLOW}⚠️${NC}  Repositório Git NÃO inicializado"
    echo -e "${YELLOW}   Execute: git init${NC}"
    ((WARNINGS++))
fi

# Verificar se há commits
if git rev-parse HEAD >/dev/null 2>&1; then
    echo -e "${GREEN}✅${NC} Commits existem no repositório"
    ((CHECKS_PASSED++))
else
    echo -e "${YELLOW}⚠️${NC}  Nenhum commit ainda"
    echo -e "${YELLOW}   Execute: git add . && git commit -m \"Initial commit\"${NC}"
    ((WARNINGS++))
fi

# ============================================================================
# 7. BUSCAR CREDENCIAIS NO CÓDIGO (EXTRA SEGURANÇA)
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "7️⃣  Buscar Credenciais Hardcoded (pode demorar um pouco...)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Buscar padrões suspeitos
SUSPICIOUS_PATTERNS=(
    "password.*=.*['\"].*['\"]"
    "api[_-]?key.*=.*['\"].*['\"]"
    "secret.*=.*['\"].*['\"]"
    "token.*=.*['\"].*['\"]"
)

CREDENTIALS_FOUND=0

for pattern in "${SUSPICIOUS_PATTERNS[@]}"; do
    if grep -r -i -E "$pattern" --include="*.tsx" --include="*.ts" --include="*.js" . 2>/dev/null | grep -v "node_modules" | grep -v ".git" | grep -v "pre-push-check" > /dev/null; then
        echo -e "${RED}⚠️  ATENÇÃO!${NC} Possível credencial encontrada com padrão: $pattern"
        ((CREDENTIALS_FOUND++))
    fi
done

if [ $CREDENTIALS_FOUND -eq 0 ]; then
    echo -e "${GREEN}✅${NC} Nenhuma credencial óbvia encontrada no código"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}❌${NC} $CREDENTIALS_FOUND possíveis credenciais encontradas!"
    echo -e "${YELLOW}   Revise o código manualmente antes do push${NC}"
    ((CHECKS_FAILED++))
fi

# ============================================================================
# RESUMO FINAL
# ============================================================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 RESUMO DA VERIFICAÇÃO"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "   ${GREEN}Checks Passou:${NC}  $CHECKS_PASSED"
echo -e "   ${RED}Checks Falhou:${NC}  $CHECKS_FAILED"
echo -e "   ${YELLOW}Avisos:${NC}         $WARNINGS"
echo ""

# ============================================================================
# DECISÃO FINAL
# ============================================================================
if [ $CHECKS_FAILED -eq 0 ]; then
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${GREEN}✅ PRONTO PARA PUSH!${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "Todos os checks críticos passaram!"
    
    if [ $WARNINGS -gt 0 ]; then
        echo -e "${YELLOW}Há $WARNINGS avisos, mas você pode prosseguir.${NC}"
    fi
    
    echo ""
    echo "Próximos passos:"
    echo "1. git init                    (se ainda não fez)"
    echo "2. git add ."
    echo "3. git commit -m \"Initial commit: Netz Asset Offshore Investor Portal v1.0.0\""
    echo "4. git remote add origin https://gitlab.com/SEU-USUARIO/netz-asset-investor-portal.git"
    echo "5. git push -u origin main"
    echo ""
    echo "📖 Veja README_GITLAB.md para instruções completas"
    echo ""
    
    exit 0
else
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${RED}❌ NÃO PRONTO PARA PUSH!${NC}"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo -e "${RED}$CHECKS_FAILED checks críticos falharam!${NC}"
    echo ""
    echo "Por favor, corrija os problemas acima antes de fazer push."
    echo ""
    echo "Problemas comuns:"
    echo "• Arquivos .env não devem ser commitados"
    echo "• node_modules/ deve estar no .gitignore"
    echo "• Remova credenciais hardcoded do código"
    echo ""
    echo "📖 Veja GITLAB_CHECKLIST.md para mais detalhes"
    echo ""
    
    exit 1
fi
