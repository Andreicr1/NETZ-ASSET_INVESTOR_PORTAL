/**
 * Footer Component - Baseado no design do Figma
 * Rodapé azul fixo na parte inferior de todas as páginas
 */

export function Footer() {
  return (
    <footer className="w-full h-[60px] bg-[#154a84] mt-auto">
      <div className="h-full flex items-center justify-center px-8 text-center">
        <p className="text-white text-center">
          © {new Date().getFullYear()} Netz Asset Offshore. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
