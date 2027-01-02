> [!definicao]
>
> Escolher uma **engine** é decidir com que ferramenta você vai conviver durante anos. Não existe a melhor: existe a que serve ao **seu jogo**, à **sua equipe** e ao **seu bolso**.

> [!analogia] O carro da família
>
> O vizinho comprou uma caminhonete, e é ótima. Você mora em apartamento, tem dois filhos e vaga apertada. Antes de ver modelos, escreva em um papel: quantas pessoas, que estrada, que garagem. Metade da lista some sozinha. Depois, **faça um teste na rua**, com as crianças no banco de trás.

```animacao
carro-da-familia-cpp
```

## As perguntas que eliminam

```ramos
O que é o jogo?
2D, equipe pequena -> Godot, ou Unity
2D, quero aprender C++ -> raylib ou SDL
3D com visual realista -> Unreal
3D modesto, ou de celular -> Unity ou Godot
Simulação, tudo aberto -> O3DE ou Godot
Quero aprender como uma engine funciona -> faça uma pequena
```

Três perguntas costumam derrubar candidatas logo:

1. **Onde vai rodar?** Console exige contrato com o fabricante, e nem toda engine tem o caminho pronto.
2. **Quem já sabe o quê?** Uma equipe de C# rende na Unity na primeira semana.
3. **O que o jogo tem de estranho?** Mundo enorme, mil inimigos, rede com cem pessoas. Teste **isso** primeiro.

## Nota com peso

Para as que sobraram, uma tabela. O truque é escrever os **pesos antes** de dar as notas, para não ajudar a favorita:

```cpp pesos.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Criterio { std::string nome; int peso; std::vector<int> notas; };

int main() {
  const std::vector<std::string> engines{"A", "B", "C"};
  std::vector<Criterio> lista{
      {"roda onde eu preciso", 5, {5, 5, 2}},
      {"a equipe já conhece", 4, {2, 5, 1}},
      {"serve ao tipo de jogo", 4, {5, 3, 5}},
      {"custo daqui a três anos", 3, {3, 4, 5}},
      {"ajuda em português", 2, {4, 4, 2}}};

  auto total = [&](size_t e) { int s = 0; for (auto& c : lista) s += c.peso * c.notas[e]; return s; };
  for (size_t e = 0; e < engines.size(); ++e) std::println("{}: {}", engines[e], total(e));

  // e se eu estiver enganado em um peso?
  auto vence = [&] { size_t m = 0; for (size_t e = 1; e < engines.size(); ++e) if (total(e) > total(m)) m = e; return engines[m]; };
  const auto antes = vence();
  for (auto& c : lista) {
    const int guardado = c.peso;
    for (int p = 1; p <= 5; ++p) { c.peso = p; if (vence() != antes) { std::println("com peso {} em \"{}\", vence {}", p, c.nome, vence()); break; } }
    c.peso = guardado;
  }
}
```

O resultado:

```text saída
A: 70
B: 77
C: 53
com peso 1 em "a equipe já conhece", vence A
```

As notas são de exemplo. A segunda parte é a que mais ensina: ela mostra **de que opinião** o resultado depende. Aqui, tudo se decide em quanto vale a experiência da equipe. É sobre isso que vale a pena conversar.

## A semana de teste

Com duas finalistas, faça o **mesmo** pedaço nas duas, o mais arriscado do jogo:

| Dia | Faça | Anote |
| --- | --- | --- |
| 1 | Instalar e abrir um exemplo | Quanto tempo levou |
| 2 e 3 | O personagem andando na sua fase | Onde travou, e quem ajudou |
| 4 | A parte estranha do jogo | Dá para fazer? A que custo? |
| 5 | Gerar o jogo no aparelho mais fraco | Tamanho, tempo de abrir, quadros |

## O que ler antes de assinar

- Quanto se paga, **sobre o quê** e a partir de que valor.
- O que acontece se o contrato mudar: vale o da versão que você usa, ou o novo?
- O que é seu se a empresa fechar.

Em setembro de 2023, a Unity anunciou uma cobrança por instalação. Depois de muita reclamação, voltou atrás e cancelou um ano mais tarde. Quem tinha lido o contrato soube na hora o que valia para o seu jogo.

> [!atencao] A engine do jogo que você admira
>
> Aquele jogo foi feito por trezentas pessoas, com uma versão modificada que você não tem. Olhe para jogos do **seu tamanho**, e pergunte a quem os fez.
