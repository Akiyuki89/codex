> [!definicao]
>
> O **`if`** ("se") faz uma pergunta e só roda o bloco quando a resposta é verdadeira. O **`else`** ("senão") roda quando é falsa. É com eles que um programa deixa de ser uma fila de ordens e passa a **decidir**.

> [!analogia] A triagem dos brinquedos
>
> Chegou uma caixa de brinquedos para conserto. Seu Tião pega um e pergunta, **nesta ordem**: está inteiro? Vai para a vitrine. Falta só uma roda? Vai para a bancada. Nenhum dos dois? Vai para a caixa de peças. Cada brinquedo segue **um caminho só**, e a ordem das perguntas muda o destino.

```animacao
triagem-dos-brinquedos-cpp
```

## Um caminho, dois caminhos, vários

```cpp triagem.cpp
#include <print>

int main() {
  int vida = 30;

  if (vida <= 0) {
    std::println("Fim de jogo");
  } else if (vida < 25) {
    std::println("Perigo!");
  } else if (vida < 50) {
    std::println("Procure uma bateria");
  } else {
    std::println("Tudo certo");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra triagem.cpp -o triagem && ./triagem
```

```text saída
Procure uma bateria
```

O programa desce a escada e para no **primeiro** degrau que servir. Os de baixo nem são testados.

## A ordem importa

Com as perguntas trocadas, uma delas nunca acontece:

```cpp trocada.cpp
#include <print>

int main() {
  int vida = 10;

  if (vida < 50) {
    std::println("Procure uma bateria");
  } else if (vida < 25) {
    std::println("Perigo!");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra trocada.cpp -o trocada && ./trocada
```

```text saída
Procure uma bateria
```

Com 10 de vida deveria gritar "Perigo!". Mas 10 também é menor que 50, e essa pergunta veio antes. Comece pelo caso **mais apertado**.

## As chaves que faltaram

Sem chaves, o `if` comanda só **uma** ordem, não importa o recuo:

```cpp recuo.cpp
#include <print>

int main() {
  bool temChave = false;

  if (temChave)
    std::println("Abre a porta");
    std::println("Ganha o tesouro");
}
```

```bash
g++ -std=c++23 -Wall -Wextra recuo.cpp -o recuo && ./recuo
```

```text saída
recuo.cpp: In function ‘int main()’:
recuo.cpp:6:3: warning: this ‘if’ clause does not guard... [-Wmisleading-indentation]
    6 |   if (temChave)
      |   ^~
recuo.cpp:8:5: note: ...this statement, but the latter is misleadingly indented as if it were guarded by the ‘if’
    8 |     std::println("Ganha o tesouro");
      |     ^~~
Ganha o tesouro
```

Ganhou o tesouro sem chave. O recuo engana os olhos, e o `-Wmisleading-indentation` percebeu. Ponha chaves **sempre**: na hora de acrescentar a segunda linha, elas já estarão lá.

## O ternário: escolher um valor

Quando o `if` só decide **qual valor** usar, há uma forma curta:

```cpp plural.cpp
#include <print>

int main() {
  for (int n : {1, 4}) {
    const char* palavra = n == 1 ? "bateria" : "baterias";
    std::println("{} {}", n, palavra);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra plural.cpp -o plural && ./plural
```

```text saída
1 bateria
4 baterias
```

Leia assim: **condição `?` valor se sim `:` valor se não**. Ele ajuda a criar uma variável `const`, que com `if` precisaria nascer vazia e ser preenchida depois.

Um dentro do outro vira enigma. Se precisar de três respostas, volte ao `if`.

## Sair cedo em vez de afundar

Três perguntas encaixadas viram uma escada para a direita:

```text difícil de seguir
if (vivo) {
  if (temChave) {
    if (baterias >= 3) {
      abrirPorta();
    }
  }
}
```

Inverta: resolva primeiro os casos que **não** servem e saia da função. O caminho principal fica reto:

```cpp cedo.cpp
#include <print>

void tentarAbrir(bool vivo, bool temChave, int baterias) {
  if (!vivo) return;
  if (!temChave) {
    std::println("Falta a chave.");
    return;
  }
  if (baterias < 3) {
    std::println("Faltam {} baterias.", 3 - baterias);
    return;
  }
  std::println("A porta abre!");
}

int main() {
  tentarAbrir(true, false, 9);
  tentarAbrir(true, true, 1);
  tentarAbrir(true, true, 3);
}
```

```bash
g++ -std=c++23 -Wall -Wextra cedo.cpp -o cedo && ./cedo
```

```text saída
Falta a chave.
Faltam 2 baterias.
A porta abre!
```

Essas saídas no começo se chamam **cláusulas de guarda**. De brinde, cada recusa pode explicar o motivo.

> [!atencao] Ponto e vírgula depois do if
>
> `if (vida <= 0);` termina ali mesmo: o `;` é uma ordem vazia. O bloco de baixo roda **sempre**. Com `-Wall -Wextra`, o compilador avisa.
