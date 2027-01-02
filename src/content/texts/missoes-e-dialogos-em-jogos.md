> [!definicao]
>
> Uma **missão** é um pedido com condições para terminar: "junte 3 baterias e volte ao Tião". Um **diálogo** é uma conversa em que as respostas levam a caminhos diferentes. Os dois dependem da mesma coisa: uma **memória** do que já aconteceu no mundo.

> [!analogia] A gincana da escola
>
> A professora dá uma folha: **trazer três folhas secas, achar alguém nascido em agosto, tirar uma foto da estátua**. A criança vai riscando. O jardim não sabe que existe gincana; ele só tem folhas. Quem anota é a **folha de tarefas**. Na volta, a professora pergunta "trouxeram tudo?", e o que ela diz em seguida **depende do que está riscado**.

```animacao
gincana-da-escola-cpp
```

## Missão: escutar e contar

A tentação é escrever, no código do aspirador, "se a missão 4 estiver ativa, some um". Em pouco tempo cada inimigo conhece dez missões. Inverta: o jogo **anuncia** o que aconteceu, e a missão ouve. É o [Observer](/conceitos/observer-e-sistema-de-eventos-em-cpp).

```cpp mundo.h
#pragma once
#include <algorithm>
#include <map>
#include <print>
#include <string>
#include <vector>

using Marcas = std::map<std::string, int>;       // a memória do mundo: "tiao_confia" = 1

struct Evento { std::string tipo, alvo; int quantos = 1; };      // {"pegou", "bateria"}

struct Objetivo { std::string texto, tipo, alvo; int meta = 1, feito = 0; bool pronto() const { return feito >= meta; } };

struct Missao {
  std::string id, nome;
  std::vector<Objetivo> objetivos;
  bool emOrdem = false;                          // só conta o objetivo atual
  Marcas aoTerminar;
  bool entregue = false;

  void ouvir(const Evento& e, Marcas& m) {
    if (entregue) return;
    for (Objetivo& o : objetivos) {
      if (o.pronto()) continue;
      if (o.tipo == e.tipo && o.alvo == e.alvo) {
        o.feito = std::min(o.meta, o.feito + e.quantos);
        std::println("    [{}] {}: {}/{}", nome, o.texto, o.feito, o.meta);
        break;
      }
      if (emOrdem) return;                       // este ainda não acabou: os seguintes esperam
    }
    for (const Objetivo& o : objetivos) if (!o.pronto()) return;
    entregue = true;
    for (const auto& [k, v] : aoTerminar) m[k] += v;
    std::println("    [{}] concluída!", nome);
  }
};
```

## Diálogo: um grafo de falas

Cada fala tem respostas. Cada resposta diz para onde vai, o que **exige** para aparecer e o que **muda** ao ser escolhida:

```cpp main.cpp
#include "mundo.h"

struct Resposta { std::string texto, vaiPara; Marcas exige, muda; };
struct Fala { std::string quem, texto; std::vector<Resposta> respostas; };
using Conversa = std::map<std::string, Fala>;

bool vale(const Marcas& exige, const Marcas& m) {
  for (const auto& [k, minimo] : exige) if ((m.contains(k) ? m.at(k) : 0) < minimo) return false;
  return true;
}

void conversar(const Conversa& c, std::string no, Marcas& m, std::vector<size_t> escolhas) {
  while (!no.empty()) {
    const Fala& f = c.at(no);
    std::println("{}: {}", f.quem, f.texto);
    std::vector<const Resposta*> mostra;
    for (const Resposta& r : f.respostas) if (vale(r.exige, m)) mostra.push_back(&r);      // só as que valem agora
    if (mostra.empty()) return;
    for (size_t i = 0; i < mostra.size(); ++i) std::println("  {}) {}", i + 1, mostra[i]->texto);
    const size_t qual = escolhas.empty() ? 1 : escolhas.front();
    if (!escolhas.empty()) escolhas.erase(escolhas.begin());
    std::println("  > {}", qual);
    for (const auto& [k, v] : mostra[qual - 1]->muda) m[k] += v;
    no = mostra[qual - 1]->vaiPara;
  }
}

int main() {
  const Conversa tiao{
      {"oi", {"Tião", "Faísca! A oficina ficou sem luz.", {
          {"Eu junto baterias.", "aceitou", {}, {{"missao_luz", 1}}},
          {"Trouxe tudo!", "obrigado", {{"luz_pronta", 1}}, {{"tiao_confia", 1}}},
          {"Depois eu volto.", "", {}, {}}}}},
      {"aceitou", {"Tião", "Preciso de três. Cuidado com os aspiradores.", {}}},
      {"obrigado", {"Tião", "Você é dos bons. Fique com esta chave.", {}}}};

  Marcas mundo;
  Missao luz{.id = "luz", .nome = "A luz da oficina", .objetivos = {{"juntar baterias", "pegou", "bateria", 3}, {"voltar à oficina", "entrou", "oficina"}}, .emOrdem = true, .aoTerminar = {{"luz_pronta", 1}}};

  conversar(tiao, "oi", mundo, {1});
  for (const Evento& e : {Evento{"entrou", "oficina"}, Evento{"pegou", "bateria", 2}, Evento{"pegou", "parafuso"}, Evento{"pegou", "bateria"}, Evento{"entrou", "oficina"}}) {
    std::println("  (jogo: {} {})", e.tipo, e.alvo);
    if (mundo["missao_luz"]) luz.ouvir(e, mundo);
  }
  conversar(tiao, "oi", mundo, {2});
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
Tião: Faísca! A oficina ficou sem luz.
  1) Eu junto baterias.
  2) Depois eu volto.
  > 1
Tião: Preciso de três. Cuidado com os aspiradores.
  (jogo: entrou oficina)
  (jogo: pegou bateria)
    [A luz da oficina] juntar baterias: 2/3
  (jogo: pegou parafuso)
  (jogo: pegou bateria)
    [A luz da oficina] juntar baterias: 3/3
  (jogo: entrou oficina)
    [A luz da oficina] voltar à oficina: 1/1
    [A luz da oficina] concluída!
Tião: Faísca! A oficina ficou sem luz.
  1) Eu junto baterias.
  2) Trouxe tudo!
  3) Depois eu volto.
  > 2
Tião: Você é dos bons. Fique com esta chave.
```

A resposta "Trouxe tudo!" só apareceu na segunda conversa. O personagem não sabe nada sobre missões, e a missão não sabe nada sobre conversas. As duas se encontram nas **marcas**.

Veja também que entrar na oficina antes da hora não contou, por causa do `emOrdem`.

## Cuidar das marcas

Em um jogo grande elas passam de mil. Três regras evitam a bagunça:

- nomes com assunto na frente: `tiao_confia`, `porao_aberto`;
- uma lista única com o significado de cada uma, e um aviso se o texto usar um nome que não está lá;
- nunca apagar: uma marca antiga ainda pode estar em um jogo salvo.

## Escolhas que pesam

| Escolha | Como tratar |
| --- | --- |
| Só muda a próxima fala | Dá cor à conversa; use à vontade |
| Muda algo que se vê horas depois | O melhor retorno; guarde a marca |
| Fecha metade do jogo | Cara de produzir: metade das pessoas não verá metade do trabalho |

Uma técnica barata é **abrir e fechar**: os caminhos se separam por algumas falas e voltam ao mesmo ponto, levando só uma marca.

## Para quem escreve

O exemplo pôs as falas no `.cpp` para caber aqui. No jogo, elas moram em arquivos, com um **identificador por fala**, para a [tradução](/conceitos/legendas-e-idiomas-em-jogos) e a dublagem. Existem ferramentas próprias para escrever diálogos, como Ink, Yarn Spinner e Twine, que exportam algo que o jogo lê.

Ponha um programa para andar por **todos** os caminhos e procurar fala que não leva a lugar nenhum, destino que não existe e resposta que nunca aparece. Ninguém encontra isso jogando.

> [!atencao] A missão impossível de terminar
>
> O item da missão foi vendido. O personagem que recebe a entrega foi derrotado. A porta se fechou atrás. Para cada objetivo, pergunte: "o que acontece se isto sumir?". Itens de missão não se vendem, personagens importantes não morrem, ou a missão **falha** com um aviso claro.
