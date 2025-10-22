/**
 * @figmaAssetKey 9415110a7ae76922fd2010102b42607d01783944
 */
function Container({ className }: { className?: string }) {
  return (
    <div className={className} data-name="Container">
      <div className="h-[48px] relative shrink-0 w-full" data-name="Heading 1">
        <p className="absolute font-['Inter:Bold',_sans-serif] font-bold leading-[48px] left-[410px] not-italic text-[#1e3a5f] text-[32px] text-nowrap top-0 whitespace-pre">Nova Subscrição</p>
      </div>
      <div className="h-[24px] relative shrink-0 w-full" data-name="Paragraph">
        <p className="absolute font-['Inter:Regular',_sans-serif] font-normal leading-[24px] left-[441px] not-italic text-[16px] text-nowrap text-slate-500 top-[-6px] whitespace-pre">Netz Private Credit Fund.</p>
      </div>
    </div>
  );
}

export default function Container1() {
  return <Container className="content-stretch flex flex-col gap-[8px] items-start relative size-full" />;
}