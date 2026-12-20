# FINKI Hub footer

Use the Hub logo and name as a link home. Use the same GitHub organization and FINKI Studenti Discord links as the Hub homepage.

## Basic example

[HubFooter.tsx](../src/components/HubFooter.tsx) takes translated text and URLs as props. It uses the shared Tailwind theme, `/logo.png`, Simple Icons and Lucide.

```tsx
<HubFooter
  disclaimer="ФИНКИ Хаб е независна студентска организација која не е поврзана со ФИНКИ или УКИМ."
  discordUrl="https://discord.gg/finki-studenti-810997107376914444"
  githubUrl="https://github.com/finki-hub"
  homeLabel="ФИНКИ Хаб"
  homeUrl="https://finki-hub.com"
  madeWith="Направено со ❤️ за студентите на ФИНКИ"
/>
```

Pass the active home label, disclaimer and closing line on each render so the footer follows language changes.

| Language | Home | Suggested statement | Closing line |
| --- | --- | --- | --- |
| MK | ФИНКИ Хаб | ФИНКИ Хаб е независна студентска организација која не е поврзана со ФИНКИ или УКИМ. | Направено со ❤️ за студентите на ФИНКИ |
| EN | FINKI Hub | FINKI Hub is an independent student organization unaffiliated with FCSE or UKIM. | Made with ❤️ for students of FCSE |
| SQ | FINKI Hub | FINKI Hub është një organizatë e pavarur studentore që nuk ka lidhje me FINKI-n ose UKIM-in. | Krijuar me ❤️ për studentët e FINKI-t |
| TR | FINKI Hub | FINKI Hub bağımsız bir öğrenci kuruluşudur ve FINKI veya UKIM ile bağlantılı değildir. | FINKI öğrencileri için ❤️ ile hazırlandı |

## Site-specific content

An optional `note` can appear below the disclaimer. [Payment Orders](../src/components/Footer.tsx) keeps its payment reminder below the order preview and its privacy note beside the option to remember payer details.
