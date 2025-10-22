import {
  EnvelopeIcon,
  PhoneIcon,
  ChatBubbleLeftRightIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useState } from "react";
import { makeServerRequest } from "../../utils/api/client";
import { useAuthUser } from "../../utils/use-auth-user";

export function Support() {
  const [formData, setFormData] = useState({
    subject: "",
    category: "general",
    message: "",
    priority: "medium",
  });
  const [submitting, setSubmitting] = useState(false);

  const { userId } = useAuthUser();

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.subject || !formData.message) {
      alert(
        "Por favor, preencha todos os campos obrigatórios.",
      );
      return;
    }

    if (!userId) {
      alert("Faça login para enviar uma mensagem ao suporte.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await makeServerRequest(
        "/support/tickets",
        "POST",
        {
          userId,
          ...formData,
        },
      );

      console.log("Ticket created:", response);
      alert(
        "Mensagem enviada com sucesso! Retornaremos em breve.",
      );
      setFormData({
        subject: "",
        category: "general",
        message: "",
        priority: "medium",
      });
    } catch (error) {
      console.error("Error creating support ticket:", error);
      alert(
        "Erro ao enviar mensagem. Por favor, tente novamente.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      question: "Como faço uma nova subscrição?",
      answer:
        "Acesse a seção 'Nova Subscrição' no menu lateral e siga os 3 passos do formulário.",
    },
    {
      question: "Qual o prazo para resgate?",
      answer:
        "O prazo de resgate varia conforme o tipo de investimento. Entre em contato para mais informações.",
    },
    {
      question: "Como acesso meus documentos?",
      answer:
        "Todos os documentos estão disponíveis na seção 'Documentos' do portal.",
    },
    {
      question: "Como altero meus dados cadastrais?",
      answer:
        "Acesse a seção 'Perfil' e clique em 'Editar Perfil' para atualizar suas informações.",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="mb-2">Suporte</h1>
        <p className="text-[#64748b]">
          Estamos aqui para ajudar. Entre em contato conosco ou
          consulte as perguntas frequentes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Methods */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-[#e5eaf2] shadow-sm">
            <h3 className="mb-4">Canais de Atendimento</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <EnvelopeIcon className="w-5 h-5 text-[#154a84]" />
                </div>
                <div>
                  <p className="text-sm text-[#64748b] mb-1">
                    Email
                  </p>
                  <a
                    href="mailto:contato@netzasset.com"
                    className="text-[#154a84] hover:underline"
                  >
                    contato@netzasset.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <PhoneIcon className="w-5 h-5 text-[#154a84]" />
                </div>
                <div>
                  <p className="text-sm text-[#64748b] mb-1">
                    Telefone
                  </p>
                  <a
                    href="tel:+551140028922"
                    className="text-[#154a84] hover:underline"
                  >
                    (11) 4002-8922
                  </a>
                  <p className="text-xs text-[#64748b] mt-1">
                    Seg-Sex: 9h às 18h
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-[#154a84]" />
                </div>
                <div>
                  <p className="text-sm text-[#64748b] mb-1">
                    WhatsApp
                  </p>
                  <a
                    href="https://wa.me/5511999999999"
                    className="text-[#154a84] hover:underline"
                  >
                    (11) 99999-9999
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#0f3c6e] to-[#154a84] p-6 rounded-xl text-white">
            <h3 className="mb-2">Horário de Atendimento</h3>
            <p className="text-sm text-white/80 mb-4">
              Nossa equipe está disponível para atendê-lo de
              segunda a sexta-feira, das 9h às 18h.
            </p>
            <p className="text-sm text-white/60">
              Mensagens recebidas fora do horário serão
              respondidas no próximo dia útil.
            </p>
          </div>
        </div>

        {/* Contact Form and FAQs */}
        <div className="lg:col-span-2 space-y-8">
          {/* Contact Form */}
          <div className="bg-white p-8 rounded-xl border border-[#e5eaf2] shadow-sm">
            <h3 className="mb-6">Envie uma Mensagem</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="subject">Assunto *</Label>
                <Input
                  id="subject"
                  placeholder="Digite o assunto da sua mensagem"
                  value={formData.subject}
                  onChange={(e) =>
                    handleChange("subject", e.target.value)
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Categoria</Label>
                <Input
                  id="category"
                  placeholder="Selecione a categoria"
                  value={formData.category}
                  onChange={(e) =>
                    handleChange("category", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Prioridade</Label>
                <Input
                  id="priority"
                  placeholder="Selecione a prioridade"
                  value={formData.priority}
                  onChange={(e) =>
                    handleChange("priority", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Mensagem *</Label>
                <Textarea
                  id="message"
                  placeholder="Descreva sua dúvida ou solicitação..."
                  value={formData.message}
                  onChange={(e) =>
                    handleChange("message", e.target.value)
                  }
                  rows={6}
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full md:w-auto flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
                disabled={submitting}
              >
                <PaperAirplaneIcon className="w-4 h-4" />
                Enviar Mensagem
              </Button>
            </form>
          </div>

          {/* FAQs */}
          <div className="bg-white p-8 rounded-xl border border-[#e5eaf2] shadow-sm">
            <h3 className="mb-6">Perguntas Frequentes</h3>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <details
                  key={index}
                  className="group border border-[#e5eaf2] rounded-lg overflow-hidden"
                >
                  <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#f0f4f8] transition-colors">
                    <div className="flex items-center gap-3">
                      <QuestionMarkCircleIcon className="w-5 h-5 text-[#154a84] flex-shrink-0" />
                      <span className="text-[#0f172a]">
                        {faq.question}
                      </span>
                    </div>
                    <svg
                      className="w-5 h-5 text-[#64748b] transition-transform group-open:rotate-180"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </summary>
                  <div className="p-4 pt-0 bg-[#f0f4f8]/50">
                    <p className="text-[#64748b] pl-8">
                      {faq.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
