# Wyspa Rozbitka

Przeglądarkowa gra survivalowa 2D o rozbitku na tajemniczej, tropikalnej wyspie. Zbieraj zasoby, dbaj o zdrowie, głód i pragnienie, wytwarzaj przedmioty i rozpal sygnał, by wezwać pomoc.

## Uruchomienie

Gra nie wymaga instalacji ani zewnętrznych bibliotek. Otwórz `index.html` w nowoczesnej przeglądarce. Zapis gry korzysta z `localStorage`; niektóre przeglądarki ograniczają zapis przy otwieraniu pliku bezpośrednio, dlatego w razie problemów uruchom prosty serwer statyczny w katalogu projektu:

```bash
python -m http.server 8000
```

Otwórz następnie <http://localhost:8000>.

## Jak grać

- **WASD** lub **strzałki** — poruszanie się; na telefonie użyj przycisków kierunkowych na ekranie.
- **Shift** — bieg kosztem energii.
- **E** — zbieranie zasobów, picie ze źródła, odpoczynek przy ognisku i rozpalenie sygnału.
- **1–5** — wybór przedmiotu na podręcznym pasku; **Q** — użycie wybranego przedmiotu.
- **F** — pchnięcie włócznią w zombie lub zwierzę; polowanie daje surowe mięso, a ptaki mogą zostawić dwie porcje. Zwierzęta wracają po pewnym czasie.
- **R** — blok włócznią; **Spacja** — unik. Walka i unik zużywają energię — pasek ⚡ uzupełnia się podczas odpoczynku.
- **E** przy zwierzęciu — spokojna obserwacja i wpis do dziennika; zwierzęta uciekają, gdy podejdziesz zbyt blisko. Upiecz mięso przy ognisku, by odzyskać więcej sił.
- **I** — plecak: wybierz przedmiot, aby zobaczyć opis i akcje; kliknij go, a potem miejsce 1–5, by przypisać go do paska. Załóż topór lub włócznię w sekcji wyposażenia.
- **C** — księga receptur; wybierz plan, sprawdź wymagane składniki i kliknij „Wytwórz przedmiot”. Zestaw ogniska, barykadę, pułapkę i schronienie postaw klawiszem **Q** lub z plecaka.
- **M** — mapa; **J** — dziennik.
- Kliknij **Zapisz** lub naciśnij **F5**, aby zapisać grę ręcznie; postęp jest automatycznie zapisywany co 8 sekund, po ważnych akcjach i przy opuszczaniu strony. Wskaźnik obok przycisku pokazuje stan zapisu. Gra przechowuje też kopię poprzedniego zapisu i spróbuje jej użyć, jeśli bieżący zapis zostanie uszkodzony.
- **Escape** — pauza lub zamknięcie panelu.
- W **Ustawieniach** możesz zmienić klawisze, zamienić przypisania w razie konfliktu oraz dostosować dźwięk.

Opcjonalne **ziarno świata** na ekranie startowym odtwarza ten sam układ wyspy i groty. Jagody odnajdziesz na krzewach, kokosy i drewno przy palmach, kamienie na ziemi, a włókno w zaroślach. Wyspa ma cztery płynnie przechodzące w siebie obszary: plażę, tropikalny las, skaliste wzgórza i mokradła. Przy brzegu można brodzić, ale woda stopniowo odbiera energię — wróć na ląd, zanim całkiem opadniesz z sił. Zwierzęta mają własne zachowania: kraby przemierzają plażę, jaszczurki uciekają w zarośla, a ptaki podrywają się do lotu. Podejdź do nich i naciśnij **E**, by zapisać obserwację w dzienniku.

Mapa odsłania teren podczas wędrówki, zachowuje poznane biomy i pozwala stawiać własne znaczniki. Po zmroku z dżungli nadchodzą grupy zombie; z każdym kolejnym dniem jest ich więcej. Ogień je odstrasza, barykady blokują drogę, pułapki ranią napastników, a schronienie chroni przed atakiem. Zwierzęta można obserwować albo upolować włócznią i zdobyć mięso. Źródło znajduje się w głębi wyspy, a wrak łodzi kryje zapasy. Wejście do groty znajdziesz na skalistym terenie; podążaj za chłodnym blaskiem kryształów i zbadaj ślad ekspedycji. Wytwórz kamienny topór, aby zbierać więcej drewna, i ognisko, przy którym odzyskasz zdrowie oraz upieczesz mięso. Do wykonania zestawu sygnałowego potrzeba **6 drewna, 4 włókien i 3 kamieni**. Zanieś go do złotego znacznika na zachodnim brzegu i naciśnij **E**.

Każdy przedmiot ma własną ikonę i opis w plecaku, pasku podręcznym oraz planach rzemiosła. Plecak ma siatkę przedmiotów, inspektor opisu i osobne miejsca na narzędzie oraz broń. Sylwetka postaci dopasowuje wygląd do kierunku: od przodu, od tyłu i z profilu. Plecak pozostaje za postacią, a krok i animacje reagują na kierunek oraz tempo ruchu, zbieranie, używanie przedmiotów, budowanie i osłabienie. Interfejs animuje otwieranie paneli oraz zdobycie zasobów na podręcznym pasku. Komunikaty informują o zdobytych zasobach i powodach nieudanych działań.

## Struktura plików

```text
index.html  — polski interfejs, ekran startowy, HUD, atlas, dziennik i menu
style.css   — responsywny wygląd, animowane panele i sterowanie dotykowe
game.js     — pętla gry, Canvas, animacje, walka, przedmioty, grota, crafting, pogoda, audio i zapis
README.md   — instrukcja uruchomienia i opis rozgrywki
```

## Mechaniki

- Większa, proceduralnie kształtowana wyspa z czterema biomami, animowanym otoczeniem, cząsteczkami, kolizjami z linią brzegową i przeszkodami oraz kamerą podążającą za graczem.
- Zbieranie drewna, kamienia, włókien, jagód, kokosów i mięsa; 20-polowa siatka plecaka, podgląd opisów, miejsca na narzędzie i broń oraz przypisywany pasek podręczny.
- Głód, pragnienie i zdrowie; źródło wody, jedzenie i regeneracja przy ognisku.
- Osiem receptur, w tym topór, włócznia, opatrunek, ognisko, barykada, pułapka kolcowa, schronienie i zestaw sygnałowy; wrak z jednorazowymi zapasami, cykl dnia i nocy oraz pogoda.
- Nocne fale zombie z czytelnym ostrzeżeniem przed szarżą, walka włócznią, blok, unik, ogień odstraszający i budowane zabezpieczenia.
- Polowanie na zwierzęta, okresowe odradzanie się fauny, surowe i pieczone mięso.
- Budowanie barykad, pułapek kolcowych oraz schronień z materiałów zebranych na wyspie.
- Brodzenie przy brzegu z wolniejszym ruchem i stopniowym zużyciem energii; wyczerpanie w wodzie zagraża zdrowiu.
- Seedowana grota z połączonym korytarzem, kryształami, znaleziskiem fabularnym i zapisem postępu.
- Odkrywana mapa z kolorami biomów i kierunkiem gracza, zapisywana trasa, własne znaczniki oraz dziennik odkryć i obserwacji.
- Animowane kraby, jaszczurki i ptaki z zachowaniami zależnymi od gatunku; fauna ucieka przed graczem, może być obserwowana lub upolowana.
- Opcjonalny ambient i krótkie dźwięki Web Audio; ustawienia dźwięku są zapamiętywane osobno.
- Nowe pola świata, mapy, stworzeń, dziennika i pogody migrują przy odczycie starszego zapisu; nieprawidłowe wpisy zasobów są pomijane, brakujące uzupełniane, a odkryte komórki mapy i dotychczasowe zasoby/postęp pozostają zachowane.
- Postęp jest zapisywany automatycznie co 8 sekund, po kluczowych akcjach oraz przy zamykaniu/opuszczaniu strony; wskaźnik informuje o powodzeniu lub błędzie. Poprzedni poprawny zapis jest zachowywany jako lokalna kopia zapasowa i może odzyskać wyprawę po uszkodzeniu głównego zapisu.
- Interfejs dostosowuje się do mniejszych ekranów, udostępnia sterowanie dotykowe, osobne panele oraz zapamiętywane przypisania klawiszy.

## Status projektu

**Zrobione:** grywalna pętla przetrwania i ratunku; cztery biomy, proceduralna wyspa i grota; zbieranie, potrzeby, plecak z siatką przedmiotów i inspektorem, wyposażenie, przypisywany pasek szybkiego dostępu i osiem receptur; ognisko, sygnał, schronienie, barykady i pułapki; nocne fale zombie; polowanie i gotowanie; blok, unik, energia, opatrunek oraz brodzenie; mapa, dziennik, zapis i migracja starszych zapisów. Interfejs ma osobne panele, sterowanie dotykowe i konfigurowalne klawisze, a każdy przedmiot ma własną ikonę i opis. Postać ma kierunkową sylwetkę z plecakiem ustawionym za nią oraz animację kroku dostosowaną do kierunku.

**Do dalszej pracy — nie blokuje uruchomienia obecnej gry:**

- Rozbudować zawartość i progresję na podstawie testów gry, np. o kolejne cele, receptury i warianty wyposażenia.
- Dodać automatyczne testy przeglądarkowe oraz sprawdzić wydajność i obsługę sterowania dotykowego na rzeczywistych urządzeniach mobilnych.
