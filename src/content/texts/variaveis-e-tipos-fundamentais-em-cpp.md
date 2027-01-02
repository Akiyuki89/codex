> [!definicao]
>
> Uma **variável** é um lugar na memória do computador com um **nome**, um **tipo** e um **valor**. O nome serve para você achar o lugar. O tipo diz o que pode ser guardado ali. O valor é o que está lá agora, e pode mudar.

> [!analogia] O gaveteiro de encaixes
>
> O gaveteiro do seu Tião tem gavetas de **formatos diferentes**: umas só aceitam parafusos, outras só réguas, outras só fichas de sim ou não. Cada gaveta tem uma **etiqueta** na frente. Você pode trocar os parafusos de dentro quantas vezes quiser, mas uma gaveta de parafusos **nunca vira** gaveta de réguas.

```animacao
gaveteiro-de-encaixes-cpp
```

## Criar e mudar

```cpp robo.cpp
#include <print>

int main() {
  int baterias = 3;
  double velocidade = 1.5;
  bool ligado = true;
  char nivel = 'B';

  baterias = baterias + 1;

  std::println("Baterias: {}", baterias);
  std::println("Velocidade: {}", velocidade);
  std::println("Ligado: {}", ligado);
  std::println("Nível: {}", nivel);
}
```

```bash
g++ -std=c++23 -Wall -Wextra robo.cpp -o robo && ./robo
```

```text saída
Baterias: 4
Velocidade: 1.5
Ligado: true
Nível: B
```

O tipo aparece **uma vez**, quando a variável nasce. Depois é só o nome.

O sinal `=` não quer dizer "é igual a". Quer dizer **"guarde"**: calcule o lado direito e ponha o resultado na gaveta do lado esquerdo. Por isso `baterias = baterias + 1` faz sentido: pegue o que há, some um, guarde de volta.

## Os quatro do começo

| Tipo | Guarda | Exemplo no jogo |
| --- | --- | --- |
| `int` | Números inteiros | Pontos, vidas, baterias |
| `double` | Números com vírgula, escritos com ponto | Posição, velocidade |
| `bool` | `true` (verdadeiro) ou `false` (falso) | Está no chão? Pegou a chave? |
| `char` | Uma letra ou símbolo, entre aspas simples | A tecla apertada |

Texto de verdade, como `"Faísca"`, usa `std::string`, que tem [um artigo só dela](/conceitos/primeiro-contato-com-string-em-cpp).

## O tipo é uma promessa

Guardar texto em uma gaveta de número é recusado antes de o programa existir:

```cpp troca.cpp
int main() {
  int baterias = 3;
  baterias = "três";
}
```

```bash
g++ -std=c++23 -Wall -Wextra troca.cpp -o troca
```

```text saída
troca.cpp: In function ‘int main()’:
troca.cpp:3:14: error: invalid conversion from ‘const char*’ to ‘int’ [-fpermissive]
    3 |   baterias = "três";
      |              ^~~~~~
      |              |
      |              const char*
```

Em linguagens como Python ou JavaScript isso seria aceito, e a surpresa viria mais tarde, com o jogo rodando.

## Gaveta sem valor tem lixo

Ao criar uma variável dentro de uma função sem dar valor, o C++ **não põe zero**. Fica o que já estava naquele pedaço de memória:

```cpp lixo.cpp
#include <print>

int main() {
  int pontos;
  int total = pontos + 10;
  std::println("{}", total);
}
```

```bash
g++ -std=c++23 -Wall -Wextra lixo.cpp -o lixo
```

```text saída
lixo.cpp: In function ‘int main()’:
lixo.cpp:5:22: warning: ‘pontos’ is used uninitialized [-Wuninitialized]
    5 |   int total = pontos + 10;
      |               ~~~~~~~^~~~
lixo.cpp:4:7: note: ‘pontos’ was declared here
    4 |   int pontos;
      |       ^~~~~~
```

O compilador avisou: `pontos` é usada sem ter recebido valor. O que apareceria na tela pode mudar a cada vez. Escreva `int pontos = 0;` e o problema acaba.

## Quanto espaço cada um ocupa

A memória é contada em **bytes**. O `sizeof` diz quantos bytes um tipo usa:

```cpp tamanho.cpp
#include <print>

int main() {
  std::println("char: {}  bool: {}", sizeof(char), sizeof(bool));
  std::println("int: {}  double: {}", sizeof(int), sizeof(double));
}
```

```bash
g++ -std=c++23 -Wall -Wextra tamanho.cpp -o tamanho && ./tamanho
```

```text saída
char: 1  bool: 1
int: 4  double: 8
```

Com mais bytes cabe um número maior ou mais preciso. Os detalhes estão em [Inteiros, tamanhos e estouro](/conceitos/inteiros-tamanhos-e-estouro-em-cpp).

> [!nao] Várias na mesma linha
>
> `int a = 1, b = 2;` funciona. Mesmo assim, prefira uma por linha: é mais claro de ler, e você pode comentar cada uma.

> [!atencao] Ponto, e não vírgula
>
> No código, meio se escreve `0.5`. Com vírgula, `double x = 0,5;` nem compila, porque a vírgula separa coisas no C++.
