import svgPaths from "./svg-edypb64ipw";
const imgLogoNetzOffshoreBranco1 = "http://localhost:3845/assets/49b17bdfb85345ed76203cde0152c182c4a46cb4.png";

/**
 * @figmaAssetKey 34d641762f04d9806c57ab68034e76b71cdb5b69
 */
function Group1({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="absolute bg-[#154a84] box-border content-stretch flex flex-col inset-0 items-start pb-[0.667px] pl-[1972.41px] pr-[32px] pt-[11.667px]" data-name="Header">
        <div aria-hidden="true" className="absolute border-[#e5eaf2] border-[0px_0px_0.667px] border-solid inset-0 pointer-events-none" />
        <div className="absolute h-[50px] left-[32px] top-[calc(50%+0.5px)] translate-y-[-50%] w-[163.283px]" data-name="Logo Netz Offshore Branco 1">
          <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none size-full" src={imgLogoNetzOffshoreBranco1} />
        </div>
        <div className="absolute content-stretch flex gap-[16px] h-[36px] items-center left-[1971px] top-[19px] w-[169.594px]" data-name="Container">
          <div className="h-[20px] relative shrink-0 w-[72.229px]" data-name="Paragraph">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[20px] relative w-[72.229px]">
              <p className="absolute font-['Inter:Regular',_sans-serif] font-normal leading-[20px] left-[73px] not-italic text-[14px] text-nowrap text-right text-white top-[0.33px] translate-x-[-100%] whitespace-pre">Bem-vindo</p>
            </div>
          </div>
          <div className="h-[36px] relative rounded-[8px] shrink-0 w-[81.365px]" data-name="Button">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border content-stretch flex gap-[8px] h-[36px] items-center pl-[16px] pr-0 py-0 relative w-[81.365px]">
              <div className="relative shrink-0 size-[16px]" data-name="Icon">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
                  <g id="Icon">
                    <path d={svgPaths.p335fc800} id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.89" />
                  </g>
                </svg>
              </div>
              <div className="h-[20px] relative shrink-0 w-[25.365px]" data-name="Text">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[20px] relative w-[25.365px]">
                  <p className="absolute font-['Inter:Regular',_sans-serif] font-normal leading-[20px] left-0 not-italic text-[14px] text-neutral-100 text-nowrap top-[0.33px] whitespace-pre">Sair</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Group2() {
  return <Group1 className="relative size-full" />;
}