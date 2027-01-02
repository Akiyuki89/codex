> [!definicao]
>
> Um **tutorial** é tudo o que leva alguém do "nunca vi isto" ao "já sei jogar". O melhor quase não aparece: é a própria **fase**, montada para que a pessoa descubra a regra usando-a. O texto na tela entra quando a fase não deu conta.

> [!analogia] A bicicleta no gramado
>
> Ninguém aprende a andar de bicicleta lendo um folheto com vinte passos. O pai escolhe **um gramado**, sem carros, com uma descida leve. Segura o selim. Solta. Caiu? O chão é macio, e sobe de novo. Só depois vem a calçada, e muito depois a rua. E quem já sabia andar não é obrigado a passar pela rodinha.

```animacao
bicicleta-no-gramado-cpp
```

## Três tempos

Para cada coisa nova, monte três trechos seguidos:

| Tempo | O que acontece | Exemplo: bloco que quebra com pulo por baixo |
| --- | --- | --- |
| **Apresentar** | Não há como errar, e a única saída é usar | Um corredor fechado por um bloco baixo |
| **Praticar** | Errar custa pouco | Blocos sobre um buraco raso, com escada de volta |
| **Cobrar** | Junto com o que já se sabia, e com risco | Quebrar o bloco fugindo do aspirador |

E um quarto, mais tarde: **surpreender**, usando a regra de um modo que a pessoa não esperava.

Se algo foi ensinado e só volta a ser usado quarenta minutos depois, ninguém lembra. Repita em intervalos que vão crescendo.

## Dica só para quem precisa

Escrever "aperte ESPAÇO para pular" na cara de quem já pulou doze vezes é irritante. Não escrever para quem está há um minuto batendo no muro é cruel. O jogo sabe a diferença: ele vê o que a pessoa faz.

```cpp dicas.h
#pragma once
#include <map>
#include <string>

struct Dica {
  std::string texto;
  float esperar = 6;                             // segundos travado até aparecer
  int provas = 2;                                // quantas vezes fazer para contar como aprendido
  int feitas = 0;
  float travado = 0;
  bool visivel = false;
};

class Professor {
 public:
  void ensinar(const std::string& acao, Dica d) { dicas_[acao] = std::move(d); }

  void fez(const std::string& acao) {            // a pessoa executou a ação
    Dica& d = dicas_[acao];
    ++d.feitas;
    d.travado = 0;
    d.visivel = false;
  }
  // "precisa": a fase diz qual ação destrava o lugar em que a pessoa está.
  std::string passo(const std::string& precisa, float dt) {
    for (auto& [acao, d] : dicas_) if (acao != precisa) { d.visivel = false; d.travado = 0; }
    auto it = dicas_.find(precisa);
    if (it == dicas_.end()) return "";
    Dica& d = it->second;
    const float limite = d.feitas >= d.provas ? d.esperar * 4 : d.esperar;       // sabia e travou: espera mais
    d.travado += dt;
    if (d.travado >= limite) d.visivel = true;
    return d.visivel ? d.texto : "";
  }

 private:
  std::map<std::string, Dica> dicas_;
};
```

```cpp main.cpp
#include <print>
#include <vector>
#include "dicas.h"

int main() {
  struct Pessoa { const char* nome; std::vector<int> pulosEm; };
  for (const Pessoa& p : {Pessoa{"já joga faz tempo", {1, 2, 4}}, Pessoa{"primeira vez", {11}}}) {
    Professor prof;
    prof.ensinar("pular", {.texto = "ESPAÇO pula"});
    std::println("{}:", p.nome);
    std::string antes;
    for (int s = 1; s <= 30; ++s) {                          // de segundo em segundo
      for (int t : p.pulosEm) if (t == s) { prof.fez("pular"); std::println("  {:>2}s pulou", s); }
      const bool noMuro = s < 12;                            // depois disso, passou do muro
      std::string dica = prof.passo(noMuro ? "pular" : "", 1);
      if (dica != antes) std::println("  {:>2}s {}", s, dica.empty() ? "(a dica sai)" : "mostra: " + dica);
      antes = dica;
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
já joga faz tempo:
   1s pulou
   2s pulou
   4s pulou
primeira vez:
   6s mostra: ESPAÇO pula
  11s pulou
  11s (a dica sai)
```

Quem já sabia não viu nada. Quem travou recebeu ajuda aos seis segundos, e ela saiu no momento em que foi usada. A mesma fase serviu para os dois.

Note que **ler** a dica não conta como aprender. O que conta é `feitas`.

## A fase como professora

Antes de escrever uma palavra, tente com o cenário:

- **Luz e cor** levam o olho até a saída.
- Uma **bateria** no alto diz "dá para chegar aqui".
- Um inimigo que faz o movimento **antes** ensina o movimento.
- Um vão do tamanho exato do deslize pede para deslizar.
- O primeiro inimigo fica **virado de costas**.

## Quando usar texto

Há coisas que o cenário não conta: qual botão abre o mapa, para que serve um número. Então:

- uma frase, com no máximo umas dez palavras;
- o botão do aparelho que está na mão, como em [Entrada do jogador](/conceitos/entrada-do-jogador-e-mapeamento-de-acoes);
- perto do que ela explica, e não no rodapé;
- sem parar o jogo, sempre que possível.

E guarde tudo em um menu de ajuda. Quem volta depois de três semanas esqueceu os botões, e o tutorial ficou na primeira fase.

## O que medir

Em [teste com jogadores](/conceitos/prototipo-rapido-e-teste-com-jogadores), anote em que segundo cada pessoa fez cada ação pela primeira vez **de propósito**, e onde parou. Se três de cinco travam no mesmo lugar, o problema é o lugar. Não corrija com mais texto: mude a fase.

> [!atencao] Ensinar tudo no começo
>
> Dez minutos de instruções antes de brincar é o jeito mais rápido de perder alguém. A pessoa ainda não tem motivo para querer saber aquilo. Dê o primeiro controle em segundos e deixe cada novidade chegar quando fizer falta.
