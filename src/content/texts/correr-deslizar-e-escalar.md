> [!definicao]
>
> Correr, deslizar e escalar são **variações de movimento** com regra própria. Correr tem um custo. Deslizar muda o **tamanho** do corpo. Escalar troca o chão por uma parede. Nos três, a parte difícil é decidir quando se pode **entrar** e quando se pode **sair**.

> [!analogia] A garrafinha na trilha
>
> Você sobe a serra com uma garrafinha de água. Dá para acelerar o passo, e a cada corridinha vai um gole. Acabou? Ninguém desmaia: você anda devagar e enche de novo **na próxima fonte**, que não está logo ali. Quem gasta tudo na primeira ladeira aprende a guardar um gole para o trecho feio. E há um galho baixo no caminho: para passar, **agacha**, e só levanta quando o galho ficou para trás.

```animacao
garrafinha-na-trilha-cpp
```

## Correr: o fôlego

Se correr não custa nada, todo mundo corre o tempo todo, e o botão vira enfeite. O **fôlego** cria a escolha. Três números o definem: quanto gasta, quanto recupera e **quanto espera** antes de recuperar. O último é o que dá o ritmo.

```cpp folego.cpp
#include <algorithm>
#include <print>
#include <string>

class Folego {
 public:
  bool correr(bool quer, float dt) {             // devolve se correu neste passo
    if (cansado_ && valor_ >= 30) cansado_ = false;
    const bool corre = quer && valor_ > 0 && !cansado_;
    if (corre) {
      valor_ = std::max(0.0f, valor_ - 40 * dt);
      espera_ = 0.8f;                            // só volta a encher depois disso
      if (valor_ == 0) cansado_ = true;          // zerou: precisa juntar 30 para correr de novo
    } else if (espera_ > 0) {
      espera_ -= dt;
    } else {
      valor_ = std::min(100.0f, valor_ + 25 * dt);
    }
    return corre;
  }
  float valor() const { return valor_; }

 private:
  float valor_ = 100, espera_ = 0;
  bool cansado_ = false;
};

int main() {
  Folego f;
  for (int q = 0; q < 60 * 7; ++q) {
    const bool quer = q < 60 * 6;                // segura o botão por seis segundos
    const bool corre = f.correr(quer, 1.0f / 60);
    if (q % 30 == 0) std::println("{:.1f}s [{:<20}] {}", q / 60.0, std::string(size_t(f.valor() / 5), '#'), corre ? "corre" : quer ? "quer, não pode" : "anda");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra folego.cpp -o folego && ./folego
```

```text saída
0.0s [################### ] corre
0.5s [###############     ] corre
1.0s [###########         ] corre
1.5s [#######             ] corre
2.0s [###                 ] corre
2.5s [                    ] corre
3.0s [                    ] quer, não pode
3.5s [                    ] quer, não pode
4.0s [###                 ] quer, não pode
4.5s [#####               ] quer, não pode
5.0s [##                  ] corre
5.5s [                    ] quer, não pode
6.0s [                    ] anda
6.5s [#                   ] anda
```

Sem a regra do `cansado_`, no instante em que a barra saísse do zero o herói correria um quadro, pararia, correria outro. Esse gaguejar é um defeito clássico. Exigir uns 30 para recomeçar elimina o vai e vem. O nome técnico é **histerese**: o limite para entrar é diferente do limite para sair.

## Deslizar: o corpo encolhe

Ao deslizar, Faísca troca a forma de 1,2 metro por uma de 0,6, ganha um impulso e vai freando. O cuidado está no fim: ele não pode ficar de pé **dentro** do teto.

```cpp deslizar.cpp
#include <print>
#include <string>

constexpr float EM_PE = 1.2f, DEITADO = 0.6f;
float teto(float x) { return x > 2 && x < 5 ? 0.8f : 9.0f; }         // um cano baixo

int main() {
  float x = 0, v = 0, altura = EM_PE;
  bool deslizando = false;
  std::string antes;
  for (int q = 0; q < 200 && x < 8; ++q) {
    if (q == 15) { deslizando = true; altura = DEITADO; v = 9; }     // o impulso inicial
    const bool cabeEmPe = teto(x) >= EM_PE;
    if (deslizando) {
      v -= 12.0f / 60;                                               // o chão vai freando
      if (v < 2.5f && !cabeEmPe) v = 2.5f;                           // não para preso no cano: rasteja
      if (v < 4 && cabeEmPe) { deslizando = false; altura = EM_PE; }
    } else v = 5;
    x += v / 60;
    std::string agora = !deslizando ? "em pé" : v > 2.5f ? "deslizando" : "rastejando";
    if (agora != antes) std::println("x={:.2f}: {} ({:.1f} m de altura, {:.1f} m/s)", x, agora, altura, v);
    antes = agora;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra deslizar.cpp -o deslizar && ./deslizar
```

```text saída
x=0.08: em pé (1.2 m de altura, 5.0 m/s)
x=1.40: deslizando (0.6 m de altura, 8.8 m/s)
x=4.33: rastejando (0.6 m de altura, 2.5 m/s)
x=5.08: em pé (1.2 m de altura, 2.3 m/s)
```

Ainda dentro do cano a velocidade caiu a ponto de o deslize acabar. Em vez de se levantar, ele seguiu rastejando até haver altura. A pergunta "cabe em pé aqui?" é uma [consulta de área](/conceitos/raycast-e-consultas-em-jogos) com a forma grande.

Ao trocar a altura, mantenha os **pés** no lugar. Se a forma encolhe em volta do centro, o herói flutua por um quadro e perde o chão.

## Escalar: duas perguntas

Para pendurar na beirada, lance dois raios para a frente, um na altura do peito e outro na da cabeça:

| Peito | Cabeça | O que é |
| --- | --- | --- |
| Livre | Livre | Nada na frente |
| Parede | Parede | Parede alta: escorrega, ou escala se o jogo deixar |
| **Parede** | **Livre** | **Beirada**: pode segurar |
| Livre | Parede | Buraco baixo: talvez agachar |

```cpp beirada.cpp
#include <array>
#include <print>
#include <string>

const std::array<std::string, 8> mapa{
    "............", "............", "........####", "........####",
    "....########", "....########", "....########", "############"};
bool parede(int x, int y) { return mapa[size_t(y)][size_t(x)] == '#'; }

int main() {
  // Faísca pula encostado no muro: x fixo, a cabeça subindo de linha em linha. Peito uma linha abaixo.
  for (int x : {3, 7})
    for (int cabeca = 5; cabeca >= 0; --cabeca) {
      if (parede(x, cabeca) || parede(x, cabeca + 1)) continue;
      const bool peito = parede(x + 1, cabeca + 1), topo = parede(x + 1, cabeca);
      if (peito && !topo) { std::println("em x={}: segura a beirada com a cabeça na linha {}, sobe para ({}, {})", x, cabeca, x + 1, cabeca); break; }
    }
}
```

```bash
g++ -std=c++23 -Wall -Wextra beirada.cpp -o beirada && ./beirada
```

```text saída
em x=3: segura a beirada com a cabeça na linha 3, sobe para (4, 3)
em x=7: segura a beirada com a cabeça na linha 1, sobe para (8, 1)
```

Só aceite segurar se ele estiver **descendo** ou no fim da subida; senão gruda na beirada que queria passar por cima. E antes de subir, confira se há lugar para ficar em pé lá em cima.

## Encaixar tudo

Três movimentos novos multiplicam as combinações: pular deslizando, correr agachado, deslizar no ar. Não trate cada par com um `if`. Liste em uma tabela o que pode vir depois de quê, e use uma [máquina de estados](/conceitos/maquina-de-estados-do-personagem), que é o assunto de logo mais.

> [!atencao] O botão de correr que ninguém solta
>
> Se correr é sempre melhor, a pessoa vai segurar o botão o jogo inteiro e terminar com a mão doendo. Ou dê um motivo para andar, ou faça a corrida ligar com um toque e desligar sozinha quando o herói para. A opção de **alternar** em vez de segurar também é [acessibilidade](/conceitos/acessibilidade-em-jogos).
