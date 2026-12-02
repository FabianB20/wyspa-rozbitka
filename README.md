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
- **E** — zbieranie zasobów, picie ze źródła, odpoczynek przy ognisku i rozpalenie sygnału.
- **1–5** — wybór przedmiotu na podręcznym pasku; **Q** — użycie jagód, kokosa lub wody.
- Kliknij **Zapisz** lub naciśnij **F5**, aby zapisać grę ręcznie; postęp jest również zapisywany automatycznie.
- **Escape** — pauza.

Jagody odnajdziesz na krzewach, kokosy i drewno przy palmach, kamienie na ziemi, a włókno w zaroślach. Źródło znajduje się w głębi wyspy. Możesz wytworzyć kamienny topór, który zwiększa ilość zbieranego drewna, albo ognisko, przy którym odzyskasz zdrowie. Do wykonania zestawu sygnałowego potrzeba **6 drewna, 4 włókien i 3 kamieni**. Zanieś go do złotego znacznika na zachodnim brzegu i naciśnij **E**.

## Struktura plików

```text
index.html  — polski interfejs, ekran startowy, HUD, ekwipunek i menu
style.css   — responsywny wygląd, także układ sterowania dotykowego
game.js     — pętla gry, generowanie wyspy, sterowanie, survival, crafting i zapis
README.md   — instrukcja uruchomienia i opis rozgrywki
```

## Mechaniki

- Proceduralnie kształtowana wyspa z generowanymi zasobami, kolizją z linią brzegową i kamerą podążającą za graczem.
- Zbieranie drewna, kamienia, włókien, jagód i kokosów; ekwipunek oraz podręczny pasek.
- Głód, pragnienie i zdrowie; źródło wody, jedzenie i regeneracja przy ognisku.
- Trzy receptury, znacznik celu, cykl dnia i nocy oraz zapis w pamięci przeglądarki.
- Interfejs dostosowuje się do mniejszych ekranów i udostępnia sterowanie dotykowe.
