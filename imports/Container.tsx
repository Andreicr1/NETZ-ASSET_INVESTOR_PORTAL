import svgPaths from "./svg-58tkueayt1";

function Icon() {
  return (
    <div className="absolute left-[26px] size-[16px] top-[14px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M10.5 13L5.5 8L10.5 3" id="Vector" stroke="var(--stroke-0, #1A2332)" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

function Button() {
  return (
    <div className="bg-[#fafbfc] h-[44px] relative rounded-[16px] shrink-0 w-[130.125px]" data-name="Button">
      <div aria-hidden="true" className="absolute border-2 border-[#d1d9e3] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[44px] relative w-[130.125px]">
        <Icon />
        <p className="absolute font-['Inter:Medium',_sans-serif] font-medium leading-[20px] left-[50px] not-italic text-[#1a2332] text-[14px] text-nowrap top-[12.33px] whitespace-pre">Anterior</p>
      </div>
      <div className="absolute inset-0 pointer-events-none shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)]" />
    </div>
  );
}

function Icon1() {
  return (
    <div className="absolute left-[88.5px] size-[16px] top-[14px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M5.5 3L10.5 8L5.5 13" id="Vector" stroke="var(--stroke-0, white)" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

function Button1() {
  return (
    <div className="bg-[#154a84] h-[44px] relative rounded-[16px] shrink-0 w-[130.5px]" data-name="Button">
      <div aria-hidden="true" className="absolute border-2 border-[#154a84] border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_4px_0px_rgba(12,12,13,0.1),0px_1px_4px_0px_rgba(12,12,13,0.05)]" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[44px] relative w-[130.5px]">
        <p className="absolute font-['Inter:Medium',_sans-serif] font-medium leading-[20px] left-[26px] not-italic text-[14px] text-nowrap text-white top-[12.33px] whitespace-pre">Próximo</p>
        <Icon1 />
      </div>
    </div>
  );
}

function Container() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-center justify-between left-0 top-0 w-[1152px]" data-name="Container">
      <Button />
      <Button1 />
    </div>
  );
}

function Icon2() {
  return (
    <div className="absolute left-[27px] size-[16px] top-[13.67px]" data-name="Icon">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d={svgPaths.pae39370} id="Vector" stroke="var(--stroke-0, #154A84)" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

function Button2() {
  return (
    <div className="absolute bg-[#fafbfc] h-[44px] left-[476px] top-[59.67px] w-[199px]" data-name="Button">
      <div aria-hidden="true" className="absolute border border-[#154a84] border-solid inset-0 pointer-events-none" />
      <Icon2 />
      <p className="absolute font-['Inter:Medium',_sans-serif] font-medium leading-[20px] left-[59px] not-italic text-[#154a84] text-[14px] text-nowrap top-[12px] whitespace-pre">{`Salvar Progresso `}</p>
    </div>
  );
}

export default function Container1() {
  return (
    <div className="relative size-full" data-name="Container">
      <Container />
      <Button2 />
    </div>
  );
}