> [!definicao]
>
> Um **array** é uma fila de valores do mesmo tipo, guardados lado a lado na memória, com tamanho fixo. A escrita `int notas[5]` veio da linguagem C. Você vai encontrá-la em código antigo e em bibliotecas, e por isso precisa saber lê-la.

> [!analogia] A cartela de ovos
>
> Uma cartela tem lugar para doze ovos, um ao lado do outro. Todos os lugares têm o **mesmo tamanho**, então dá para achar o sétimo de olhos fechados, contando com a mão. Agora tente pegar o **décimo terceiro**. A mão desce do mesmo jeito, só que ali já não é cartela: é o copo de leite do vizinho.

```animacao
cartela-de-ovos-cpp
```

## Como se usa

```cpp cartela.cpp
#include <print>

int main() {
  int baterias[5] = {80, 55, 90, 10, 100};

  std::println("primeira: {}", baterias[0]);
  std::println("última: {}", baterias[4]);

  baterias[3] = 75;
  for (int carga : baterias) std::print("{} ", carga);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra cartela.cpp -o cartela && ./cartela
```

```text saída
primeira: 80
última: 100
80 55 90 75 100 
```

O número entre colchetes se chama **índice**. Ele conta **quantas casas pular** a partir do começo, por isso o primeiro é zero: pule nenhuma.

## Armadilha 1: ninguém confere o limite

```cpp leite.cpp
#include <print>

struct Jogo {
  int baterias[3] = {1, 2, 3};
  int placar = 500;
};

int main() {
  Jogo jogo;
  int i = 3;
  jogo.baterias[i] = 99;
  std::println("placar: {}", jogo.placar);
}
```

```bash
g++ -std=c++23 leite.cpp -o leite && ./leite
```

```text saída
placar: 99
```

Ninguém mexeu no placar. A casa 3 não existe, e no endereço onde ela estaria mora o `placar`, que foi atropelado. Nenhum aviso, nenhum erro. Isso se chama *buffer overflow*, "transbordar o espaço", e é a origem de muitas falhas de segurança da história.

Uma opção do compilador vigia os limites enquanto o programa roda:

```bash
g++ -std=c++23 -fsanitize=undefined leite.cpp -o leite && ./leite
```

```text saída
leite.cpp:11:18: runtime error: index 3 out of bounds for type 'int [3]'
```

Índice 3 fora dos limites de um `int [3]`, com a linha. Há [um artigo só sobre essas ferramentas](/conceitos/addresssanitizer-e-valgrind-em-cpp).

## Armadilha 2: esquece o próprio tamanho

Ao ser passado para uma função, o array do C vira **só o endereço da primeira casa**. O tamanho se perde no caminho:

```cpp perde.cpp
#include <print>

void contar(int lista[5]) {
  std::println("dentro: {} bytes", sizeof(lista));
}

int main() {
  int lista[5] = {1, 2, 3, 4, 5};
  std::println("fora: {} bytes", sizeof(lista));
  contar(lista);
}
```

```bash
g++ -std=c++23 -Wall -Wextra perde.cpp -o perde && ./perde
```

```text saída
perde.cpp: In function ‘void contar(int*)’:
perde.cpp:4:43: warning: ‘sizeof’ on array function parameter ‘lista’ will return size of ‘int*’ [-Wsizeof-array-argument]
    4 |   std::println("dentro: {} bytes", sizeof(lista));
      |                                          ~^~~~~~
perde.cpp:3:17: note: declared here
    3 | void contar(int lista[5]) {
      |             ~~~~^~~~~~~~
fora: 20 bytes
dentro: 8 bytes
```

Cinco `int` de 4 bytes são 20. Dentro da função sobraram 8, o tamanho de um endereço. O `[5]` escrito no parâmetro é **enfeite**: o compilador ignora. Essa transformação tem nome, *decay*. Por isso funções antigas sempre pedem o tamanho em um segundo parâmetro.

## Armadilha 3: não se copia nem se compara

```cpp iguais.cpp
int main() {
  int a[3] = {1, 2, 3};
  int b[3];
  b = a;
}
```

```bash
g++ -std=c++23 iguais.cpp -o iguais 2>&1 | grep error
```

```text saída
iguais.cpp:4:5: error: invalid array assignment
```

E `a == b` é pior, porque muitos compiladores aceitam com um aviso: compara os **endereços**, e não o conteúdo.

## A mesma cartela, sem as armadilhas

O **`std::array`** é um array de tamanho fixo com modos educados. Ocupa a mesma memória e tem a mesma velocidade:

```cpp certo.cpp
#include <array>
#include <print>

void contar(const std::array<int, 3>& lista) {
  std::println("são {}", lista.size());
}

int main() {
  std::array<int, 3> a{1, 2, 3};
  std::array<int, 3> b = a;
  std::println("iguais? {}", a == b);
  contar(a);
  std::println("{}", a.at(3));
}
```

```bash
g++ -std=c++23 -Wall -Wextra certo.cpp -o certo && ./certo
```

```text saída
terminate called after throwing an instance of 'std::out_of_range'
  what():  array::at: __n (which is 3) >= _Nm (which is 3)
```

O `.at(3)` confere o limite e interrompe o programa com uma mensagem, no lugar de estragar a memória calado. Os colchetes, `a[3]`, não prometem essa conferência.

```ramos
Quantos itens?
Sempre o mesmo número, como os 7 dias -> array, da biblioteca padrão
Muda enquanto o programa roda -> vector
Recebi um array de uma biblioteca em C -> span, que junta o endereço e o tamanho
```

> [!atencao] Não se descobre o tamanho pelo zero
>
> Com textos do C existe uma marca no fim, o `'\0'`. Com números, não há marca nenhuma. Uma função que recebe `int*` sem o tamanho **não tem como** saber onde parar.
