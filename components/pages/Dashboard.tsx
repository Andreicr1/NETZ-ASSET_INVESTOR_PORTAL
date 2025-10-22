import {
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  DocumentTextIcon,
  ClockIcon,
  PlusCircleIcon,
  ArrowDownTrayIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { InfoCard } from "../InfoCard";
import { ActionCard } from "../ActionCard";
import { useState, useEffect } from "react";
import { QuickNav } from "../QuickNav";
import { makeServerRequest } from "../../utils/api/client";
import { useAuthUser } from "../../utils/use-auth-user";

type RecentDocument = {
  id: string;
  name: string;
  date: string;
  status: string;
};

type DashboardData = {
  totalInvested: number;
  subscriptionsCount: number;
  documentsCount: number;
  openTicketsCount: number;
  recentDocuments: RecentDocument[];
};

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const { userId } = useAuthUser();

  useEffect(() => {
    if (userId) loadDashboardData();
  }, [userId]);

  useEffect(() => {
    if (!userId) setLoading(false);
  }, [userId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await makeServerRequest(
        `/users/${userId}/dashboard`,
        "GET",
      );
      setDashboardData(data.dashboardData as DashboardData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mx-auto mb-4"></div>
          <p className="text-[#64748b]">Carregando dados...</p>
        </div>
      </div>
    );
  }

  const recentDocuments = dashboardData?.recentDocuments ?? [];
  const totalInvested = dashboardData?.totalInvested ?? 0;
  const subscriptionsCount =
    dashboardData?.subscriptionsCount ?? 0;
  const documentsCount = dashboardData?.documentsCount ?? 0;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm px-8 py-6">
        <h1 className="mb-2">
          Netz Private Credit Fund
        </h1>
        <p>
          Gerencie suas subscrições e acompanhe seus
          investimentos no Netz Private Credit Fund.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InfoCard
          title="Investimento Total"
          value={`$${totalInvested.toLocaleString("en-US")}`}
          icon={CurrencyDollarIcon}
          subtitle="Atualizado em 17/10/2025"
        />
        <InfoCard
          title="Rentabilidade Anual"
          value="+12,5%"
          icon={ArrowTrendingUpIcon}
          variant="success"
          subtitle="Últimos 12 meses"
        />
        <InfoCard
          title="Cotas Ativas"
          value={subscriptionsCount.toString()}
          icon={DocumentTextIcon}
          subtitle="Em carteira"
        />
        <InfoCard
          title="Documentos"
          value={documentsCount.toString()}
          icon={ClockIcon}
          subtitle="Total de documentos"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ActionCard
            title="Nova Subscrição"
            description="Solicite uma nova subscrição de cotas no Netz Private Credit Fund"
            icon={PlusCircleIcon}
            onClick={() => onNavigate("subscription")}
            variant="primary"
          />
          <ActionCard
            title="Ver Documentos"
            description="Acesse todos os seus documentos e relatórios do fundo"
            icon={DocumentTextIcon}
            onClick={() => onNavigate("documents")}
          />
          <ActionCard
            title="Suporte"
            description="Entre em contato com nossa equipe de relacionamento"
            icon={QuestionMarkCircleIcon}
            onClick={() => onNavigate("support")}
          />
        </div>
      </div>

      {/* Recent Documents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[#1a2332]">
            Documentos Recentes
          </h2>
          <button
            onClick={() => onNavigate("documents")}
            className="text-sm text-[#154a84] hover:text-[#0f3c6e] border-b border-[#154a84]/30 hover:border-[#0f3c6e] transition-all"
          >
            Ver todos →
          </button>
        </div>
        <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F7FA] border-b border-[#EDF1F5]">
                <tr>
                  <th className="text-left px-6 py-4 uppercase tracking-wide">
                    Documento
                  </th>
                  <th className="text-left px-6 py-4 uppercase tracking-wide">
                    Data
                  </th>
                  <th className="text-left px-6 py-4 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-right px-6 py-4 uppercase tracking-wide">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F5]">
                {recentDocuments.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-[#FAFBFC] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#EDF1F5] rounded-lg flex items-center justify-center">
                          <DocumentTextIcon className="w-4 h-4 text-[#1E3A5F]" />
                        </div>
                        <span>
                          {doc.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {doc.date}
                    </td>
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
