interface PressItem {
  id: string;
  publication: string;
  headline: string;
  url: string;
  logoSrc: string;
  sizeClass: string;
}

const PRESS_ITEMS: PressItem[] = [
  {
    id: 'gamerz-terminal-karnage-coolers',
    publication: 'Gamerz Terminal',
    headline: 'KARNAGE Launches Subzero, Icecube and Frostbite Liquid Coolers in India',
    url: 'https://gamerzterminal.com/devices/karnage-launches-subzero-icecube-and-frostbite-liquid-coolers-in-india',
    logoSrc: '/press/gamerzterminal.png',
    sizeClass: 'h-9 sm:h-10',
  },
  {
    id: 'businessline-peripherals-revenue',
    publication: 'The Hindu BusinessLine',
    headline: 'Hundia Infosolutions targets 20% revenue from newly launched peripherals brand by FY’29',
    url: 'https://www.thehindubusinessline.com/companies/hundia-infosolutions-targets-20-revenue-from-newly-launched-peripherals-brand-by-fy29/article71372544.ece',
    logoSrc: '/press/businessline.svg',
    sizeClass: 'h-6 sm:h-7',
  },
  {
    id: 'telecom-today-entwins',
    publication: 'Telecom Today',
    headline: 'EVM Launches EnTwins Detachable Twin-Speaker System with 10W RMS Stereo Sound',
    url: 'https://www.telecomtoday.in/gadgets/evm-launches-entwins-detachable-twin-speaker-system-with-10w-rms-stereo-sound',
    logoSrc: '/press/telecomtoday.png',
    sizeClass: 'h-6 sm:h-7',
  },
  {
    id: 'businessline-karnage-launch',
    publication: 'The Hindu BusinessLine',
    headline: 'Hundia Infosolutions launches KARNAGE brand to meet gamers accessory needs',
    url: 'https://www.thehindubusinessline.com/companies/hundia-infosolutions-launches-karnage-brand-to-meet-gamers-accessory-needs/article71237945.ece',
    logoSrc: '/press/businessline.svg',
    sizeClass: 'h-6 sm:h-7',
  },
  {
    id: 'news18-karnage-hero',
    publication: 'News18',
    headline: "India's Gaming Story Gets a New Hero with KARNAGE",
    url: 'https://www.news18.com/agency-feeds/indias-gaming-story-gets-a-new-hero-with-karnage-10213777.html',
    logoSrc: '/press/news18.png',
    sizeClass: 'h-8 sm:h-9',
  },
  {
    id: 'cxotoday-falcon-motherboards',
    publication: 'CXOtoday',
    headline: 'Homegrown Tech Brand EVM Steps Up PC Components Ambitions with Falcon Range Motherboards',
    url: 'https://cxotoday.com/media-coverage/homegrown-tech-brand-evm-steps-up-pc-components-ambitions-with-falcon-range-motherboards/',
    logoSrc: '/press/cxotoday.png',
    sizeClass: 'h-8 sm:h-9',
  },
  {
    id: 'forbes-india-game-changers',
    publication: 'Forbes India',
    headline: 'Game-changers: India’s visionary innovators driving impact',
    url: 'https://www.forbesindia.com/article/upfront/brand-connect/game-changers-indias-visionary-innovators-driving-impact/2991417/1',
    logoSrc: '/press/forbesindia.png',
    sizeClass: 'h-8 sm:h-9',
  },
  {
    id: 'digital-terminal-enaura',
    publication: 'Digital Terminal',
    headline: 'EVM India Launches EnAura 100W Soundbar for a Powerful Home Entertainment Experience',
    url: 'https://digitalterminal.in/device/evm-india-launches-enaura-100w-soundbar-for-a-powerful-home-entertainment-experience',
    logoSrc: '/press/digitalterminal.png',
    sizeClass: 'h-9 sm:h-11',
  },
  {
    id: 'autocarpro-eneye-dashcam',
    publication: 'Autocar Professional',
    headline: 'EVM Launches EnEye DashCam, Enters Automotive Surveillance Market',
    url: 'https://www.autocarpro.in/news/evm-launches-eneye-dashcam-enters-automotive-surveillance-market-129210',
    logoSrc: '/press/autocarpro.png',
    sizeClass: 'h-8 sm:h-9',
  },
  {
    id: 'economic-times-storage',
    publication: 'The Economic Times',
    headline: 'After becoming a data center hub, why India should now lead in external storage devices',
    url: 'https://economictimes.indiatimes.com/news/india/after-becoming-a-data-center-hub-why-india-should-now-lead-in-external-storage-devices/articleshow/122227977.cms?UTM_Source=Google_Newsstand&UTM_Campaign=RSS_Feed&UTM_Medium=Referral&from=mdr',
    logoSrc: '/press/economictimes.png',
    sizeClass: 'h-5 sm:h-[22px]',
  },
  {
    id: 'express-computer-genai',
    publication: 'Express Computer',
    headline: 'How Generative AI is changing the game for smart devices',
    url: 'https://www.expresscomputer.in/guest-blogs/how-generative-ai-is-changing-the-game-for-smart-devices/120621/',
    logoSrc: '/press/expresscomputer.png',
    sizeClass: 'h-7 sm:h-8',
  },
  {
    id: 'itvoice-pen-drive',
    publication: 'IT Voice',
    headline: 'EVM becomes 2nd largest Pen Drive brand in India',
    url: 'https://www.itvoice.in/evm-becomes-2nd-largest-pen-drive-brand-in-india',
    logoSrc: '/press/itvoice.png',
    sizeClass: 'h-8 sm:h-9',
  },
];

function PressLogoItem({ item, isDuplicate = false }: { item: PressItem; isDuplicate?: boolean }) {
  return (
    <li className="flex shrink-0 items-center">
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={isDuplicate ? -1 : undefined}
        aria-label={`${item.publication}: ${item.headline} (opens in new tab)`}
        className="group flex min-h-12 items-center justify-center rounded-md px-6 py-2 opacity-80 transition-all duration-200 hover:scale-105 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:px-8"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- monochrome local press logos in public/press/ */}
        <img
          src={item.logoSrc}
          alt={isDuplicate ? '' : item.publication}
          decoding="async"
          className={`${item.sizeClass} w-auto max-w-none shrink-0 object-contain`}
        />
      </a>
      <span className="h-6 w-px shrink-0 bg-neutral-900/20 sm:h-7" aria-hidden="true" />
    </li>
  );
}

export function TalkOfTheTown() {
  return (
    <section className="border-t border-[#d5ccbf] bg-[#e2dbd1] py-8 sm:py-10 text-neutral-900">
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10">
        <h2
          className="text-center text-3xl font-light tracking-tight text-neutral-900 sm:text-4xl"
          style={{ fontFamily: 'Didot, Bodoni MT, "Times New Roman", serif' }}
        >
          We&apos;re the talk of the town
        </h2>
      </div>

      <div className="press-marquee-viewport mt-6 py-2 no-scrollbar">
        <div className="press-marquee-track flex w-max items-center">
          <ul role="list" className="flex shrink-0 items-center">
            {PRESS_ITEMS.map((item) => (
              <PressLogoItem key={item.id} item={item} />
            ))}
          </ul>

          <ul role="list" className="flex shrink-0 items-center" aria-hidden="true">
            {PRESS_ITEMS.map((item) => (
              <PressLogoItem key={`dup-${item.id}`} item={item} isDuplicate />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
