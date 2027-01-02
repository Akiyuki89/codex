> [!definicao]
>
> **Localizar** um jogo é adaptá-lo para outros idiomas e lugares. Começa por tirar todo o texto do código e pôr em **tabelas**, uma por idioma. **Legenda** é o texto que acompanha a fala e, para quem não ouve, também os sons importantes.

> [!analogia] As placas do aeroporto
>
> No aeroporto, a placa do banheiro tem um **desenho e um número**. Embaixo, a palavra em três idiomas. Quem projetou o prédio trabalhou com "placa 14", e nunca com a palavra. Para atender um quarto idioma, troca-se a **folha de textos**, e nenhuma parede é derrubada. E a placa foi feita **larga**, porque em alemão a palavra é comprida.

```animacao
placas-do-aeroporto-cpp
```

## Chave, e não frase

No código fica uma **chave**: `bateria.pegou`. A tabela diz o texto em cada idioma. Se faltar uma tradução, o jogo usa o idioma de reserva e **anota** a falta, em vez de mostrar um buraco.

Duas armadilhas de quem começa:

- **Montar frase aos pedaços**: `"Você tem " + n + " baterias"`. Em outro idioma a ordem muda, e o tradutor recebe três cacos sem sentido. Traduza a frase inteira, com **lacunas numeradas**.
- **Plural com um `if`**: em português, 1 bateria e 2 baterias. Em japonês a palavra não muda. Em russo e polonês há três formas ou mais. A regra pertence ao **idioma**.

```cpp textos.h
#pragma once
#include <format>
#include <map>
#include <print>
#include <set>
#include <string>

using Tabela = std::map<std::string, std::string>;

struct Idioma {
  Tabela textos;
  std::string (*forma)(int);                                     // qual plural usar
};

class Textos {
 public:
  Textos(const Idioma& atual, const Idioma& reserva) : atual_(atual), reserva_(reserva) {}

  template <class... A>
  std::string frase(const std::string& chave, const A&... a) {
    return std::vformat(achar(chave), std::make_format_args(a...));
  }
  template <class... A>
  std::string plural(const std::string& chave, int n, const A&... a) {   // {0} é a quantidade
    return std::vformat(achar(chave + "." + atual_.forma(n)), std::make_format_args(n, a...));
  }
  const std::set<std::string>& faltando() const { return faltando_; }

 private:
  const std::string& achar(const std::string& chave) {
    if (auto it = atual_.textos.find(chave); it != atual_.textos.end()) return it->second;
    faltando_.insert(chave);                                     // anota para quem traduz
    if (auto it = reserva_.textos.find(chave); it != reserva_.textos.end()) return it->second;
    return chave;                                                // em último caso, mostra a chave
  }
  const Idioma &atual_, &reserva_;
  std::set<std::string> faltando_;
};
```

```cpp main.cpp
#include "textos.h"

int main() {
  // Em um jogo, cada tabela vem de um arquivo.
  const Idioma pt{{{"ola", "Olá!"},
                   {"bateria.um", "{1} pegou {0} bateria"},
                   {"bateria.varios", "{1} pegou {0} baterias"},
                   {"porta", "A porta precisa de energia."}},
                  [](int n) -> std::string { return n == 1 ? "um" : "varios"; }};
  const Idioma ja{{{"ola", "こんにちは！"}, {"bateria.varios", "{1}は電池を{0}個ひろった"}},
                  [](int) -> std::string { return "varios"; }};  // uma forma só

  for (const Idioma* i : {&pt, &ja}) {
    Textos t(*i, pt);
    std::println("{}", t.frase("ola"));
    for (int n : {1, 3}) std::println("{}", t.plural("bateria", n, std::string("Faísca")));
    std::println("{}", t.frase("porta"));
    for (auto& f : t.faltando()) std::println("  (falta traduzir: {})", f);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
Olá!
Faísca pegou 1 bateria
Faísca pegou 3 baterias
A porta precisa de energia.
こんにちは！
Faíscaは電池を1個ひろった
Faíscaは電池を3個ひろった
A porta precisa de energia.
  (falta traduzir: porta)
```

Em português, o nome vem antes do número, e `{1}` aparece primeiro porque o tradutor quis. Nenhuma linha de C++ sabe disso.

## Letras que não aparecem

A letra padrão da raylib cobre poucas línguas. Para japonês, russo ou árabe, é preciso um arquivo de fonte que tenha esses desenhos, e pedir as letras usadas com `LoadFontEx`. Guarde os textos em [UTF-8](/conceitos/acentos-e-utf-8-em-cpp), sempre. Árabe e hebraico se escrevem da direita para a esquerda, e para eles use uma biblioteca de texto, como a HarfBuzz.

## Legenda que dá para ler

A orientação de acessibilidade do Xbox é direta: linhas de até **40** caracteres, no máximo **duas** por vez, nome de quem fala a cada troca e a opção de um fundo sólido atrás do texto. Este programa quebra a fala nesses limites e calcula o tempo na tela, com 15 caracteres por segundo:

```cpp legenda.cpp
#include <algorithm>
#include <print>
#include <sstream>
#include <string>
#include <vector>

// Em UTF-8, "ã" ocupa dois bytes: conta só os que começam uma letra.
int letras(const std::string& s) { return int(std::ranges::count_if(s, [](char c) { return (c & 0xC0) != 0x80; })); }

int main() {
  std::istringstream fala("Faísca, escute com atenção: a tomada do corredor está vigiada, e o aspirador novo enxerga no "
                          "escuro. Vá pela despensa.");
  std::vector<std::string> linhas{""};
  for (std::string palavra; fala >> palavra;) {
    std::string& l = linhas.back();
    if (!l.empty() && letras(l) + 1 + letras(palavra) > 40) linhas.push_back(palavra);
    else l += (l.empty() ? "" : " ") + palavra;
  }
  float t = 0;
  for (std::size_t i = 0; i < linhas.size(); i += 2) {
    const std::string segunda = i + 1 < linhas.size() ? linhas[i + 1] : "";
    const float dura = std::max(1.5f, (letras(linhas[i]) + letras(segunda)) / 15.0f);
    std::println("[{:.1f} a {:.1f} s]{}\n  {}\n  {}", t, t + dura, i == 0 ? " TIÃO" : "", linhas[i], segunda);
    t += dura;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra legenda.cpp -o legenda && ./legenda
```

```text saída
[0.0 a 5.0 s] TIÃO
  Faísca, escute com atenção: a tomada do
  corredor está vigiada, e o aspirador
[5.0 a 7.7 s]
  novo enxerga no escuro. Vá pela
  despensa.
```

Quinze por segundo é um ponto de partida: teste com leitores de verdade. E quebre as linhas à mão nas falas importantes, em pontos que façam sentido.

Para quem não ouve, acrescente os **sons**: "[passos à esquerda]", "[alarme ao longe]", com uma seta para o lado de onde vêm.

## Além do texto

| O que muda | Cuidado |
| --- | --- |
| Tamanho | Reserva de uns 30% a mais nos botões |
| Números e datas | 1.234,5 aqui, 1,234.5 nos Estados Unidos |
| Texto dentro de imagem | Evite: cada idioma exigiria outra figura |
| Gestos, cores e piadas | O que é gentil em um país ofende em outro |

> [!nao] Um idioma de mentira
>
> Antes de pagar por traduções, crie um idioma falso em que toda frase vira "[Ôlá! ~~~~]". O que aparecer sem colchetes está preso no código, e o que vazar do botão precisa de espaço.

> [!atencao] Tradutor sem contexto
>
> "Save" é salvar o jogo ou salvar alguém? Mande junto de cada chave uma observação: quem fala, com quem, onde aparece e o tamanho máximo. Um minuto seu poupa uma tradução errada em doze idiomas.
