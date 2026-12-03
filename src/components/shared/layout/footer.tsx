import {
  DarkDvgLogo,
  DarkEmail,
  DarkFacebook,
  DarkInstagram,
  DvLogoWhiteMini,
  Email,
  Facebook,
  FacebookSm,
  Instagram,
  InstagramSm,
} from "@/components/icons";
import menuItems from "@/components/shared/layout/menu-items.json";
import ThemedIcon from "@/components/shared/layout/themed-icon";
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="layout relative z-10 bg-brand-primary pt-11 text-white group-has-[[data-drink-list]]/site:bg-brand-dl group-has-[[data-drink-list]]/site:text-[#333]">
      <div className="flex w-full flex-col items-center gap-11 py-11 lg:flex-row lg:items-baseline lg:gap-20">
        <div className="flex flex-col items-center gap-6 text-center lg:w-[40%] lg:items-start lg:text-start">
          <figure>
            <ThemedIcon light={DvLogoWhiteMini} dark={DarkDvgLogo} />
          </figure>
          <p className="text-inherit">
            DinVinguide.se är en guide för människor som har mat, dryck, vin och
            livsnjutning som intressen. Våra namnkunniga skribenter inspirerar,
            utbildar och rapporterar om trender, nyheter och traditioner inom
            vinvärlden.
            <br />
            <br />
            Välkommen till DinVinguide.se!
          </p>
        </div>
        <div className="flex flex-col items-center gap-4 text-center lg:w-[20%] lg:items-start lg:text-start">
          <h2 className="font-sub text-xl text-inherit">Kontakt</h2>

          <a
            href="mailto:info@dinvinguide.se"
            className="flex items-center gap-2 text-inherit"
            aria-label="Skicka mail till info@dinvinguide.se"
          >
            <ThemedIcon light={Email} dark={DarkEmail} />

            <span>info@dinvinguide.se</span>
          </a>
          <a
            href="https://www.instagram.com/dinvinguide.se/"
            target="_blank"
            className="flex items-center gap-2 text-inherit"
            aria-label="besök vår Instagram"
            rel="noopener noreferrer"
          >
            <ThemedIcon light={InstagramSm} dark={DarkInstagram} />
            <span>Instagram</span>
          </a>
          <a
            href="https://www.facebook.com/dinvinguide"
            target="_blank"
            className="flex items-center gap-2 text-inherit"
            aria-label="besök vår facebook"
            rel="noopener noreferrer"
          >
            <ThemedIcon light={FacebookSm} dark={DarkFacebook} />
            <span>Facebook</span>
          </a>
        </div>
        <div className="flex flex-col gap-5 text-center lg:w-[20%] lg:items-start lg:text-start">
          <h2 className="font-sub text-xl text-inherit">Information</h2>

          <ul className="flex flex-col gap-2 text-center lg:text-start">
            {menuItems?.menu?.map((item: any) => {
              return (
                <li key={item.id}>
                  <Link className="text-inherit" href={item.uri}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-4 text-center lg:w-[20%] lg:items-start lg:text-start">
          <h2 className="font-sub text-xl text-inherit">Följ oss</h2>
          <div className="flex items-center justify-center gap-4">
            <a
              className="text-inherit"
              href="https://www.instagram.com/dinvinguide.se/"
              target="_blank"
              aria-label="besök vår Instagram"
              rel="noopener noreferrer"
            >
              <ThemedIcon
                light={Instagram}
                dark={DarkInstagram}
                className="scale-150"
              />
            </a>
            <a
              className="text-inherit"
              href="https://www.facebook.com/dinvinguide"
              target="_blank"
              aria-label="besök vår facebook"
              rel="noopener noreferrer"
            >
              <ThemedIcon
                light={Facebook}
                dark={DarkFacebook}
                className="scale-150"
              />
            </a>
          </div>
        </div>
      </div>

      <div
        className={`flex w-full flex-col items-center gap-2 border-t-2 border-white py-4 lg:flex-row lg:justify-between`}
      >
        <p className="text-inherit">
          {currentYear} © Copyright - DinVinguide.se
        </p>
        <p className="text-inherit text-[14px]">
          Byggd med ♥ av{" "}
          <a
            href="https://capace.se/"
            className="text-inherit"
            target="_blank"
            rel="noopener noreferrer"
          >
            Capace Media
          </a>
        </p>
      </div>
    </footer>
  );
}
