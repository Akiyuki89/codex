> [!definicao]
>
> O **solver** (resolvedor) é a parte do motor de física que acerta **todos os contatos ao mesmo tempo**. Como não há conta direta para isso, ele acerta um por vez e dá várias voltas na lista. Cada volta chega mais perto da resposta. Chama-se **iterativo** por causa das voltas.

> [!analogia] Afinar o violão
>
> Você aperta a primeira corda até o tom certo. Aperta a segunda, e o braço do violão cede um fio de cabelo: a **primeira desafinou um pouco**. Aí volta nela, depois na segunda de novo. Na primeira volta o acerto é grosseiro, na segunda é pequeno, na quarta ninguém mais ouve diferença. Não existe um aperto único que afine todas de uma vez.

```animacao
afinar-o-violao-cpp
```

## Por que uma passada não resolve

Cinco caixas, uma sobre a outra. O contato do chão segura a caixa 1, e para isso só precisa do peso dela. Certo? Não: ele precisa segurar as **cinco**. Mas quando o solver passa por ali pela primeira vez, a caixa 1 ainda não sentiu o peso das de cima. O esforço certo só aparece depois que a informação desce, contato por contato.

O programa mede isso. São cinco caixas de 1 kg, com o chão embaixo. O esforço certo de cada contato, em pesos de caixa, é 5, 4, 3, 2 e 1.

```cpp pilha.cpp
#include <algorithm>
#include <array>
#include <print>
#include <string>

constexpr int N = 5;
using Lista = std::array<float, N>;

// Contato i fica entre a caixa i e a de baixo (ou o chão). Massa 1 para todas.
void resolver(Lista& vel, Lista& esforco, int voltas) {
  for (int i = 0; i < N; ++i) {                              // começa com o palpite recebido
    vel[size_t(i)] += esforco[size_t(i)];
    if (i > 0) vel[size_t(i - 1)] -= esforco[size_t(i)];
  }
  for (int volta = 0; volta < voltas; ++volta)
    for (size_t i = 0; i < N; ++i) {
      float embaixo = i > 0 ? vel[i - 1] : 0;
      float aproxima = vel[i] - embaixo;
      float dividir = i > 0 ? 2.0f : 1.0f;                   // dois corpos leves, ou um e o chão
      float novo = std::max(0.0f, esforco[i] - aproxima / dividir);      // nunca puxa
      float j = novo - esforco[i];
      esforco[i] = novo;
      vel[i] += j;
      if (i > 0) vel[i - 1] -= j;
    }
}

void mostrar(const std::string& nome, const Lista& e, const Lista& v) {
  float pior = 0;
  for (size_t i = 0; i < N; ++i) pior = std::min(pior, v[i] - (i > 0 ? v[i - 1] : 0));
  std::println("{:<22} {:.1f} {:.1f} {:.1f} {:.1f} {:.1f}   ainda afunda {:.2f}", nome, e[0], e[1], e[2], e[3], e[4], -pior);
}

int main() {
  std::println("{:<22} chão ------------ topo", "esforço de cada contato");
  for (int voltas : {1, 4, 10, 40}) {
    Lista vel, esforco{};
    vel.fill(-1);                                            // a gravidade deu 1 a cada caixa
    resolver(vel, esforco, voltas);
    mostrar(std::to_string(voltas) + " volta(s)", esforco, vel);
  }
  Lista esforco{};
  for (int quadro = 1; quadro <= 10; ++quadro) {
    Lista vel;
    vel.fill(-1);
    resolver(vel, esforco, 4);                               // guarda o esforço de um quadro para o outro
    if (quadro == 1 || quadro == 3 || quadro == 10) mostrar("4 voltas, quadro " + std::to_string(quadro), esforco, vel);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra pilha.cpp -o pilha && ./pilha
```

```text saída
esforço de cada contato chão ------------ topo
1 volta(s)             1.0 0.5 0.2 0.1 0.1   ainda afunda 0.50
4 volta(s)             2.2 1.5 0.9 0.6 0.3   ainda afunda 0.27
10 volta(s)            3.5 2.6 1.9 1.2 0.6   ainda afunda 0.15
40 volta(s)            4.9 3.9 2.9 2.0 1.0   ainda afunda 0.01
4 voltas, quadro 1     2.2 1.5 0.9 0.6 0.3   ainda afunda 0.27
4 voltas, quadro 3     3.7 2.9 2.1 1.4 0.7   ainda afunda 0.12
4 voltas, quadro 10    4.9 3.9 2.9 2.0 1.0   ainda afunda 0.01
```

Com uma volta, o contato do chão só fez 1 de força, quando devia fazer 5: a pilha afunda. Com dez, ainda falta. Com quarenta fica quase certo, e quarenta voltas por quadro para uma pilha de cinco é caro.

## O palpite de ontem

Veja as três últimas linhas. Continuam sendo só **quatro** voltas por quadro, mas o esforço de cada contato é **guardado** e usado como ponto de partida no quadro seguinte. Em dez quadros, um sexto de segundo, a pilha está tão firme quanto com quarenta.

Isso se chama *warm starting* (partida a quente). Funciona porque uma pilha parada precisa do mesmo esforço quadro após quadro. É também o motivo de os [pontos de contato](/conceitos/pontos-de-contato-e-manifold) terem um `id`: para achar o esforço do mesmo ponto no quadro anterior.

## O detalhe do zero

Olhe a linha do `std::max(0.0f, ...)`. Um contato pode empurrar, nunca **puxar**: o chão não é cola. O corte é feito no **total acumulado**, e não em cada pequeno ajuste. Assim uma volta pode devolver parte do que a anterior exagerou. Cortar cada ajuste em zero é um erro comum, e o resultado é uma pilha que empurra demais e pula.

## A penetração que sobrou

Acertar as velocidades impede que afunde **mais**. Para tirar o que já afundou existem alguns caminhos:

| Técnica | Ideia | Efeito colateral |
| --- | --- | --- |
| Baumgarte | Somar um pouco de velocidade para fora | Inventa energia: pode pular |
| Correção de posição | Mover as caixas em um passo separado | Mais contas |
| Contato macio (*soft*) | Tratar o contato como mola bem amortecida | Exige subpassos |

A Box2D, da versão 3 em diante, usa a terceira junto com subpassos: no lugar de muitas voltas, divide o quadro em pedaços (quatro é o recomendado) e faz poucas contas em cada um. O resultado é mais firme pelo mesmo preço, porque o erro de cada pedaço é bem menor.

## O que pôr na fase para ajudar

- Evite uma caixa muito pesada sobre uma leve. Passando de dez para um, o solver sofre.
- Prefira pilhas curtas e largas.
- Comece a fase com as caixas **encostadas**, e não sobrepostas nem no ar.
- Deixe a pilha [dormir](/conceitos/dormir-e-acordar-corpos) quando ninguém mexe nela.

> [!atencao] Resolver em ordem diferente a cada vez
>
> O resultado depende da ordem dos contatos na lista. Se ela vem de um `unordered_map` ou de várias threads sem cuidado, a mesma pilha cai para lados diferentes em duas execuções. Para replay e jogo em rede, ordene a lista antes de resolver.
