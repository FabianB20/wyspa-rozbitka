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
- **Shift** — bieg.
- **E** — zbieranie zasobów, picie ze źródła, odpoczynek przy ognisku i rozpalenie sygnału.
- **1–5** — wybór przedmiotu na podręcznym pasku; **Q** — użycie jagód, kokosa lub wody.
- **E** przy zwierzęciu — spokojna obserwacja i wpis do dziennika; zwierzęta uciekają, gdy podejdziesz zbyt blisko.
- **I** — plecak; kliknij zestaw ogniska, aby je zbudować.
- **C** — rzemiosło; **M** — mapa; **J** — dziennik.
- Kliknij **Zapisz** lub naciśnij **F5**, aby zapisać grę ręcznie; postęp jest również zapisywany automatycznie.
- **Escape** — pauza lub zamknięcie panelu.
- W **Ustawieniach** możesz zmienić klawisze, zamienić przypisania w razie konfliktu oraz dostosować dźwięk.

Opcjonalne **ziarno świata** na ekranie startowym odtwarza ten sam układ wyspy i groty. Jagody odnajdziesz na krzewach, kokosy i drewno przy palmach, kamienie na ziemi, a włókno w zaroślach. Wyspa ma cztery płynnie przechodzące w siebie obszary: plażę, tropikalny las, skaliste wzgórza i mokradła. Zwierzęta mają własne zachowania: kraby przemierzają plażę, jaszczurki uciekają w zarośla, a ptaki podrywają się do lotu. Podejdź do nich i naciśnij **E**, by zapisać obserwację w dzienniku.

Mapa odsłania teren podczas wędrówki, zachowuje poznane biomy i pozwala stawiać własne znaczniki. Nocą może pojawić się Cień z dżungli: jego pomruk ostrzega przed szarżą. Uciekaj do ogniska — jego światło odstrasza stworzenie. Źródło znajduje się w głębi wyspy, a wrak łodzi kryje zapasy. Wejście do groty znajdziesz na skalistym terenie; podążaj za chłodnym blaskiem kryształów i zbadaj ślad ekspedycji. Wytwórz kamienny topór, aby zbierać więcej drewna, i ognisko, przy którym odzyskasz zdrowie. Do wykonania zestawu sygnałowego potrzeba **6 drewna, 4 włókien i 3 kamieni**. Zanieś go do złotego znacznika na zachodnim brzegu i naciśnij **E**.

Każdy przedmiot ma własną ikonę i opis w plecaku, pasku podręcznym oraz planach rzemiosła. Postać płynnie reaguje na kierunek i tempo ruchu, zbieranie, używanie przedmiotów, budowanie oraz osłabienie. Komunikaty informują o zdobytych zasobach i powodach nieudanych działań.

## Struktura plików

```text
index.html  — polski interfejs, ekran startowy, HUD, atlas, dziennik i menu
style.css   — responsywny wygląd, animowane panele i sterowanie dotykowe
game.js     — pętla gry, Canvas, animacje, przedmioty, grota, crafting, pogoda, audio i zapis
README.md   — instrukcja uruchomienia i opis rozgrywki
```

## Mechaniki

- Większa, proceduralnie kształtowana wyspa z czterema biomami, animowanym otoczeniem, cząsteczkami, kolizją z linią brzegową i kamerą podążającą za graczem.
- Zbieranie drewna, kamienia, włókien, jagód i kokosów; ekwipunek oraz podręczny pasek.
- Głód, pragnienie i zdrowie; źródło wody, jedzenie i regeneracja przy ognisku.
- Trzy receptury, wrak z jednorazowymi zapasami, cykl dnia i nocy oraz pogoda.
- Seedowana grota z połączonym korytarzem, kryształami, znaleziskiem fabularnym i zapisem postępu.
- Odkrywana mapa z kolorami biomów i kierunkiem gracza, zapisywana trasa, własne znaczniki oraz dziennik odkryć i obserwacji.
- Animowane kraby, jaszczurki i ptaki z zachowaniami zależnymi od gatunku oraz ostrzegający przed atakiem nocny Cień, odstraszany przez ognisko.
- Opcjonalny ambient i krótkie dźwięki Web Audio; ustawienia dźwięku są zapamiętywane osobno.
- Nowe pola świata, mapy, stworzeń, dziennika i pogody migrują przy odczycie starszego zapisu; odkryte komórki mapy i dotychczasowe zasoby/postęp pozostają zachowane.
- Interfejs dostosowuje się do mniejszych ekranów, udostępnia sterowanie dotykowe, osobne panele oraz zapamiętywane przypisania klawiszy.

## Status projektu

**Zrobione:** grywalna pętla przetrwania i ratunku; cztery biomy, proceduralna wyspa i grota; zbieranie, potrzeby, ekwipunek, crafting, ognisko i sygnał; zwierzęta oraz nocny przeciwnik; mapa, dziennik, zapis i migracja starszych zapisów. Interfejs ma osobne panele, sterowanie dotykowe i konfigurowalne klawisze, a przedmioty mają własne ikony i opisy.

**Do dalszej pracy — nie blokuje uruchomienia obecnej gry:**

- Dodać walkę gracza, obronę i unik; obecnie starcie z nocnym przeciwnikiem polega na unikaniu go i szukaniu bezpieczeństwa przy ognisku.
- Rozszerzyć poruszanie o brodzenie lub pływanie; obecnie woda jest granicą wyspy, a postać nie ma mechaniki pływania.
- Rozbudować zawartość i progresję na podstawie testów gry, np. o kolejne cele, receptury i warianty wyposażenia.
- Dodać automatyczne testy przeglądarkowe oraz sprawdzić wydajność i obsługę dotyku na rzeczywistych urządzeniach mobilnych.
