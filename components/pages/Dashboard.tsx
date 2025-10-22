import {
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  DocumentTextIcon,
  ClockIcon,
  PlusCircleIcon,
  ArrowDownTrayIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { useState, useEffect, useCallback } from "react";
import type { AppPage } from "../../hooks/use-app-flow";
import { makeServerRequest } from "../../utils/api/client";
import { useAuthUser } from "../../utils/use-auth-user";
import { InfoCard } from "../InfoCard";
import { ActionCard } from "../ActionCard";

interface RecentDocument {
  id: string;
  name: string;
  date: string;
  status: string;
}

interface DashboardData {
  totalInvested: number;
  subscriptionsCount: number;
  documentsCount: number;
  openTicketsCount: number;
  recentDocuments: RecentDocument[];
}

interface DashboardProps {
  onNavigate: (page: AppPage) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { userId } = useAuthUser();

  const loadDashboardData = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const data = await makeServerRequest(`/users/${userId}/dashboard`, "GET");
      setDashboardData(data.dashboardData as DashboardData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [userId, loadDashboardData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mx-auto mb-4" />
          <p className="text-[#64748b]">Carregando dados...</p>
        </div>
      </div>
    );
  }

  const recentDocuments = dashboardData?.recentDocuments ?? [];
  const totalInvested = dashboardData?.totalInvested ?? 0;
  const subscriptionsCount = dashboardData?.subscriptionsCount ?? 0;
  const documentsCount = dashboardData?.documentsCount ?? 0;

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm px-8 py-6">
        <h1 className="mb-2">Netz Private Credit Fund</h1>
        <p>Gerencie suas subscricoes e acompanhe seus investimentos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InfoCard
          title="Investimento total"
          value={`$${totalInvested.toLocaleString("en-US")}`}
          icon={CurrencyDollarIcon}
          subtitle="Atualizado neste mes"
        />
        <InfoCard
          title="Rentabilidade anual"
          value="+12.5%"
          icon={ArrowTrendingUpIcon}
          variant="success"
          subtitle="Ultimos 12 meses"
        />
        <InfoCard
          title="Cotas ativas"
          value={subscriptionsCount.toString()}
          icon={DocumentTextIcon}
          subtitle="Em carteira"
        />
        <InfoCard
          title="Documentos"
          value={documentsCount.toString()}
          icon={ClockIcon}
          subtitle="Total de arquivos"
        />
      </div>

      <div>
        <h2 className="mb-4">Acoes rapidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ActionCard
            title="Nova subscricao"
            description="Solicite uma nova subscricao no fundo"
            icon={PlusCircleIcon}
            onClick={() => onNavigate("subscription")}
            variant="primary"
          />
          <ActionCard
            title="Ver documentos"
            description="Acesse seus documentos e relatorios"
            icon={DocumentTextIcon}
            onClick={() => onNavigate("documents")}
          />
          <ActionCard
            title="Suporte"
            description="Entre em contato com nossa equipe"
            icon={QuestionMarkCircleIcon}
            onClick={() => onNavigate("support")}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[#1a2332]">Documentos recentes</h2>
          <button
            onClick={() => onNavigate("documents")}
            className="text-sm text-[#154a84] hover:text-[#0f3c6e] border-b border-[#154a84]/30 hover:border-[#0f3c6e] transition-all"
          >
            Ver todos &gt;
          </button>
        </div>
        <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F7FA] border-b border-[#EDF1F5]">
                <tr>
                  <th className="text-left px-6 py-4 uppercase tracking-wide">Documento</th>
                  <th className="text-left px-6 py-4 uppercase tracking-wide">Data</th>
                  <th className="text-left px-6 py-4 uppercase tracking-wide">Status</th>
                  <th className="text-right px-6 py-4 uppercase tracking-wide">Acoes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F5]">
                {recentDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[#FAFBFC] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#EDF1F5] rounded-lg flex items-center justify-center">
                          <DocumentTextIcon className="w-4 h-4 text-[#1E3A5F]" />
                        </div>
                        <span>{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{doc.date}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full border border-[#16a34a]/30 bg-green-50 text-[#16a34a] text-xs uppercase tracking-wide">
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        className="p-2 rounded-lg hover:bg-[#EDF1F5] transition-all"
                        aria-label={`Baixar ${doc.name}`}
                      >
                        <ArrowDownTrayIcon className="w-4 h-4 text-[#154a84]" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

