import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { DropboxSignEmbed } from "./DropboxSignEmbed";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  signatureId: string | null;
  onSignatureComplete: () => void;
}

export function SignatureModal({
  isOpen,
  onClose,
  signatureId,
  onSignatureComplete,
}: SignatureModalProps) {
  const [signatureCompleted, setSignatureCompleted] = useState(false);

  const handleComplete = () => {
    setSignatureCompleted(true);
    setTimeout(() => {
      onSignatureComplete();
      onClose();
      setSignatureCompleted(false);
    }, 2000);
  };

  const handleError = (error: string) => {
    console.error("Signature error:", error);
  };

  if (!signatureId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0">
        {signatureCompleted ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-4 animate-pulse">
              <CheckCircleIcon className="w-12 h-12 text-green-500" />
            </div>
            <h2 className="text-green-700 mb-2">Assinatura Concluída!</h2>
            <p className="text-center">
              Seu documento foi assinado com sucesso. Redirecionando...
            </p>
          </div>
        ) : (
          <>
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-[#E5E9EF]">
              <DialogTitle>Assinatura do Documento de Subscrição</DialogTitle>
              <p className="text-sm text-[#475569] mt-2">
                Por favor, revise o documento e adicione sua assinatura eletrônica digital.
              </p>
            </DialogHeader>
            <div className="p-6">
              <DropboxSignEmbed
                signatureId={signatureId}
                onComplete={handleComplete}
                onError={handleError}
                onCancel={onClose}
              />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
