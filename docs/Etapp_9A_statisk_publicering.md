# Etapp 9A – Statisk byggning och lokal verifiering

## Förbättras – statisk byggning under /nubu/program/

`next.config.js` väljer `output: 'export'`, bygger in `basePath: '/nubu/program'`
och använder avslutande snedstreck för sidor. Appens enda programsida förhandsrenderas
vid byggning. Webbläsaren initierar registreringen med sitt lokala datum efter start.
JavaScript, CSS och favicon använder programmets sökvägsprefix. Exporten behöver
en HTTP-server som kan servera statiska filer med `index.html` som katalogindex.
[Next.js 13 om statisk export](https://nextjs.org/docs/13/app/building-your-application/deploying/static-exports)
och [sökvägsprefix](https://nextjs.org/docs/13/pages/api-reference/next-config-js/basePath).

På registreringsbilden står den godkända märkningen **Nettversjon 1.0** under rubriken.
Versionsnumret avser webbprogrammet.

## Bygg och provkör

Kör från projektroten i PowerShell. Den verifierade miljön använder Node 24.14.1,
npm 11.11.0 och Next.js 13.5.11. På en ny arbetskopia återställs beroendena med
`npm ci` från den incheckade `package-lock.json`. För själva byggningen räcker
de installerade beroendena. Next.js byggtelemetri stängs av i terminalen.

```powershell
$env:NEXT_TELEMETRY_DISABLED = '1'
npm run build
```

Publiceringsfilerna finns i `out/`. Hela innehållet, inklusive `_next/`, bildar
en byggning och hör hemma direkt i `www/nubu/program/` vid en framtida publicering
med `www` som webbrot. Sökvägen byggs in i filerna. Ett annat sökvägsprefix kräver
en ny byggning.

Skapa en separat lokal webbrot och servera en kopia av exporten under samma sökväg:

```powershell
$previewRoot = New-Item -ItemType Directory -Path ([IO.Path]::Combine(
    [IO.Path]::GetTempPath(), "nubu-preview-$([guid]::NewGuid().ToString('N'))"))
$programParent = New-Item -ItemType Directory -Path (Join-Path $previewRoot.FullName 'nubu')
Copy-Item -LiteralPath out -Destination (Join-Path $programParent.FullName 'program') -Recurse
python -m http.server 8765 --bind 127.0.0.1 --directory $previewRoot.FullName
```

Öppna [den lokala programsidan](http://127.0.0.1:8765/nubu/program/).
Servern stoppas med Ctrl+C. Kör testerna från projektroten i en andra terminal.
Ange `NODE_PATH` till en redan tillgänglig Playwright-installation enligt
[testanvisningarna för etapp 6](Etapp_6_testning.md). Webbläsarsviten använder Edge.
`NUBU_REPORT_DIR` kan sättas till en lokal katalog för genererade test-PDF:er.

```powershell
node --test tests/*.test.cjs
$env:NUBU_TEST_URL = 'http://127.0.0.1:8765/nubu/program/'
node --test tests/*.browser.cjs
```

## Bevaras – lokal behandling

[Integritetsgenomgången i etapp 8](Etapp_8_dataexport.md#filflöde-och-integritet)
beskriver lokal läsning av redan valda filer, lokal beräkning och Blob-nedladdning.
Registrerings- och exportflödena har samma kod. Den statiska byggningen behöver
HTTP för att hämta programfiler vid start. Vid test av en färdig byggning räcker
det att kontrollera att programmets anrop är GET utan nyttolast eller frågesträng,
till dess egna statiska filer. Prova öppning, redigering, nedladdning, dataexport,
resultat och utskrift med fiktiva registreringar. Undersök varje avvikelse i
webbläsarens nätverkspanel innan publicering.

## Verifieras – resultat för etapp 9A

- Produktionsbyggning med Next.js inbyggda lint- och typkontroller passerade.
- En lokal statisk HTTP-server gav 200 för `/nubu/program/` och dess favicon
  samt 404 för webbserverns rot. Edge hämtade JavaScript och CSS under
  `/nubu/program/_next/`.
- 403 automatiska kodtester passerade, inklusive filformat, beräkningar och
  datumfallen 302–304.
- 28 tester i Edge 157 passerade mot den exporterade byggningen. De omfattade
  öppning och nedladdning av registrering, mappbaserad dataexport, resultat
  och utskriftsläge. Åtta genererade PDF-filer kontrollerades med `pdfinfo`
  och hade en sida vardera i A4.
- En tillfällig nätverkskontroll i alla testkontexter tillät enbart GET till
  kända exportfiler på loopback, utan frågesträng eller nyttolast. Den
  fångade även WebSocket-försök och underkände HTTP-fel. Ingen avvikelse
  observerades. Registreringsuppgifter förekom inte i de tillåtna anropen.

## Verifieras – manuell kontroll och webbhotell

- Prova Edge-filväljarna för en fil och en mapp samt faktiska sparplatser,
  filnamn och eventuella namnkonflikter med användarens webbläsarinställningar.
- Öppna den riktiga utskriftsdialogen, välj A4 och jämför förhandsgranskning,
  PDF och ett utskrivet exemplar med referensrapporten. Kontrollera skalning,
  marginaler, sidhuvud, sidfot och att en hel rapport ryms på en sida.
- Vid framtida publicering kontrolleras HTTPS, katalogindex för adressen med
  avslutande snedstreck och att eventuella ärvda webbplatsregler tillåter att
  `_next/`, CSS, JavaScript och favicon hämtas. Kontrollera även att ett saknat
  resursnamn ger 404 och att norska tecken visas korrekt.
  [Domeneshops regler för katalogindex](https://domene.shop/faq?id=191)
  och [teckenkodning](https://domene.shop/faq?id=212).
- Upprepa nätverkskontrollen med fiktiva data på den publicerade adressen.
  Den lokala verifieringen omfattar den exporterade appen. Den faktiska domänens
  inställningar och eventuella tillägg på värdsidan måste kontrolleras där.

## Diskuteras – framtida uppdatering och återställning

1. Bygg och testa från den Git-revision som ska levereras. Arkivera hela `out/`
   utanför webbens dokumentrot och anteckna Git-revision, byggdatum och SHA-256
   för arkivet. Bevara föregående verifierade arkiv innan nästa byggning.
2. Vid en godkänd publicering placeras den nya kompletta byggningen i en separat
   katalog. Byt till den som en enhet om värden stöder katalogbyte. Vid byte
   fil för fil levereras de nya resurserna före HTML-filerna. Behåll vid behov
   tidigare hashade resurser under övergången så att öppna eller cachade sidor
   fortfarande kan hämta sina filer.
3. Kontrollera programsidan och dess resurser över HTTPS med en ny session.
   Vid fel, återställ hela föregående byggning från arkivet till samma sökväg
   och gör om kontrollen. Bygg från källkod först om det verifierade arkivet
   saknas.

Next.js 13 ligger utanför aktuell LTS. En framtida versionsuppgradering är
ett separat beslut. Denna leveransmodell kör Next.js vid lokal byggning och
publicerar de statiska filerna.
[Next.js supportpolicy](https://nextjs.org/support-policy).
