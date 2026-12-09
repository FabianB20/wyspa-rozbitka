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
- **F** — pchnięcie włócznią; **R** — blok włócznią; **Spacja** — unik. Walka i unik zużywają energię — pasek ⚡ uzupełnia się podczas odpoczynku.
- **E** przy zwierzęciu — spokojna obserwacja i wpis do dziennika; zwierzęta uciekają, gdy podejdziesz zbyt blisko.
- **I** — plecak: wybierz przedmiot, aby zobaczyć opis i akcje; kliknij go, a potem miejsce 1–5, by przypisać go do paska. Załóż topór lub włócznię w sekcji wyposażenia.
- **C** — księga pięciu receptur; wybierz plan, sprawdź wymagane składniki i kliknij „Wytwórz przedmiot”. Zestaw ogniska umieść z plecaka.
- **M** — mapa; **J** — dziennik.
- Kliknij **Zapisz** lub naciśnij **F5**, aby zapisać grę ręcznie; postęp jest również zapisywany automatycznie.
- **Escape** — pauza lub zamknięcie panelu.
- W **Ustawieniach** możesz zmienić klawisze, zamienić przypisania w razie konfliktu oraz dostosować dźwięk.

Opcjonalne **ziarno świata** na ekranie startowym odtwarza ten sam układ wyspy i groty. Jagody odnajdziesz na krzewach, kokosy i drewno przy palmach, kamienie na ziemi, a włókno w zaroślach. Wyspa ma cztery płynnie przechodzące w siebie obszary: plażę, tropikalny las, skaliste wzgórza i mokradła. Przy brzegu można brodzić, ale woda stopniowo odbiera energię — wróć na ląd, zanim całkiem opadniesz z sił. Zwierzęta mają własne zachowania: kraby przemierzają plażę, jaszczurki uciekają w zarośla, a ptaki podrywają się do lotu. Podejdź do nich i naciśnij **E**, by zapisać obserwację w dzienniku.

Mapa odsłania teren podczas wędrówki, zachowuje poznane biomy i pozwala stawiać własne znaczniki. Nocą może pojawić się Cień z dżungli: jego pomruk ostrzega przed szarżą. Uciekaj do ogniska — jego światło odstrasza stworzenie. Źródło znajduje się w głębi wyspy, a wrak łodzi kryje zapasy. Wejście do groty znajdziesz na skalistym terenie; podążaj za chłodnym blaskiem kryształów i zbadaj ślad ekspedycji. Wytwórz kamienny topór, aby zbierać więcej drewna, i ognisko, przy którym odzyskasz zdrowie. Do wykonania zestawu sygnałowego potrzeba **6 drewna, 4 włókien i 3 kamieni**. Zanieś go do złotego znacznika na zachodnim brzegu i naciśnij **E**.

Każdy przedmiot ma własną ikonę i opis w plecaku, pasku podręcznym oraz planach rzemiosła. Plecak ma siatkę przedmiotów, inspektor opisu i osobne miejsca na narzędzie oraz broń. Sylwetka postaci dopasowuje wygląd do kierunku: od przodu, od tyłu i z profilu. Plecak pozostaje za postacią, a krok i animacje reagują na kierunek oraz tempo ruchu, zbieranie, używanie przedmiotów, budowanie i osłabienie. Komunikaty informują o zdobytych zasobach i powodach nieudanych działań.

## Struktura plików

```text
index.html  — polski interfejs, ekran startowy, HUD, atlas, dziennik i menu
style.css   — responsywny wygląd, animowane panele i sterowanie dotykowe
game.js     — pętla gry, Canvas, animacje, walka, przedmioty, grota, crafting, pogoda, audio i zapis
README.md   — instrukcja uruchomienia i opis rozgrywki
```

## Mechaniki

- Większa, proceduralnie kształtowana wyspa z czterema biomami, animowanym otoczeniem, cząsteczkami, kolizjami z linią brzegową i przeszkodami oraz kamerą podążającą za graczem.
- Zbieranie drewna, kamienia, włókien, jagód i kokosów; 12-polowa siatka plecaka, podgląd opisów, miejsca na narzędzie i broń oraz przypisywany pasek podręczny.
- Głód, pragnienie i zdrowie; źródło wody, jedzenie i regeneracja przy ognisku.
- Pięć receptur, w tym topór, włócznia, opatrunek, ognisko i zestaw sygnałowy; wrak z jednorazowymi zapasami, cykl dnia i nocy oraz pogoda.
- Walka włócznią z nocnym Cieniem, blok, unik z krótką niewrażliwością, pasek energii i leczenie opatrunkiem.
- Brodzenie przy brzegu z wolniejszym ruchem i stopniowym zużyciem energii; wyczerpanie w wodzie zagraża zdrowiu.
- Seedowana grota z połączonym korytarzem, kryształami, znaleziskiem fabularnym i zapisem postępu.
- Odkrywana mapa z kolorami biomów i kierunkiem gracza, zapisywana trasa, własne znaczniki oraz dziennik odkryć i obserwacji.
- Animowane kraby, jaszczurki i ptaki z zachowaniami zależnymi od gatunku oraz ostrzegający przed atakiem nocny Cień, odstraszany przez ognisko.
- Opcjonalny ambient i krótkie dźwięki Web Audio; ustawienia dźwięku są zapamiętywane osobno.
- Nowe pola świata, mapy, stworzeń, dziennika i pogody migrują przy odczycie starszego zapisu; odkryte komórki mapy i dotychczasowe zasoby/postęp pozostają zachowane.
- Interfejs dostosowuje się do mniejszych ekranów, udostępnia sterowanie dotykowe, osobne panele oraz zapamiętywane przypisania klawiszy.

## Status projektu

**Zrobione:** grywalna pętla przetrwania i ratunku; cztery biomy, proceduralna wyspa i grota; zbieranie, potrzeby, plecak z siatką przedmiotów i inspektorem, wyposażenie, przypisywany pasek szybkiego dostępu i pięć receptur; ognisko i sygnał; walka, blok, unik, energia, opatrunek oraz brodzenie; zwierzęta i nocny przeciwnik; mapa, dziennik, zapis i migracja starszych zapisów. Interfejs ma osobne panele, sterowanie dotykowe i konfigurowalne klawisze, a każdy przedmiot ma własną ikonę i opis. Postać ma kierunkową sylwetkę z plecakiem ustawionym za nią oraz animację kroku dostosowaną do kierunku.

**Do dalszej pracy — nie blokuje uruchomienia obecnej gry:**

- Rozbudować zawartość i progresję na podstawie testów gry, np. o kolejne cele, receptury i warianty wyposażenia.
- Dodać automatyczne testy przeglądarkowe oraz sprawdzić wydajność i obsługę sterowania dotykowego na rzeczywistych urządzeniach mobilnych.
