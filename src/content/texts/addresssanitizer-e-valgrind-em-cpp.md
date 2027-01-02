> [!definicao]
>
> **AddressSanitizer** (ASan) e **Valgrind** são ferramentas que **vigiam a memória** enquanto o programa roda. No instante em que algo sai da regra, elas escrevem um relatório com o tipo do erro e a linha do código.

> [!analogia] Farinha no corredor
>
> Alguém anda mexendo na despensa de madrugada. Duas soluções. A primeira é espalhar **farinha** no chão em volta de cada pote: na hora em que alguém pisa onde não deve, a pegada aparece. Isso é o ASan. A segunda é contratar um **vigia** que anda colado em cada morador e anota tudo: não precisa mexer na casa, mas todo mundo passa a andar bem devagar. Esse é o Valgrind.

```animacao
farinha-no-corredor-cpp
```

## Um programa com dois erros

```cpp despensa.cpp
#include <print>

int main() {
  int* potes = new int[3]{5, 6, 7};
  int soma = 0;
  for (int i = 0; i <= 3; ++i) soma += potes[i];
  std::println("terminou: {}", soma > 0);
}
```

Sem vigia nenhum:

```bash
g++ -std=c++23 -Wall -Wextra -g despensa.cpp -o despensa && ./despensa
```

```text saída
terminou: true
```

Parece ótimo. Lê um pote que não existe e não devolve a memória.

## Com o AddressSanitizer

```bash
g++ -std=c++23 -g -fsanitize=address despensa.cpp -o com-asan
./com-asan
```

```text saída
ERROR: AddressSanitizer: heap-buffer-overflow on address 0x… at pc 0x… bp 0x… sp 0x…
READ of size 4 at 0x… thread T0
    #0 0x… in main despensa.cpp:6
0x… is located 0 bytes after 12-byte
allocated by thread T0 here:
    #1 0x… in main despensa.cpp:4
```

O relatório inteiro é maior; estas são as linhas para ler, nesta ordem:

| Linha | O que conta |
| --- | --- |
| `ERROR: … heap-buffer-overflow` | O **nome** do erro: passou da borda |
| `READ of size 4` | Estava lendo 4 bytes, ou seja, um `int` |
| `in main despensa.cpp:6` | **Onde** aconteceu |
| `0 bytes after 12-byte` | Logo depois de um pedaço de 12 bytes: três `int` |
| `allocated by` e a linha seguinte | Onde aquele pedaço nasceu |

O ASan para no **primeiro** erro. Conserte, troque `<=` por `<`, e ele mostra o segundo:

```bash
sed 's/i <= 3/i < 3/' despensa.cpp > despensa2.cpp
g++ -std=c++23 -g -fsanitize=address despensa2.cpp -o com-asan
./com-asan
```

```text saída
ERROR: LeakSanitizer: detected memory leaks
Direct leak of 12 byte(s) in 1 object(s) allocated from:
    #1 0x… in main despensa2.cpp:4
SUMMARY: AddressSanitizer: 12 byte(s) leaked in 1 allocation(s).
```

Sobrou o vazamento, com a linha do `new`. A parte que procura vazamentos se chama LeakSanitizer e vem junto no Linux.

## Com o Valgrind

Aqui o programa é o **comum**, sem opção especial, só com `-g` para saber as linhas:

```bash
valgrind --leak-check=full ./despensa
```

```text saída
Invalid read of size 4
   at 0x…: main (despensa.cpp:6)
 Address 0x… is 0 bytes after a block of size 12 alloc'd
   by 0x…: main (despensa.cpp:4)
   by 0x…: main (despensa.cpp:4)
   definitely lost: 12 bytes in 1 blocks
ERROR SUMMARY: 2 errors from 2 contexts (suppressed: 0 from 0)
```

Os mesmos dois erros, em outras palavras: *Invalid read* é a leitura fora da borda; *definitely lost* é o vazamento.

## Qual usar

| | AddressSanitizer | Valgrind |
| --- | --- | --- |
| Precisa recompilar? | Sim | Não |
| Fica mais lento | Umas 2 vezes | Umas 10 a 50 vezes |
| Estouro na stack | Encontra | Não encontra |
| Variável sem valor inicial | Não encontra | Encontra |
| Onde roda | GCC, Clang e MSVC | Linux; em Windows, não |
| Combina com jogos | Sim, ainda dá para jogar | Só para pedaços pequenos |

Os números de lentidão são os das documentações dos dois projetos.

## O pacote completo

Junte o vigia dos [comportamentos indefinidos](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Os dois convivem:

```text a compilação de todo dia
g++ -std=c++23 -Wall -Wextra -g -O1 -fsanitize=address,undefined jogo.cpp -o jogo
```

| Opção | Vigia |
| --- | --- |
| `address` | Bordas, uso após liberar, vazamento |
| `undefined` | Estouro de `int`, ponteiro nulo, índice fora de um array |
| `thread` | Duas threads no mesmo dado; não combina com `address` |

No MSVC existe `/fsanitize=address`, sem a procura de vazamentos.

## Uma rotina que funciona

**Sanitizer no dia a dia**

```fluxo
No seu computador | A versão de teste sempre com address e undefined
Nos testes automáticos | Uma rodada inteira com eles
Na entrega | Sem eles: deixam lento e gastam memória
Queda estranha relatada | Rode o mesmo caminho com eles ligados
```

> [!nao] O relatório mostra números no lugar de linhas?
>
> Faltou o `-g` na compilação. Ele guarda, no programa, de qual linha veio cada instrução.

> [!atencao] Vigia não lê código parado
>
> Os dois só enxergam o que **rodou**. Se o erro está na tela de créditos e ninguém a abriu, o relatório sai limpo. Silêncio quer dizer "nada errado **por onde você passou**".
