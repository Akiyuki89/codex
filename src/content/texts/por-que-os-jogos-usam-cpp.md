> [!definicao]
>
> Um jogo é um programa que **redesenha a tela sem parar**, dezenas de vezes por segundo. Cada desenho se chama **quadro** (em inglês, *frame*). O C++ é popular em jogos porque ajuda a terminar cada quadro **a tempo, sempre**.

> [!analogia] O livrinho de folhear
>
> Sabe aquele caderninho com um desenho em cada canto, que vira filme quando você passa as folhas depressa? Um jogo é esse caderninho, com uma diferença: **os desenhos ainda não existem**. Alguém está desenhando a próxima folha enquanto você vira a atual. Se o desenhista atrasa, a brincadeira engasga.

```animacao
caderninho-de-folhear-cpp
```

## A conta do quadro

Para saber quanto tempo há para cada desenho, divida um segundo pelo número de quadros:

```cpp orcamento.cpp
#include <print>

int main() {
  for (double quadros : {30.0, 60.0, 120.0}) {
    std::println("{:>3} quadros por segundo: {:.1f} ms para cada um", quadros, 1000 / quadros);
  }
}
```

```bash
g++ -std=c++23 orcamento.cpp -o orcamento && ./orcamento
```

```text saída
 30 quadros por segundo: 33.3 ms para cada um
 60 quadros por segundo: 16.7 ms para cada um
120 quadros por segundo: 8.3 ms para cada um
```

"ms" é milissegundo: a milésima parte de um segundo. Piscar os olhos leva mais de 100 ms. Nesses 16,7 ms o jogo precisa:

1. Ler o controle.
2. Mover todo mundo.
3. Ver quem bateu em quem.
4. Decidir o que os inimigos fazem.
5. Tocar os sons.
6. Desenhar tudo.

## O que o C++ oferece

| Necessidade do jogo | O que o C++ dá |
| --- | --- |
| Terminar o quadro a tempo | Código traduzido direto para o processador |
| Não engasgar | Nenhum faxineiro de memória entra em cena sem você pedir |
| Mexer com milhares de objetos | Você escolhe como os dados ficam arrumados na memória |
| Conversar com a placa de vídeo | As bibliotecas da placa falam C e C++ |
| Rodar no console | Os fabricantes entregam ferramentas de C++ |

## O faxineiro que aparece na hora errada

Linguagens como C#, Java e JavaScript têm um **coletor de lixo**: um faxineiro que recolhe a memória largada. Ele é muito útil, mas às vezes resolve passar o pano **no meio da corrida**, e a corrida espera. No C++ a limpeza acontece em pontos que você conhece.

Isso não quer dizer que essas linguagens não servem. A Unity usa C# e tem jogos enormes. Quem programa nela aprende a não deixar lixo no meio da fase.

## Quem usa o quê

| Motor | Linguagem das regras do jogo | Por dentro |
| --- | --- | --- |
| Unreal Engine | C++ e Blueprints (blocos visuais) | C++ |
| Unity | C# | C++ |
| Godot | GDScript, C# ou C++ | C++ |
| Motor próprio | Você decide | Quase sempre C++ |

Repare na última coluna. Mesmo quando as regras estão em outra linguagem, o motor costuma ser C++.

> [!nao] C++ não deixa o jogo rápido sozinho
>
> Um programa mal organizado em C++ perde para um bem organizado em C#. A linguagem dá as ferramentas. Quem aproveita é o projeto.

> [!atencao] Preciso de C++ para fazer jogos?
>
> Para começar, não. Para trabalhar em motores, em jogos grandes, em gráficos ou em rede, quase sempre sim. Se o seu objetivo é lançar um jogo pequeno sozinho, conheça também Godot e Unity antes de decidir.
