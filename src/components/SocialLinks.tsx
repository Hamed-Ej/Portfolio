import { GithubIcon, TelegramIcon, InstagramIcon, XFilledIcon } from "./SocialIcons";

const socials = [
  { name: "GitHub", url: "https://github.com/Hamed-Ej", Icon: GithubIcon },
  { name: "Telegram", url: "https://t.me/hamedejbari", Icon: TelegramIcon },
  { name: "Instagram", url: "https://instagram.com/hamedejbary", Icon: InstagramIcon },
  { name: "X (Twitter)", url: "https://x.com/hamed138282", Icon: XFilledIcon },
];

export function SocialLinks() {
  return (
    <div className="social-links">
      {socials.map(({ name, url, Icon }) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer">
          <Icon size={19} /> {name}
        </a>
      ))}
    </div>
  );
}
