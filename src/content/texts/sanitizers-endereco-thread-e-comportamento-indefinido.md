> [!definicao]
>
> **Sanitizers** são vigias que o compilador embute no programa com a opção `-fsanitize`. Cada um conhece um tipo de erro. Enquanto o jogo roda, eles conferem cada operação perigosa e, no primeiro deslize, escrevem o que foi e em que linha.

> [!analogia] Os fiscais da obra
>
> A obra recebe três fiscais. O da **elétrica** só olha fio. O da **estrutura** mede viga. O do **trânsito** vê se dois caminhões não entram pelo mesmo portão ao mesmo tempo. Nenhum faz o trabalho do outro. Dois deles andam juntos sem problema. O do trânsito exige o canteiro só para ele.

```animacao
fiscais-da-obra-cpp
```

## Quem vigia o quê

| Opção | Erro que pega | Lentidão aproximada | Compiladores |
| --- | --- | --- | --- |
| `address` (ASan) | Passar da borda, usar depois de liberar, vazar | 2 vezes | GCC, Clang, MSVC |
| `undefined` (UBSan) | Estouro de `int`, índice fora, ponteiro torto | Pequena | GCC, Clang |
| `thread` (TSan) | Duas threads no mesmo dado sem trava | De 5 a 15 vezes | GCC, Clang |
| `memory` (MSan) | Ler uma variável sem valor | 3 vezes | Clang, no Linux |

As lentidões são as informadas nas documentações. O ASan está explicado, linha a linha, em [AddressSanitizer e Valgrind](/conceitos/addresssanitizer-e-valgrind-em-cpp), e o TSan, em [ThreadSanitizer](/conceitos/threadsanitizer-em-cpp). Aqui o destaque é o terceiro, e a convivência dos três.

## UBSan: contas que não existem

Estes erros não derrubam nada. O programa segue com um número errado:

```cpp contas.cpp
#include <cstdio>

int recompensa(int base, int combo) { return base * combo; }
int slot(const int (&mochila)[4], int i) { return mochila[i]; }
int mascara(int nivel) { return 1 << nivel; }

int main(int argc, char**) {
  const int mochila[4] = {1, 2, 3, 4};
  std::printf("recompensa: %d\n", recompensa(50'000 * argc, 60'000));
  std::printf("slot: %d\n", slot(mochila, 3 + argc) != 999);
  std::printf("máscara: %d\n", mascara(31 + argc));
}
```

```bash
g++ -std=c++23 -g -fsanitize=undefined contas.cpp -o contas && ./contas
```

```text saída
contas.cpp:3:53: runtime error: signed integer overflow: 50000 * 60000 cannot be represented in type 'int'
contas.cpp:4:60: runtime error: index 4 out of bounds for type 'int [4]'
contas.cpp:5:35: runtime error: shift exponent 32 is too large for 32-bit type 'int'
```

Cada linha traz o arquivo, a linha, a coluna e a conta que não cabe. Três bilhões não cabem em um `int`; a mochila tem quatro lugares, e o índice 4 é o quinto; e não se empurra um bit 32 casas em um número de 32 bits.

## Fazer parar

Por padrão, o UBSan avisa e **continua**. Em um jogo que escreve cem linhas por segundo, ninguém vê. Mande parar:

```bash
g++ -std=c++23 -g -fsanitize=undefined -fno-sanitize-recover=all contas.cpp -o contas
./contas; echo "código de saída: $?"
```

```text saída
contas.cpp:3:53: runtime error: signed integer overflow: 50000 * 60000 cannot be represented in type 'int'
código de saída: 1
```

Agora o teste automático fica vermelho, como deve.

## As combinações

```ramos
Que vigia ligar?
Versão de todo dia, na sua mesa -> address,undefined
Mexeu em threads -> thread, em uma pasta build separada
Queda que ninguém entende -> address primeiro, thread depois
Número estranho que muda a cada vez -> memory, com Clang, ou o Valgrind
Versão do jogador -> Nenhum
```

`address` e `thread` não podem estar no mesmo programa. Por isso se usa uma pasta para cada um, com [presets](/conceitos/cmake-presets-em-cpp):

```cmake
add_library(vigias INTERFACE)
target_compile_options(vigias INTERFACE -fsanitize=address,undefined -fno-omit-frame-pointer)
target_link_options(vigias INTERFACE -fsanitize=address,undefined)
```

A opção precisa ir nos **dois** momentos: compilar e juntar. Esquecer o segundo dá uma tela cheia de `undefined reference to __asan_…`.

## Em um jogo de verdade

Um jogo usa muito código que não é seu. Algumas situações comuns:

- **O driver de vídeo vaza.** O relatório de vazamentos aponta a placa de vídeo. Desligue só essa parte com `ASAN_OPTIONS=detect_leaks=0`, ou liste as exceções em um arquivo.
- **O seu alocador esconde erros.** O ASan vigia o `new`. Se o jogo pega um bloco gigante e o divide sozinho, tudo ali dentro parece um bloco só. Na versão com vigias, troque o seu [alocador](/conceitos/alocadores-arena-pool-e-stack-em-cpp) pelo comum.
- **Ficou lento para jogar.** Otimize com `-O1`. O relatório continua bom, e o jogo volta a ser jogável.
- **Biblioteca sem vigias.** O ASan aceita misturar. O TSan e o MSan pedem que **tudo** seja compilado com eles, ou dão alarme falso.

No Visual Studio, a opção é `/fsanitize=address`. Para os outros dois, a saída no Windows é usar o Clang ou rodar os testes no Linux.

## O que eles não veem

Os vigias só enxergam o que **rodou**. Uma fase que ninguém abriu não foi conferida. É por isso que combinam com testes, com [partidas gravadas](/conceitos/gravar-e-repetir-uma-partida) e com [fuzzing](/conceitos/fuzzing-em-cpp), que fazem o programa passar por mais lugares.

> [!atencao] "Mas funciona"
>
> O UBSan aponta um estouro, e o jogo parece perfeito. A linguagem diz que, depois disso, o compilador pode supor **qualquer coisa**. Funciona hoje, com esta versão e esta opção. Na próxima atualização, um `if` some do programa. Conserte o aviso enquanto ainda é um aviso.
