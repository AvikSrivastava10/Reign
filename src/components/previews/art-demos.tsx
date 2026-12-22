"use client";

import type { ReactNode } from "react";


export const pixelationImage = {
  "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
  "alt": "The Starry Night: bright yellow stars and swirling blue sky above a dark village",
  "credit": "https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg"
};

export const warriorImages = [
  { id: "chikamatsu", src: "https://upload.wikimedia.org/wikipedia/commons/7/77/Chikamatsu_Kanroku_Yukishige.jpg", alt: "Chikamatsu Kanroku Yukishige in patterned samurai robes", title: "The loyal warrior", description: "A story preserved in ink and color." },
  { id: "ronin", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Ronin%2C_or_masterless_Samurai%2C_lunging_forward.jpg/960px-Ronin%2C_or_masterless_Samurai%2C_lunging_forward.jpg", alt: "A ronin lunging forward with a drawn sword", title: "The wandering blade", description: "Motion captured in a nineteenth-century print." },
  { id: "kuniyoshi", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Kuniyoshi_Utagawa%2C_Samurai_and_the_conquered.jpg/960px-Kuniyoshi_Utagawa%2C_Samurai_and_the_conquered.jpg", alt: "Kuniyoshi's dramatic samurai warrior print", title: "Legends in woodblock", description: "Utagawa Kuniyoshi · 1798–1861" },
];

export function ArtDemo({ children, credit }: { children: ReactNode; credit?: ReactNode }) {
  return <div className="w-full min-w-0 space-y-4">{children}<p className="text-center text-[10px] leading-relaxed text-slate-400">{credit ?? <>Historic warrior artwork · Wikimedia Commons · <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Chikamatsu_Kanroku_Yukishige.jpg" target="_blank" rel="noreferrer">Chikamatsu</a> · <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Ronin,_or_masterless_Samurai,_lunging_forward.jpg" target="_blank" rel="noreferrer">Ronin</a> · <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Kuniyoshi_Utagawa,_Samurai_and_the_conquered.jpg" target="_blank" rel="noreferrer">Kuniyoshi</a></>}</p></div>;
}
