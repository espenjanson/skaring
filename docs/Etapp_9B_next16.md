# Etapp 9B – Next.js 16 inför publicering

## Bevaras – verifierad byggning från etapp 9A

Git-revision `cde5af8` finns kvar på `codex/huvudbild-etapp-6`.
Den tidigare verifierade exporten arkiverades före uppgraderingen i
`build/archives/NUBU-9A-cde5af8.zip`. Sökväg och SHA-256 jämfördes för
var och en av de 22 filerna efter uppackning. Arkivets SHA-256 är
`38a3ab41b4dfa412c7359cc96a856f42455cb9b85de3f293932419df79cbbf74`.
Arkivet ligger lokalt utanför Git. För att provköra den byggningen igen,
packa upp arkivet i en tom katalog under webbrotens `nubu/program/` enligt
[etapp 9A](Etapp_9A_statisk_publicering.md).

## Förbättras – byggverktyg

Grenen `codex/next16-publicering` använder Next.js 16.4.6, React och
React DOM 19.3.1 samt motsvarande React-typer. Produktionsbygget använder Next.js
16:s standardbyggare Turbopack. TypeScript-konfigurationen följer Next.js
inställningar för modulupplösning, JSX och genererade typer i utvecklingsläge.
Konfigurationen för statisk export och sökvägen `/nubu/program/` är oförändrad.
[Uppgraderingsguide för Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16).

`npm run lint` kör ESLint 9.39.5 separat eftersom Next.js 16 tog bort
`next lint` och den automatiska lintkontrollen i byggningen. npm markerar
ESLint 9.39.5 som utfasad. Versionen används för att React-, import- och
tillgänglighetspluginen i den installerade Next.js-konfigurationen anger stöd
till och med ESLint 9. Den nya lintkonfigurationen har två filspecifika undantag.
Regeln för ref-användning flaggar två komponenter som vidarebefordrar refs
och händelsehanterare. Regeln för synkron uppdatering i en effekt undantas i
filflödets hook, där registreringen initieras med webbläsarens lokala datum
efter att sidan laddats. Koden i `src/` har lämnats oförändrad.
[Next.js om ESLint](https://nextjs.org/docs/app/api-reference/config/eslint).

Bygg från projektroten med Node 24.14.1 och npm 11.11.0:

```powershell
npm ci
npm run lint
$env:NEXT_TELEMETRY_DISABLED = '1'
npm run build
node --test tests/*.test.cjs
```

Den nya exporten ligger i `out/`. Lokalt serveras hela exporten, inklusive
de genererade `__next.*.txt`-filerna, under `/nubu/program/`.
Använd de lokala HTTP- och webbläsaranvisningarna i
[etapp 9A](Etapp_9A_statisk_publicering.md).

## Verifieras – förnyade tester och integritetskontroll

- Ren installation med `npm ci`, produktionsbyggning, typkontroll och
  ESLint passerade. Alla 403 kodtester passerade, inklusive datumfallen
  302–304.
- Alla 28 Edge-tester passerade mot den statiska produktionsbyggningen på
  `/nubu/program/`. De täckte öppning och nedladdning av registrering,
  dataexport, resultat och utskriftsläge. Samtliga åtta genererade PDF:er
  hade en sida i A4.
- Testkontexterna tillät bara GET utan nyttolast till kända filer från
  exporten på den lokala HTTP-servern. Den enda godkända frågesträngen var
  den fasta, bygggenererade favicon-versionen hämtad från exportens HTML.
  Nätverkskontrollen underkände övriga anrop, WebSocket-försök och HTTP-fel.
  Inga avvikelser eller överföringar av registreringsuppgifter observerades.
- Projektägaren verifierade manuellt i den lokala 9B-byggningen att
  filväljaren fungerar och att rapporten går att skriva ut både till PDF
  och på en fysisk laserskrivare.

## Diskuteras – publicering

Domeneshopverifieringen görs efter godkänd uppladdning av den byggning som
väljs för publicering. Upprepa nätverkskontrollen på den slutliga HTTPS-adressen
med fiktiva registreringar. Den här etappen omfattar endast lokalt arbete.
