# NUBU 4–16 – revision 1.1

## Förbättras – modellpercentil och återgång till NUBU

ToolBooks `round()` avrundar exakta halvfall bort från noll. JavaScripts
`Math.round()` väljer det större talet vid halvfall. Webbversionen använder
ToolBooks regel när differensen mellan Rasch-skattningen och det
åldersförväntade värdet avrundas till närmaste 0,05 före percentiluppslaget.
Skalningen är fortfarande multiplikation med 20 följd av division med 20.
Differenserna −1,375 och −0,075 ger nu modellpercentil 1 respektive 44.

**Bevaras.** Talformateringen, åldersreglerna, rapportgeometrin och den
övriga skåringslogiken följer tidigare beslut. Ett empiriskt prov i
ToolBook 11.5 med `format number ... as "#0.00"` gav −1.13 och 1.13 för
−1,125 och 1,125, vilket överensstämmer med webbens `toFixed(2)` för
de två exakta halvfallen. Registreringar använder fortfarande
`NUBUMotor_100` och dataexporten har samma format.

**Förbättras.** Arkiv → **Tilbake til NUBU** går till introduktionen på
samma webbplats och i samma flik. Programmet kontrollerar först
introduktionens `index.html` med en lokal `HEAD`-begäran, utan
behörighetsuppgifter, referrer eller registreringsinnehåll. En kataloglistning
på introduktionens katalogadress räknas därmed inte som en introduktionssida.
Om kontrollen misslyckas kan användaren välja den officiella sidan eller
avbryta. Navigeringen skickar ingen referrer.

Efter destinationsvalet återanvänds dialogen för osparade ändringar.
**Last ned** använder programmets ordinarie filvalidering och nedladdning.
Navigationen startar i nästa händelsevarv efter att nedladdningen har
initierats. **Fortsett uten nedlasting** lämnar programmet med befintlig
referenskopia och ändringsstatus. Den avsiktliga navigeringen får passera
webbläsarens varning en gång. Undantaget löper ut om navigeringen uteblir.

**Begränsning.** Lokal återgång förutsätter att samma webbserver
exponerar introduktionens `index.html` som HTML och svarar på `HEAD`.
En omdirigering, en otillgänglig server eller en direktöppnad `file:`-adress
ger erbjudandet om den officiella sidan om programmet i övrigt kan köras.
Webbläsaren har fortfarande sista ordet om en initierad nedladdning sparas.

Den synliga beteckningen är **Nettversjon 1.1**. Paketmetadata och
npm-låsfilens metadata för själva programmet anger **1.1.0**.

## Verifieras – Windows-referenser och lokalt bygge

Webbexporterna räknades om från samtliga 1 464 registreringar med den
reviderade koden. De 14 ordinarie fallen överensstämde enligt de tidigare
dokumenterade exportreglerna. De 200 pilotfallen, 1 000 huvudfallen och
250 kliniska fallen matchade sina sparade Windows-exporter i alla
jämförbara fält och i sammansättningen av anmärkningar. ID-listor och antal
kontrollerades för samtliga grupper. Historiska filer bevarades.
`tests/recomputedReferences.test.cjs` kör om de simulerade fallen i minnet.

- 412 automatiska tester passerade, inklusive de riktade halvfallstesten.
- 34 webbläsartester passerade i Edge 158 mot den statiska exporten. Ett
  nedladdningsprov läste tillbaka filens innehåll efter att fliken hade
  navigerat till introduktionen. Det officiella reservmålet simulerades lokalt.
- TypeScript, ESLint, det statiska produktionsbygget och
  `git diff --check` passerade. Menyfunktionen och **Nettversjon 1.1**
  verifierades i det körande statiska bygget.

Den publicerade webbplatsen ingick inte i verifieringen.
