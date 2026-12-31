# Zapisnik promjena (razvoj)

Grana `main` = ono što trenutno radi na Netlifyju (zadnja objava: c38547b, 18.10.2026.).
Sve novo ide na granu `razvoj`, a u `main` se spaja odjednom kad Romano kaže „objavi" (jedna objava = 15 Netlify kredita).

Testna verzija (lažni podaci, ne dira pravu bazu): `python3 test/build_test.py <izlaz>` složi kopiju iz `public/index.html`
sa `test/shim-test.js` umjesto `public/shim.js`, pa se objavi kao privatni Artifact.

## Dogovoreno, još nije napravljeno
1. (ostalo od točke "Datum povratka": nema ograničenja od 60 dana za tečaj/eko; stupac "Vraća do" u CSV-u povijesti.)
2. Povrat: zatvorene kartice (ime, izlet, broj komada, rok, oznake KASNI / neplaćeno); klik otvara sve; „Vrati sve" samo na otvorenoj kartici; poredak: kasne, pa rok, pa ime; polje za traženje; otvorena kartica ostaje otvorena pri osvježavanju. Povijest se ne mijenja.
3. Inventar: kartica „Dodaj opremu" zatvorena, otvara se klikom, zatvara nakon dodavanja, ostaje otvorena dok se upisuje.
4. Izdavanje: pojas za olovo se bira automatski. Zadano "Olova + pojas" čim se upiše bilo koje olovo (i kroz prijedlog iz plana); ručno se može staviti "bez pojasa" (rijetka iznimka). Potvrdio Romano 23.10. (javio iz izdavanja za tečaj, 11 ljudi: relativno okej, ovo je jedini glitch dosad).
5. Navigacija: 8 kartica dolje je natrpano (predloženo: 5 + "Više", dva reda ili spajanje Naplate u Povrat). Čeka Romanov odabir.
6. Ostali glitchevi koje Romano još opisuje.

## Ideje (kasnije)
- Plan: pregled „5/12 dobilo opremu" s kvačicama; izbor između više slobodnih komada iste veličine; komplet za tečaj.
- Poruka za kasne (tekst za WhatsApp); isplati li se komad; podsjetnik za sigurnosnu kopiju; povijest promjena.
- Javna stranica „Moja oprema" (grana moja-oprema-qr), samostalni upis uz potvrdu.

## Napravljeno na grani razvoj
- 20.10.2026. Alati za testnu verziju (`test/`), lažna baza, učitavanje sigurnosne kopije (podaci se ne commitaju).
- 20.10.2026. **Datum povratka** (`public/index.html`): novo polje `due` (yyyy-mm-dd) pri izdavanju, obavezno, ne smije biti u prošlosti; sprema se na komad (`items`), olovo (`lead`) i zapis (`log`); `dueInfo` koristi `due` ako postoji, inače stari izračun (izdavanje + dani), pa stari zapisi rade kao prije; kašnjenje se broji od dana nakon roka; za isti izlet se prijedlog roka pamti iz zadnjeg izdavanja; rok se briše pri povratu; uređuje se u Povijesti; "vratiti do" na PDF-u po osobi i po izletu; popis za povrat već prikazuje rok. Cijena i dalje ide samo po broju dana.
- 20.10.2026. **Potvrda (toast)** na dnu ekrana, 5 s, klik zatvara, kratka vibracija: nakon izdavanja ("Posuđeno: ime · N komada · vraća do …"), nakon povrata ("Vraćeno: ime · N stavki · naplatiti/šteta") i nakon dodavanja opreme u inventar i rezervnih dijelova. Staro tekstualno obavještenje na vrhu ostaje.
- 20.10.2026. **Povrat sa zatvorenim karticama**: kartica osobe prikazuje ime, broj komada, najraniji rok, KASNI N d i neplaćeno; klik otvara sve kao prije (uključujući "Vrati sve", samo na otvorenoj); poredak: najviše kasni, pa rok, pa ime; polje "Traži osobu…"; otvorena kartica ostaje otvorena pri osvježavanju, a automatski se otvara kad su označeni komadi ili šteta. Povijest nepromijenjena.
- 20.10.2026. **Inventar**: kartica "Dodaj opremu" zatvorena, otvara se klikom, zatvara se nakon uspješnog dodavanja.

- 31.12.2026. **Novi izgled** (`public/index.html`, čeka dogovor nakon testne verzije): more u zaglavlju, naslov kartice, brojke koje dotječu, klizač u donjoj traci, inicijali osoba, sličice vrsta opreme, mjehurići nakon spremanja, povrata i naplate. Animacije se gase uz "smanji kretanje" na uređaju.
- 31.12.2026. **Zaron** (`public/more.js`, `public/more.css`, zamjenjuje prvi pokušaj novog izgleda): živo more preko cijelog ekrana (WebGL), skrolanje je zaron, izdavanje dodirom na ronioca, povrat kao ljudi u moru (tko kasni, dublje je), prizor zarona/izrona nakon spremanja. Običan popis ostaje na jedan dodir.
- 31.12.2026. **3D ronilac** (`public/ronilac.js`, model `public/ronilac-model.js` izrađuje `test/model/ronilac.py`, prikaz three.js 0.170 lokalno u `public/`): okreće se prstom, oprema se vidi na njemu, isti ronilac zaranja nakon spremanja i pliva u Povratu. Bez WebGL-a ostaje crtež. Izlet je jedna traka koja ostaje za sljedeću osobu, cijena i Spremi su uvijek na dnu, „Pokaži" vodi do osobe koja kasni.
- 31.12.2026. Ispravak: prvi dodir na „Dodaj iste veličine" / „Dodaj iz plana" odmah nakon upisa imena znao je propasti.
- 31.12.2026. Ispravak: pri povratu se nikad nije ispisalo "Naplatiti … €" (krivo uspoređivanje komada); sada se ispisuje samo ako posudba nije plaćena.
- 31.12.2026. Potvrde (poništi izdavanje, obriši komad ili rezervni dio) su prozorčić u aplikaciji umjesto sustavskog. Ispravak: na mobitelu je unos u Prometu s prilogom bio stisnut.
- 31.12.2026. Testna verzija: izmišljene posudbe, povrati, blagajna i primjer priloga; "vrati na početak" briše i testne priloge.

- Test verzija: PDF/CSV preuzimanje radi preko `downloads` mogućnosti Artifacta (test/shim-test.js; potvrda pri spremanju). Prava aplikacija se ne mijenja.

- 10.11.2026. **Pojas za olovo automatski** (Izdavanje): čim se doda olovo, izbor se sam prebaci na "Olova + pojas"; kad se olovo vrati na 0, vraća se na bez pojasa. Ako se izbor ručno promijeni, ostaje kako je odabrano do kraja tog izdavanja. Prijedlog "isto kao zadnji put" zadržava pojas iz tog zapisa. Provjereno u jsdom simulaciji.
- 10.11.2026. **Uređivanje izdane opreme** (Povrat, otvorena kartica osobe, gumb "✏️ Uredi opremu" po izdavanju): "Makni" pored svakog komada (vraća ga među slobodno, bez zarona i štete), "Dodaj komad" (izbor među slobodnima), uređivanje olova (2,5/2/1 kg), pojasa, rukavica, padobrana, vreće, kompasa, lampe, boce i deco bove. Zapis izdavanja i cijena se preračunaju. Ako je već plaćeno, a cijena se promijeni, javi se poruka (poskupljenje vraća na neplaćeno, pojeftinjenje javlja da treba vratiti razliku). Zadnja stavka se ne može maknuti (za to postoji Poništi izdavanje). Provjereno u jsdom simulaciji.
- 10.11.2026. **Izgled (ozbiljniji)**: emoji zamijenjeni linijskim SVG ikonama (donja navigacija, postavke), umjesto 📝/🗑/✏️ tekst; tabularne znamenke za iznose; mirnije boje statusa (svijetla i tamna tema); crta ispod zaglavlja, blage sjene i veći razmaci kartica, gumbi min. 44 px. Samo CSS i ikone, logika nepromijenjena. Čeka Romanov dojam.
- 10.11.2026. Pretraga osobe u Povratu ne razlikuje velika/mala slova ni dijakritike ("sinisa" nađe "Siniša", "djuric" nađe "Đurić").
- 10.11.2026. Popravci iz neovisnog pregleda: (a) deco bova u "Uredi opremu" je padajući izbor (Ne uzima / Bez reela / S reelom) kao pri izdavanju, jer je slobodan tekst davao krive zapise; (b) prefiks šifre pri dodavanju opreme sam pretvara č/ć/ž/š/đ u c/c/z/s/d (poslužitelj prihvaća samo A-Z i 0-9).

## Nalazi neovisnog pregleda (10.11.2026.)
Riješeno (ide u objavu): PIN limit se ne može zaobići paralelnim zahtjevima (svaki pokušaj se zapiše prije provjere, 8 po IP adresi u 15 min); zamjenik na poslužitelju smije samo: izdavanje/povrat (items update bez nabavne cijene, lead add/update, log add bez free/saved/dmg polja), označiti plaćeno (log update samo paid/paidTs), plan; ne smije set/delete/add na items niti set na log; izdavanje komada je uvjetno (ifStatus, 409 "zauzeto" ako je drugi uređaj već uzeo komad, uz vraćanje već upisanih komada); "Vrati sve" traži potvrdu (Da/Ne u kartici); upozorenje pri izdavanju kad rok i broj dana naplate nisu isti; PDF knjižnice se učitavaju tek pri prvom PDF-u; podsjetnik za sigurnosnu kopiju (poslužitelj pamti zadnji izvoz, upozorenje nakon 30 dana ili ako nikad); "Uredi opremu" skriveno u jednostavnom prikazu (zamjenik).
Nije riješeno (kasnije): nepotpuni višekoračni upisi pri prekidu veze (potrebna jedna serverska radnja za izdavanje/povrat); preračun cijene koristi današnji cjenik (spremiti cijenu po komadu); PIN nije dulji (preporuka: 6 znamenki u Netlifyju, kod ništa ne traži); PDF knjižnice bez SRI zaštite (nema pristupa CDN-u za hash); brisanje u Povijesti je trajno.

- Navigacija: dolje Izdavanje, Povrat, Naplata, Povijest + "Više ⋯" (otvara Inventar, Plan, Statistika, Financije). Napravljeno na razvoju, čeka Romanov dojam. U pojednostavljenom prikazu "Više" je skriven.

## Sljedeći deploy (grana `razvoj`, još NIJE objavljeno)
- PDF: ispravan prijelom stranica (A4, retci se ne režu, zaglavlje tablice se ponavlja, brojevi stranica).
- Povijest: jedna kartica po posudbi, oznaka "šteta", detalji na dodir, "vraćeno n od m".
- Naplata: odmah prikazuje neplaćeno + ukupno.
- Servis po vrsti: regulator 100 zarona ili 730 dana; BCD nipl 365 dana.
- Blagajna: "Ispravi" + trag "Ispravci i brisanja".
- Način rada Inventura (zaključava aplikaciju, brže osvježavanje, tamna/jantarna tema, istječe nakon 12 h).
- Lokacija komada ("gdje stoji").
- Iskorištenost opreme + gumb "nije bilo komada".
- Inventar kao pločice (Oprema, Rezervni dijelovi, Inventura, Servis, Cjenik, Kopija); gornja traka se mijenja po kartici (Naplata, Financije, Statistika, Inventar).
- Blagajna: prilog slika uz unos (račun, poruka, potvrda); sprema se u Netlify Blobs (att/), samo vlasnik; ulazi u JSON kopiju (_att).
- Ispravak: prazna narančasta traka inventure više nije vidljiva izvan inventure.
- Povrat: kvačica "Primjedba pri povratu" otvara panel razloga (nije isprano, mokro, nije složeno, prljavo, fali dio, drugo) + napomena; oznaka "primjedba" u Povijesti (samo vlasnik), brojač uz osobu, podsjetnik pri sljedećem izdavanju; oznake starije od 12 mjeseci se ne prikazuju.
- 31.12.2026. Povrat: ronioci plivaju glatko (40 sličica po zamahu umjesto 8, crtaju se samo oni na ekranu, sličice se pripremaju postupno), a pozadina mora crta se u manjoj razlučivosti.
- 31.12.2026. 3D ronilac: regulator i oktopus idu preko desnog ramena, manometar i inflator su na lijevoj strani, ručica ventila na boci desno (prije zrcalno).
- 31.12.2026. Prizor nakon "Spremi": ronilac pluta na površini, digne inflator, ispuše jacket i polako potone nogama prema dolje (prije je naglavce zaplivao). Ispravak: zamah nogama preskakao je pri promjeni brzine pa je izgledao kao naglo mlataranje.
- 31.12.2026. Povrat: umjesto ronilaca pregledan popis (prvo tko kasni, zatim po izletu, jedna osoba jedan redak). Cijeli prizor zarona/izrona samo prvi put u danu na tom uređaju, poslije kratka potvrda od 1,5 s (ime, komadi, cijena). Maknuti ukrasni mjehurići i brojka dubine iz prizora.
- 31.12.2026. 3D ronilac: prava stopala (peta, gležnjevi, prsti), čizme i peraje prate novi oblik.
