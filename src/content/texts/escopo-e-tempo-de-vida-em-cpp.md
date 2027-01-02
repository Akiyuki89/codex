> [!definicao]
>
> **Escopo** é o pedaço do código onde um nome pode ser usado. **Tempo de vida** é o período em que o valor existe na memória. Para variáveis comuns, os dois andam juntos: nascem na linha em que são criadas e terminam na **chave que fecha** o bloco, `}`.

> [!analogia] O quadro da sala de aula
>
> A professora escreve no **quadro da sala 3**. Quem está na sala lê. Quem está no corredor não vê nada. Quando a turma sai, **alguém apaga o quadro**, sempre, sem precisar pedir. O que deve ser visto pela escola inteira fica no **mural da entrada**, e por isso mesmo qualquer um rabisca nele.

```animacao
quadro-da-sala-de-aula-cpp
```

## As chaves são as paredes

```cpp sala.cpp
#include <print>

int main() {
  int baterias = 3;

  {
    int bonus = 10;
    baterias = baterias + bonus;
  }

  std::println("{}", baterias);
}
```

```bash
g++ -std=c++23 -Wall -Wextra sala.cpp -o sala && ./sala
```

```text saída
13
```

De dentro se enxerga o que está fora: `baterias` foi usada no bloco interno. O contrário não vale:

```cpp corredor.cpp
#include <print>

int main() {
  {
    int bonus = 10;
  }
  std::println("{}", bonus);
}
```

```bash
g++ -std=c++23 corredor.cpp -o corredor 2>&1 | grep error
```

```text saída
corredor.cpp:7:22: error: ‘bonus’ was not declared in this scope
```

"Não foi declarada neste escopo." As chaves de um `if`, de um laço e de uma função funcionam do mesmo jeito.

## A limpeza é automática e em ordem

Este tipo avisa quando nasce e quando é destruído. Não se preocupe com a escrita dele agora; olhe a **ordem** da saída:

```cpp ordem.cpp
#include <print>
#include <string>

struct Luz {
  std::string nome;
  Luz(std::string n) : nome(n) { std::println("acende {}", nome); }
  ~Luz() { std::println("apaga {}", nome); }
};

int main() {
  Luz a("bancada");
  {
    Luz b("lupa");
    Luz c("serra");
    std::println("-- fim do bloco --");
  }
  std::println("-- fim da main --");
}
```

```bash
g++ -std=c++23 -Wall -Wextra ordem.cpp -o ordem && ./ordem
```

```text saída
acende bancada
acende lupa
acende serra
-- fim do bloco --
apaga serra
apaga lupa
-- fim da main --
apaga bancada
```

O último a nascer é o primeiro a sair, como pratos empilhados. Essa certeza é uma das melhores partes do C++: arquivos se fecham e memória se devolve nesse momento. A ideia tem nome, [RAII](/conceitos/raii-em-cpp).

## O nome que esconde outro

```cpp esconde.cpp
#include <print>

int main() {
  int vida = 100;
  if (vida > 0) {
    int vida = 50;
    vida = vida - 10;
  }
  std::println("{}", vida);
}
```

```bash
g++ -std=c++23 -Wshadow esconde.cpp -o esconde && ./esconde
```

```text saída
esconde.cpp: In function ‘int main()’:
esconde.cpp:6:9: warning: declaration of ‘vida’ shadows a previous local [-Wshadow]
    6 |     int vida = 50;
      |         ^~~~
esconde.cpp:4:7: note: shadowed declaration is here
    4 |   int vida = 100;
      |       ^~~~
100
```

O `int` de dentro criou **outra** variável com o mesmo nome. A de fora continuou com 100. Era para ser `vida = 50;`, sem o `int`. O `-Wshadow` mostra o engano.

## Crie a variável no lugar mais apertado

O `for` e o `if` deixam criar uma variável que só existe ali:

```cpp apertado.cpp
#include <print>

int main() {
  for (int i = 0; i < 2; ++i) std::println("volta {}", i);

  if (int sobra = 17 % 5; sobra > 0) {
    std::println("sobram {}", sobra);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra apertado.cpp -o apertado && ./apertado
```

```text saída
volta 0
volta 1
sobram 2
```

Nem `i` nem `sobra` existem depois. Quanto menor a sala, menos gente para conferir.

## Os três endereços de uma variável

| Onde foi criada | Quem enxerga | Quando some |
| --- | --- | --- |
| Dentro de `{ }` (local) | O próprio bloco | Na chave que fecha |
| Parâmetro de função | A função | Quando a função termina |
| Fora de tudo (global) | O arquivo inteiro, daquela linha em diante | No fim do programa |

> [!atencao] Variável global é mural de entrada
>
> Qualquer função pode mudar uma global, e quando o valor aparece errado você precisa suspeitar de todas. Constantes globais, com `constexpr`, não têm esse problema. Para o resto, passe o valor como [parâmetro](/conceitos/funcoes-parametros-e-retorno-em-cpp).
