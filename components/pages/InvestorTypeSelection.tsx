import {
  UserIcon,
  BuildingOfficeIcon,
} from "@heroicons/react/24/outline";

interface InvestorTypeSelectionProps {
  onSelectType: (type: "individual" | "entity") => void;
}

export function InvestorTypeSelection({
  onSelectType,
}: InvestorTypeSelectionProps) {
  return (
    <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center p-4">
      <div className="max-w-5xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-[#154a84] rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl font-bold text-white">
              N
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl text-[#0f3c6e] mb-3">
            Netz Private Credit Fund
          </h1>
          <p className="text-lg text-[#64748b] max-w-2xl mx-auto">
            Para iniciar sua subscrição,selecione o tipo de
            investidor:
          </p>
        </div>

        {/* Investor Type Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Individual Card */}
          <button
            onClick={() => onSelectType("individual")}
            className="group bg-white rounded-2xl border-2 border-[#e5eaf2] hover:border-[#154a84] transition-all duration-300 p-8 text-left hover:shadow-xl"
          >
            <div className="space-y-6">
              {/* Icon */}
              <div className="w-16 h-16 bg-blue-50 group-hover:bg-blue-100 rounded-xl flex items-center justify-center transition-colors">
                <UserIcon className="w-8 h-8 text-[#154a84]" />
              </div>

              {/* Title */}
              <div>
                <h2 className="text-2xl text-[#0f3c6e] mb-2">
                  Pessoa Física
                </h2>
                <p className="text-[#64748b]">
                  Subscrição individual para investidores pessoa
                  física
                </p>
              </div>

              {/* Features */}
              <ul className="space-y-2 text-sm text-[#64748b]">
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>Documentação simplificada</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>CPF e RG/CNH/Passaporte</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>Comprovante de residência</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>
                    Declaração de compliance PEP/AML/FATCA
                  </span>
                </li>
              </ul>

              {/* CTA */}
              <div className="pt-4">
                <div className="flex items-center gap-2 text-[#154a84] group-hover:gap-3 transition-all">
                  <span>Iniciar Subscrição</span>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </button>

          {/* Entity Card */}
          <button
            onClick={() => onSelectType("entity")}
            className="group bg-white rounded-2xl border-2 border-[#e5eaf2] hover:border-[#154a84] transition-all duration-300 p-8 text-left hover:shadow-xl"
          >
            <div className="space-y-6">
              {/* Icon */}
              <div className="w-16 h-16 bg-blue-50 group-hover:bg-blue-100 rounded-xl flex items-center justify-center transition-colors">
                <BuildingOfficeIcon className="w-8 h-8 text-[#154a84]" />
              </div>

              {/* Title */}
              <div>
                <h2 className="text-2xl text-[#0f3c6e] mb-2">
                  Pessoa Jurídica
                </h2>
                <p className="text-[#64748b]">
                  Subscrição corporativa para empresas e
                  entidades
                </p>
              </div>

              {/* Features */}
              <ul className="space-y-2 text-sm text-[#64748b]">
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>Documentação corporativa completa</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>CNPJ e Contrato Social</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>
                    Documentos dos sócios/representantes
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-0.5">
                    •
                  </span>
                  <span>
                    Declaração de compliance corporativo
                  </span>
                </li>
              </ul>

              {/* CTA */}
              <div className="pt-4">
                <div className="flex items-center gap-2 text-[#154a84] group-hover:gap-3 transition-all">
                  <span>Iniciar Subscrição</span>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Important Notice */}
        <div className="bg-white rounded-xl border border-[#e5eaf2] p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-[#154a84]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-[#0f3c6e] mb-2">
                Informações Importantes
              </h3>
              <ul className="space-y-2 text-sm text-[#64748b]">
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-1.5 flex-shrink-0">
                    •
                  </span>
                  <span>
                    O processo de subscrição é dividido em 7
                    etapas e leva aproximadamente 15-20 minutos
                    para completar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-1.5 flex-shrink-0">
                    •
                  </span>
                  <span>
                    Você pode salvar seu progresso a qualquer
                    momento e continuar mais tarde.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-1.5 flex-shrink-0">
                    •
                  </span>
                  <span>
                    Após enviar sua subscrição, o processo de
                    análise e compliance normalmente leva de 2 a
                    3 semanas.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#154a84] mt-1.5 flex-shrink-0">
                    •
                  </span>
                  <span>
                    Tenha em mãos todos os documentos
                    necessários antes de iniciar o processo.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="text-center mt-8">
          <p className="text-sm text-[#64748b]">
            Dúvidas sobre qual opção escolher?{" "}
            <a
              href="mailto:contato@netzasset.com"
              className="text-[#154a84] hover:underline"
            >
              Fale com nossa equipe
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}