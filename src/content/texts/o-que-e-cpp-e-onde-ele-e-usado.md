> [!definicao]
>
> **C++** é uma linguagem de programação: um jeito de escrever ordens para o computador. Ela é **compilada**, ou seja, um programa chamado compilador lê o seu texto inteiro e o traduz para a língua do processador **antes** de qualquer coisa rodar.

> [!analogia] A oficina do seu Tião
>
> Seu Tião faz brinquedos em uma oficina. Quem quer um carrinho pode **montar em casa**, lendo a folha de instruções a cada brincadeira, ou pode pedir o carrinho **já montado**. O C++ é a oficina que entrega montado: demora um pouco na bancada, mas na hora de brincar é só empurrar.

```animacao
oficina-entrega-montado-cpp
```

## Do texto ao programa

O processador não lê C++. Ele só entende números que significam coisas como "some estes dois" ou "guarde aqui". O caminho é este:

**Do seu texto até a tela**

```fluxo
Você escreve | Um arquivo de texto, como ola.cpp
O compilador lê | Confere as regras e aponta os erros
Ele traduz | Sai um programa na língua do processador
Você roda | O processador obedece direto, sem tradutor no meio
```

Veja um programa pequeno. Não precisa entender cada palavra ainda:

```cpp ola.cpp
#include <print>

int main() {
  int baterias = 3;
  std::println("Faísca encontrou {} baterias.", baterias);
}
```

Primeiro se traduz, depois se roda:

```bash
g++ -std=c++23 ola.cpp -o ola
./ola
```

```text saída
Faísca encontrou 3 baterias.
```

O primeiro comando é a bancada do seu Tião. O segundo é a criança brincando. Depois de pronto, o programa `ola` roda quantas vezes você quiser, sem passar pelo compilador de novo.

## Compilada ou interpretada

| | Compilada, como C++ | Interpretada, como Python |
| --- | --- | --- |
| Quando traduz | Uma vez, antes de rodar | Enquanto roda |
| Velocidade | Costuma ser muito maior | Costuma ser menor |
| Para testar uma mudança | Compila de novo | Roda direto |
| Erros de digitação | Muitos aparecem antes de rodar | Aparecem quando a linha é lida |

## Onde ele trabalha

| Lugar | Exemplos | Por que C++ |
| --- | --- | --- |
| Jogos | Unreal Engine, motores próprios | Cada quadro tem poucos milésimos de segundo |
| Navegadores | Chrome, Firefox | Muito trabalho em pouca memória |
| Bancos de dados | MySQL, MongoDB | Cada leitura precisa ser rápida |
| Programas de criação | Photoshop, Blender | Imagens e vídeos enormes |
| Aparelhos | Carros, drones, impressoras | Pouca memória e resposta na hora |

## O que ele pede em troca

Muitas linguagens têm um ajudante que recolhe a memória que você largou. No C++ quem decide é você. Isso dá velocidade e previsibilidade, e também permite erros que outras linguagens não deixam acontecer.

A boa notícia: o C++ de hoje tem ferramentas que devolvem a memória sozinhas, no momento certo. Você vai conhecê-las em [RAII](/conceitos/raii-em-cpp). Por isso, desconfie de material antigo: ele ensina um C++ bem mais perigoso do que o atual.

> [!nao] C e C++ são a mesma coisa?
>
> Não. O C++ nasceu do C e ainda aceita quase todo código C, mas ganhou classes, listas prontas, textos de verdade e memória que se devolve sozinha. Escrever C++ como se fosse C joga fora o melhor dele.

> [!atencao] Por onde começar
>
> Não tente aprender tudo antes de fazer algo. Com os quatro primeiros módulos desta trilha você já consegue fazer um jogo com janela, e ele chega no quinto.
