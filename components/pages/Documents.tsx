import {
  DocumentTextIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { FileUpload } from "../FileUpload";
import { makeServerRequest } from "../../utils/api/client";
import { useAuthUser } from "../../utils/use-auth-user";

export function Documents() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { userId } = useAuthUser();

  useEffect(() => {
    if (userId) loadDocuments();
  }, [userId]);

  useEffect(() => {
    if (!userId) setLoading(false);
  }, [userId]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await makeServerRequest(
        `/users/${userId}/documents`,
        "GET",
      );
      setDocuments(data.documents || []);
    } catch (error) {
      console.error("Error loading documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (doc: any) => {
    if (doc.signedUrl) {
      window.open(doc.signedUrl, "_blank");
    }
  };

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.fileName
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterType === "all" || doc.documentType === filterType;
    return matchesSearch && matchesFilter;
  });

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      contract: "Contrato",
      report: "Relatório",
      receipt: "Comprovante",
      tax: "Imposto",
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="mb-2">Meus Documentos</h1>
        <p className="text-[#64748b]">
          Acesse e faça download de todos os seus documentos e
          relatórios.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl border border-[#e5eaf2] shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748b]" />
            <Input
              placeholder="Buscar documentos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-[#64748b]" />
            <select
              aria-label="Filtrar por tipo de documento"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-[#e5eaf2] rounded-lg bg-white text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#154a84]"
            >
              <option value="all">Todos os tipos</option>
              <option value="contract">Contratos</option>
              <option value="report">Relatórios</option>
              <option value="receipt">Comprovantes</option>
              <option value="tax">Impostos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-xl border border-[#e5eaf2] shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <DocumentTextIcon className="w-12 h-12 text-[#64748b] mx-auto mb-4" />
            <p className="text-[#64748b]">
              Carregando documentos...
            </p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="p-12 text-center">
            <DocumentTextIcon className="w-12 h-12 text-[#64748b] mx-auto mb-4" />
            <p className="text-[#64748b]">
              Nenhum documento encontrado
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#f0f4f8]">
                <tr>
                  <th className="text-left px-6 py-3 text-sm text-[#64748b]">
                    Documento
                  </th>
                  <th className="text-left px-6 py-3 text-sm text-[#64748b]">
                    Tipo
                  </th>
                  <th className="text-left px-6 py-3 text-sm text-[#64748b]">
                    Data
                  </th>
                  <th className="text-left px-6 py-3 text-sm text-[#64748b]">
                    Tamanho
                  </th>
                  <th className="text-left px-6 py-3 text-sm text-[#64748b]">
                    Status
                  </th>
                  <th className="text-right px-6 py-3 text-sm text-[#64748b]">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5eaf2]">
                {filteredDocuments.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-[#f0f4f8]/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <DocumentTextIcon className="w-5 h-5 text-[#154a84] flex-shrink-0" />
                        <span className="text-[#0f172a]">
                          {doc.fileName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs bg-blue-50 text-[#154a84]">
                        {getTypeLabel(doc.documentType)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#64748b]">
                      {doc.date}
                    </td>
                    <td className="px-6 py-4 text-[#64748b]">
                      {doc.size}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs ${
                          doc.status === "Assinado"
                            ? "bg-green-50 text-[#16a34a]"
                            : "bg-blue-50 text-[#154a84]"
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-2 hover:bg-[#f0f4f8] rounded-lg transition-colors"
                          title="Visualizar"
                        >
                          <EyeIcon className="w-4 h-4 text-[#154a84]" />
                        </button>
                        <button
                          className="p-2 hover:bg-[#f0f4f8] rounded-lg transition-colors"
                          title="Download"
                          onClick={() => handleDownload(doc)}
                        >
                          <ArrowDownTrayIcon className="w-4 h-4 text-[#154a84]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      {filteredDocuments.length > 0 && (
        <div className="flex items-center justify-between text-sm text-[#64748b]">
          <p>
            Mostrando {filteredDocuments.length} de{" "}
            {documents.length} documentos
          </p>
          <Button
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Baixar Todos
          </Button>
        </div>
      )}
    </div>
  );
}
