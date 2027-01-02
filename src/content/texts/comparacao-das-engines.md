> [!definicao]
>
> As opções deste módulo, **lado a lado**. Os dados são de janeiro de 2027. Preços e regras mudam: antes de decidir, abra a página oficial.

> [!analogia] O cardápio na parede
>
> Um cardápio com colunas: prato, tamanho, preço, se tem carne. Ele não diz do que você vai **gostar**. Serve para, com fome e três pessoas esperando, você chegar a dois pratos em vez de vinte.

```animacao
cardapio-na-parede-cpp
```

## Engines com editor

| | Linguagem do jogo | C++ entra como | Custo | Forte em |
| --- | --- | --- | --- | --- |
| **Unreal 5** | C++ e Blueprints | A língua da casa | 5% do que passar de US$ 1 milhão, por jogo | 3D realista, equipe grande |
| **Unity 6** | C# | Plugin nativo | Grátis até US$ 200 mil por ano; depois, por pessoa | Celular, 2D e 3D médio |
| **Godot 4** | GDScript, C# | GDExtension | Grátis, licença MIT | 2D, equipe pequena |
| **O3DE** | C++, Lua, visual | A língua da casa | Grátis | Simulação, mundo grande |
| **Cocos Creator** | TypeScript | Por baixo | Grátis | 2D de celular |

## Bibliotecas e frameworks

| | Língua | Traz | Não traz |
| --- | --- | --- | --- |
| **raylib** | C | Janela, 2D, 3D, som | Editor, física |
| **SDL 3** | C | Janela, 2D, som, controle, celular | Modelos, cena |
| **SFML 3** | C++ | Janela, 2D, som, rede | 3D |
| **Axmol** | C++ | Cena, ações, 2D e algum 3D | Editor visual próprio |
| **bgfx** | C++ | Só desenho, em várias APIs | Janela, som, todo o resto |
| **EnTT** | C++ | ECS, recados, tarefas | Tudo que aparece na tela |

Bibliotecas se **combinam**: SDL com EnTT, Box2D e Dear ImGui é uma base real de jogo.

## Quanto custaria

A mesma receita, nas duas que cobram. Um cálculo simples, com um valor **suposto** por pessoa, porque o preço da Unity muda quase todo ano:

```cpp custo.cpp
#include <algorithm>
#include <print>

double unreal(double receita) { return std::max(0.0, receita - 1'000'000) * 0.05; }
double unity(double receita, int pessoas, double por_pessoa) { return receita > 200'000 ? pessoas * por_pessoa : 0; }

int main() {
  const double por_pessoa = 2000;                       // suposto, por ano: veja o preço atual
  std::println("{:>12} {:>10} {:>18} {:>19}", "receita US$", "Unreal", "Unity, 3 pessoas", "Unity, 40 pessoas");
  for (double r : {100'000., 500'000., 1'000'000., 3'000'000., 10'000'000.})
    std::println("{:>12.0f} {:>10.0f} {:>18.0f} {:>19.0f}", r, unreal(r), unity(r, 3, por_pessoa), unity(r, 40, por_pessoa));
}
```

O resultado:

```text saída
 receita US$     Unreal   Unity, 3 pessoas   Unity, 40 pessoas
      100000          0                  0                   0
      500000          0               6000               80000
     1000000          0               6000               80000
     3000000     100000               6000               80000
    10000000     450000               6000               80000
```

Vale para um ano e um jogo só. A conta mostra a **forma** de cada cobrança: uma cresce com a receita, a outra com a equipe. Para a maioria dos primeiros jogos, as duas dão **zero**. Loja, imposto e divulgação pesam bem mais, como em [Publicar na Steam](/conceitos/publicar-na-steam-em-jogos).

## Aprender para trabalhar

| Vaga que você quer | Estude |
| --- | --- |
| Jogo de celular | Unity e C# |
| Estúdio grande, 3D | Unreal e C++ |
| Programação de engine | C++, gráficos, e uma engine pequena sua |
| Jogo próprio | A que fizer você **terminar** |

Sobre a Unreal, leve em conta que a próxima grande versão muda a forma de programar: veja [O C++ da Unreal é diferente](/conceitos/o-cpp-da-unreal-e-diferente).

> [!atencao] Recurso que ninguém vai usar
>
> "Essa tem oceano realista." O seu jogo se passa em uma cozinha. Risque da tabela toda linha que **não** está no seu jogo, e compare de novo.
