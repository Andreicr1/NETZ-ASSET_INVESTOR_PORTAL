import {
  ClockIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import type { AppPage } from "../../hooks/use-app-flow";
import { makeServerRequest } from "../../utils/api/client";
import { useAuthUser } from "../../utils/use-auth-user";
import { Header } from "../Header";

interface SubscriptionStatusProps {
  onNavigate: (page: AppPage) => void;
  onContinueSubscription: () => void;
}

export function SubscriptionStatus({
  onNavigate,
  onContinueSubscription,
}: SubscriptionStatusProps) {
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { userId } = useAuthUser();

  useEffect(() => {
    if (userId) loadSubscriptionStatus();
  }, [userId]);

  useEffect(() => {
    if (!userId) setLoading(false);
  }, [userId]);

  const loadSubscriptionStatus = async () => {
    try {
      setLoading(true);
      const data = await makeServerRequest(
        `/users/${userId}/subscriptions`,
        "GET",
      );

      // Get the most recent subscription
      const subscriptions = data.subscriptions || [];
      if (subscriptions.length > 0) {
        const latest = subscriptions.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        )[0];
        setSubscription(latest);
      }
    } catch (error) {
      console.error(
        "Error loading subscription status:",
        error,
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f0f4f8]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mx-auto mb-4"></div>
          <p className="text-[#64748b]">Carregando status...</p>
        </div>
      </div>
    );
  }

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "draft":
        return {
          icon: PencilSquareIcon,
          color: "text-amber-600",
          bgColor: "bg-amber-50",
          borderColor: "border-amber-200",
          title: "Subscrição em Rascunho",
          description:
            "Você iniciou o processo de subscrição mas ainda não finalizou. Continue de onde parou.",
        };
      case "pending":
        return {
          icon: ClockIcon,
          color: "text-blue-600",
          bgColor: "bg-blue-50",
          borderColor: "border-blue-200",
          title: "Subscrição em Análise",
          description:
            "Sua subscrição foi enviada com sucesso e está sendo analisada pela nossa equipe.",
        };
      case "approved":
        return {
          icon: CheckCircleIcon,
          color: "text-green-600",
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
          title: "Subscrição Aprovada",
          description:
            "Parabéns! Sua subscrição foi aprovada. Você agora tem acesso completo ao portal.",
        };
      case "rejected":
        return {
          icon: XCircleIcon,
          color: "text-red-600",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
          title: "Subscrição Recusada",
          description:
            "Infelizmente, sua subscrição não foi aprovada. Entre em contato para mais informações.",
        };
      default:
        return {
          icon: ClockIcon,
          color: "text-gray-600",
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
          title: "Status Desconhecido",
          description:
            "Entre em contato com o suporte para verificar o status da sua subscrição.",
        };
    }
  };

  const status = subscription?.status || "draft";
  const statusInfo = getStatusInfo(status);

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      {/* Header */}
      <Header 
        onLogout={() => onNavigate("subscription")} 
        showMenu={false}
      />

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {/* Status Card */}
          <div
            className={`bg-white rounded-xl border-2 ${statusInfo.borderColor} p-8 space-y-6`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`p-4 ${statusInfo.bgColor} rounded-lg`}
              >
                <statusInfo.icon
                  className={`w-8 h-8 ${statusInfo.color}`}
                />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl text-[#0f3c6e] mb-2">
                  {statusInfo.title}
                </h2>
                <p className="text-[#64748b]">
                  {statusInfo.description}
                </p>
              </div>
            </div>

            {/* Timeline for pending subscriptions */}
            {status === "pending" && (
              <div
                className={`${statusInfo.bgColor} rounded-lg p-6 space-y-4`}
              >
                <h3 className="text-[#0f3c6e]">
                  Próximos Passos
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-[#0f172a]">
                        Subscrição enviada
                      </p>
                      <p className="text-xs text-[#64748b]">
                        {subscription?.createdAt &&
                          new Date(
                            subscription.createdAt,
                          ).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <ClockIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-[#0f172a]">
                        Análise e verificação
                      </p>
                      <p className="text-xs text-[#64748b]">
                        Em andamento
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <ClockIcon className="w-5 h-5 text-[#94a3b8]" />
                    </div>
                    <div>
                      <p className="text-sm text-[#0f172a]">
                        Confirmação por e-mail
                      </p>
                      <p className="text-xs text-[#64748b]">
                        Aguardando análise
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Important Notice */}
            {status === "pending" && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <ClockIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-amber-900">
                      <strong>Tempo de Processamento:</strong> O
                      processo de verificação e compliance pelo
                      administrador do fundo normalmente leva de{" "}
                      <strong>2 a 3 semanas</strong>. Você
                      receberá uma confirmação por e-mail assim
                      que sua subscrição for aprovada.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Subscription Details */}
            {subscription && (
              <div className="border-t border-[#e5eaf2] pt-6">
                <h3 className="text-[#0f3c6e] mb-4">
                  Detalhes da Subscrição
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-[#64748b]">
                      ID da Subscrição:
                    </span>
                    <p className="text-[#0f172a]">
                      {subscription.id}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#64748b]">
                      Data de Envio:
                    </span>
                    <p className="text-[#0f172a]">
                      {new Date(
                        subscription.createdAt,
                      ).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  {subscription.subscriptionAmount && (
                    <div>
                      <span className="text-[#64748b]">
                        Valor:
                      </span>
                      <p className="text-[#0f172a]">
                        $
                        {parseFloat(
                          subscription.subscriptionAmount,
                        ).toLocaleString("en-US")}
                      </p>
                    </div>
                  )}
                  <div>
                    <span className="text-[#64748b]">
                      Tipo de Investidor:
                    </span>
                    <p className="text-[#0f172a]">
                      {subscription.investorType ===
                      "individual"
                        ? "Pessoa Física"
                        : "Pessoa Jurídica"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            {status === "draft" && (
              <Button
                onClick={onContinueSubscription}
                className="flex-1 bg-[#154a84] hover:bg-[#0f3c6e] text-white py-6"
              >
                <PencilSquareIcon className="w-5 h-5 mr-2" />
                Continuar Subscrição
              </Button>
            )}

            {status === "pending" && (
              <Button
                onClick={() => onNavigate("support")}
                variant="outline"
                className="flex-1 border-[#154a84] text-[#154a84] hover:bg-[#f0f4f8] py-6"
              >
                <DocumentTextIcon className="w-5 h-5 mr-2" />
                Falar com Suporte
              </Button>
            )}

            {status === "approved" && (
              <Button
                onClick={() => onNavigate("dashboard")}
                className="flex-1 bg-[#154a84] hover:bg-[#0f3c6e] text-white py-6"
              >
                Acessar Dashboard
              </Button>
            )}

            {status === "rejected" && (
              <>
                <Button
                  onClick={() => onNavigate("support")}
                  className="flex-1 bg-[#154a84] hover:bg-[#0f3c6e] text-white py-6"
                >
                  Falar com Suporte
                </Button>
                <Button
                  onClick={onContinueSubscription}
                  variant="outline"
                  className="flex-1 border-[#154a84] text-[#154a84] hover:bg-[#f0f4f8] py-6"
                >
                  Nova Subscrição
                </Button>
              </>
            )}
          </div>

          {/* Help Section */}
          <div className="bg-white rounded-xl border border-[#e5eaf2] p-6">
            <h3 className="text-[#0f3c6e] mb-4">
              Precisa de Ajuda?
            </h3>
            <div className="space-y-3 text-sm">
              <p className="text-[#64748b]">
                Se você tiver dúvidas sobre o status da sua
                subscrição ou precisar de assistência, nossa
                equipe está à disposição.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <a
                  href="mailto:contato@netzasset.com"
                  className="text-[#154a84] hover:underline"
                >
                  contato@netzasset.com
                </a>
                <a
                  href="tel:+551140028922"
                  className="text-[#154a84] hover:underline"
                >
                  (11) 4002-8922
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



