import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { useState } from "react";

export function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "João Silva Santos",
    email: "joao.silva@email.com",
    phone: "(11) 98765-4321",
    cpf: "123.456.789-00",
    address: "Av. Paulista, 1000",
    city: "São Paulo",
    state: "SP",
    zipCode: "01310-100",
  });

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = () => {
    setIsEditing(false);
    // Mock save
    alert("Perfil atualizado com sucesso!");
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original values
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-2">Meu Perfil</h1>
          <p className="text-[#64748b]">
            Gerencie suas informações pessoais e preferências.
          </p>
        </div>
        {!isEditing ? (
          <Button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
          >
            <PencilIcon className="w-4 h-4" />
            Editar Perfil
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              onClick={handleCancel}
              variant="outline"
              className="flex items-center gap-2"
            >
              <XMarkIcon className="w-4 h-4" />
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              className="flex items-center gap-2 bg-[#16a34a] hover:bg-green-700"
            >
              <CheckIcon className="w-4 h-4" />
              Salvar
            </Button>
          </div>
        )}
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-[#e5eaf2] shadow-sm overflow-hidden">
        {/* Header with Avatar */}
        <div className="bg-gradient-to-r from-[#0f3c6e] to-[#154a84] p-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center border-4 border-white/20">
              <UserIcon className="w-12 h-12 text-white" />
            </div>
            <div className="text-white">
              <h2 className="mb-1">{formData.fullName}</h2>
              <p className="text-white/80">{formData.email}</p>
              <p className="text-sm text-white/60 mt-2">
                Investidor Qualificado
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-8">
          <div className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="mb-4 pb-2 border-b border-[#e5eaf2]">
                Informações Pessoais
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">
                    Nome Completo
                  </Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) =>
                      handleChange("fullName", e.target.value)
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF</Label>
                  <Input
                    id="cpf"
                    value={formData.cpf}
                    onChange={(e) =>
                      handleChange("cpf", e.target.value)
                    }
                    disabled
                    className="bg-[#f0f4f8]"
                  />
                  <p className="text-xs text-[#64748b]">
                    O CPF não pode ser alterado
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748b]" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleChange("email", e.target.value)
                      }
                      disabled={!isEditing}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <div className="relative">
                    <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748b]" />
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        handleChange("phone", e.target.value)
                      }
                      disabled={!isEditing}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="mb-4 pb-2 border-b border-[#e5eaf2]">
                Endereço
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Endereço</Label>
                  <div className="relative">
                    <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748b]" />
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) =>
                        handleChange("address", e.target.value)
                      }
                      disabled={!isEditing}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) =>
                      handleChange("city", e.target.value)
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Estado</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) =>
                      handleChange("state", e.target.value)
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipCode">CEP</Label>
                  <Input
                    id="zipCode"
                    value={formData.zipCode}
                    onChange={(e) =>
                      handleChange("zipCode", e.target.value)
                    }
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>

            {/* Security */}
            <div>
              <h3 className="mb-4 pb-2 border-b border-[#e5eaf2]">
                Segurança
              </h3>
              <div className="space-y-4">
                <Button
                  variant="outline"
                  className="w-full md:w-auto"
                >
                  Alterar Senha
                </Button>
                <p className="text-sm text-[#64748b]">
                  Última alteração de senha: 10/09/2024
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-[#e5eaf2] shadow-sm">
          <p className="text-sm text-[#64748b] mb-1">
            Membro desde
          </p>
          <p className="text-2xl text-[#0f172a]">Jun 2024</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#e5eaf2] shadow-sm">
          <p className="text-sm text-[#64748b] mb-1">
            Total de Subscrições
          </p>
          <p className="text-2xl text-[#0f172a]">5</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#e5eaf2] shadow-sm">
          <p className="text-sm text-[#64748b] mb-1">
            Documentos
          </p>
          <p className="text-2xl text-[#0f172a]">12</p>
        </div>
      </div>
    </div>
  );
}