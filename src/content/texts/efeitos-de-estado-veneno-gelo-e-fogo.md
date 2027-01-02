> [!definicao]
>
> Um **efeito de estado** é uma condição temporária colada em um personagem. **Veneno** tira vida aos poucos. **Gelo** deixa lento. **Fogo** faz os dois ou mais. Os que ajudam são chamados de *buffs*; os que atrapalham, de *debuffs*.

> [!analogia] O remédio de oito em oito
>
> A receita diz: **um comprimido, de 8 em 8 horas, por 3 dias**. Três dados: quanto, de quanto em quanto tempo, até quando. Terminados os três dias, acabou, e o corpo volta ao normal. E se a pessoa esqueceu e perguntou ao médico "tomo dois agora?", a resposta depende do remédio: às vezes recomeça a conta, às vezes não pode de jeito nenhum.

```animacao
remedio-de-oito-em-oito-cpp
```

## O erro de mexer no número

O jeito tentador: ao congelar, `velocidade /= 2`; ao descongelar, `velocidade *= 2`. Agora junte uma bota que soma 1 no meio do gelo:

- começa em 6; gelo: 3; bota: 4; acaba o gelo: **8**.
- O certo seria 7.

Com cinco efeitos entrando e saindo em ordens variadas, o herói termina a fase correndo a 11, e ninguém sabe de onde veio. A regra que resolve: **o valor base nunca muda**. O valor atual é **recalculado** a partir do base e da lista de efeitos.

```cpp efeitos.h
#pragma once
#include <algorithm>
#include <string>
#include <vector>

enum class AoRepetir { Renovar, Empilhar, Ignorar };

struct TipoEfeito {
  std::string nome;
  float duracao = 1;
  float cada = 0;                                // ritmo do dano; 0 = sem ritmo
  int dano = 0;
  float somaVel = 0, multVel = 1;
  AoRepetir aoRepetir = AoRepetir::Renovar;
  int maximo = 1;                                // camadas, quando empilha
};

struct Efeito { const TipoEfeito* tipo; float resta, proximo; int camadas = 1; };

struct Personagem {
  const float velBase = 6;                       // ninguém escreve aqui
  int vida = 100;
  std::vector<Efeito> efeitos;

  void aplicar(const TipoEfeito& t) {
    auto it = std::ranges::find(efeitos, &t, &Efeito::tipo);
    if (it == efeitos.end()) { efeitos.push_back({&t, t.duracao, t.cada}); return; }
    if (t.aoRepetir == AoRepetir::Ignorar) return;
    it->resta = t.duracao;
    if (t.aoRepetir == AoRepetir::Empilhar) it->camadas = std::min(it->camadas + 1, t.maximo);
  }
  float velocidade() const {
    float soma = 0, mult = 1;
    for (const Efeito& e : efeitos) { soma += e.tipo->somaVel; mult *= e.tipo->multVel; }
    return (velBase + soma) * mult;              // primeiro soma tudo, depois multiplica
  }
  void passo(float dt) {
    for (Efeito& e : efeitos) {
      e.resta -= dt;
      if (e.tipo->cada == 0) continue;
      e.proximo -= dt;
      while (e.proximo <= 0.0001f) { vida -= e.tipo->dano * e.camadas; e.proximo += e.tipo->cada; }
    }
    std::erase_if(efeitos, [](const Efeito& e) { return e.resta <= 0.0001f; });        // acabou: some, e pronto
  }
};
```

```cpp main.cpp
#include <print>
#include "efeitos.h"

int main() {
  const TipoEfeito gelo{.nome = "gelo", .duracao = 2, .multVel = 0.5f},
      bota{.nome = "bota", .duracao = 99, .somaVel = 1},
      veneno{.nome = "veneno", .duracao = 3, .cada = 1, .dano = 4, .aoRepetir = AoRepetir::Empilhar, .maximo = 3};

  Personagem f;
  auto mostrar = [&](float t) {
    std::print("{:.1f}s vida {:>3}, velocidade {:.1f} |", t, f.vida, f.velocidade());
    for (const Efeito& e : f.efeitos) std::print(" {}{}", e.tipo->nome, e.camadas > 1 ? " x" + std::to_string(e.camadas) : "");
    std::println("");
  };
  for (int q = 0; q <= 60; ++q) {                // seis segundos, passos de 0,1
    if (q == 5) f.aplicar(gelo);
    if (q == 10) { f.aplicar(bota); f.aplicar(veneno); }
    if (q == 22) f.aplicar(veneno);              // segunda picada, antes de a primeira acabar
    if (q % 5 == 0) mostrar(float(q) / 10);
    f.passo(0.1f);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
0.0s vida 100, velocidade 6.0 |
0.5s vida 100, velocidade 3.0 | gelo
1.0s vida 100, velocidade 3.5 | gelo bota veneno
1.5s vida 100, velocidade 3.5 | gelo bota veneno
2.0s vida  96, velocidade 3.5 | gelo bota veneno
2.5s vida  96, velocidade 7.0 | bota veneno x2
3.0s vida  88, velocidade 7.0 | bota veneno x2
3.5s vida  88, velocidade 7.0 | bota veneno x2
4.0s vida  80, velocidade 7.0 | bota veneno x2
4.5s vida  80, velocidade 7.0 | bota veneno x2
5.0s vida  72, velocidade 7.0 | bota veneno x2
5.5s vida  72, velocidade 7.0 | bota
6.0s vida  72, velocidade 7.0 | bota
```

Com gelo e bota juntos, a velocidade foi 3,5. Acabado o gelo, ficou **7**, o valor certo, sem ninguém "devolver" nada. A segunda picada renovou o prazo e dobrou o dano.

## Somar antes, multiplicar depois

A ordem evita surpresas. Com "+1" e "metade": (6 + 1) × 0,5 = 3,5. Trocando, 6 × 0,5 + 1 = 4. Fixe a primeira para todos os atributos do jogo.

Porcentagens também podem ser somadas entre si. Três bônus de 20% **somados** dão 60%; **multiplicados**, 1,2 × 1,2 × 1,2, dão 73%. Parece pouco, mas com dez itens a diferença é de 200% para 519%. Jogos com muitos itens costumam somar.

## Aplicar duas vezes

| Regra | O que faz | Exemplo |
| --- | --- | --- |
| Renovar | O prazo volta ao começo | Gelo, lentidão |
| Empilhar | Mais uma camada, com limite | Veneno, sangramento |
| Ignorar | Nada muda enquanto durar | Atordoamento |

Atordoar merece cuidado especial. Dois inimigos alternando o golpe deixam a pessoa sem controle para sempre. Dê uma **imunidade** curta depois de cada um, ou diminua a duração a cada repetição.

## Um encontra o outro

A graça aparece quando os efeitos conversam: fogo derrete o gelo, água apaga o fogo, óleo mais fogo explode. Uma tabela de pares resolve:

```cpp
const std::map<std::pair<std::string, std::string>, std::string> reacoes{
    {{"fogo", "gelo"}, "remove os dois"},
    {{"agua", "fogo"}, "apaga"},
    {{"oleo", "fogo"}, "explosao"}};
```

A pessoa descobre uma combinação e passa a procurar outras. Comece com poucas e mostre bem o resultado.

## Avisar de quem é a culpa

Quem está perdendo vida sem ver o motivo acha que é defeito. Cada efeito precisa de três sinais: uma **cor** ou partícula no corpo, um **ícone** com o tempo que falta, e um **som** ao começar. Não dependa só da cor: verde e vermelho se confundem para muita gente, como mostra [Acessibilidade em jogos](/conceitos/acessibilidade-em-jogos).

> [!atencao] Apagar durante a volta
>
> Um veneno que derrota o personagem, dentro do laço que percorre os efeitos dele, pode apagar a lista que está sendo percorrida. Marque o que morreu e limpe depois do laço. O mesmo vale para uma reação que remove outro efeito no meio do caminho.
