> [!definicao]
>
> Ao chamar uma função, você decide **como** entregar cada valor: uma **cópia** dele, o **próprio original**, ou o original **só para leitura**. No C++ isso se escreve no parâmetro: `int n`, `int& n` ou `const int& n`.

> [!analogia] O desenho do carrinho
>
> Você precisa mostrar um desenho a alguém. Dá para entregar uma **xerox**: a pessoa rabisca à vontade e o seu fica limpo. Dá para entregar **o original**: o que ela riscar, está riscado. Ou dá para pôr o original **atrás de um vidro**: ela vê tudo, sem gastar xerox, e a caneta não alcança.

```animacao
desenho-xerox-original-vidro-cpp
```

## As três entregas

```cpp entregas.cpp
#include <print>

void porValor(int vida) { vida = 0; }
void porReferencia(int& vida) { vida = 0; }
void soLer(const int& vida) { std::println("  li {}", vida); }

int main() {
  int vida = 100;

  porValor(vida);
  std::println("depois da xerox: {}", vida);

  soLer(vida);
  std::println("depois do vidro: {}", vida);

  porReferencia(vida);
  std::println("depois do original: {}", vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra entregas.cpp -o entregas && ./entregas
```

```text saída
entregas.cpp: In function ‘void porValor(int)’:
entregas.cpp:3:19: warning: parameter ‘vida’ set but not used [-Wunused-but-set-parameter]
    3 | void porValor(int vida) { vida = 0; }
      |               ~~~~^~~~
depois da xerox: 100
  li 100
depois do vidro: 100
depois do original: 0
```

O aviso do começo é o compilador notando o mesmo que você: `porValor` mudou a cópia dela e ninguém usou o resultado.

O conceito de referência, com ponteiros ao lado, está em [Referências e ponteiros](/conceitos/referencias-e-ponteiros). Aqui o assunto é **qual escolher em cada parâmetro**.

## Tentar riscar o vidro

```cpp vidro.cpp
void curar(const int& vida) {
  vida = 100;
}

int main() {}
```

```bash
g++ -std=c++23 vidro.cpp -o vidro 2>&1 | grep error
```

```text saída
vidro.cpp:2:8: error: assignment of read-only reference ‘vida’
```

O `const` é uma promessa da função, e o compilador cobra.

## Quanto custa a xerox

Copiar um número é instantâneo. Copiar uma lista com um milhão de números é copiar um milhão de números. Este tipo avisa cada vez que é copiado:

```cpp custo.cpp
#include <print>

struct Mapa {
  Mapa() = default;
  Mapa(const Mapa&) { std::println("  (copiou o mapa inteiro)"); }
};

void desenharCopiando(Mapa) { std::println("  desenhou"); }
void desenharOlhando(const Mapa&) { std::println("  desenhou"); }

int main() {
  Mapa fase;
  std::println("por valor:");
  desenharCopiando(fase);
  std::println("por const &:");
  desenharOlhando(fase);
}
```

```bash
g++ -std=c++23 -Wall -Wextra custo.cpp -o custo && ./custo
```

```text saída
por valor:
  (copiou o mapa inteiro)
  desenhou
por const &:
  desenhou
```

Em um jogo que desenha 60 vezes por segundo, um `const &` esquecido vira 60 cópias do mapa por segundo.

## A tabela para consultar

| A função vai… | Tipo pequeno (`int`, `double`, `bool`, `char`) | Tipo grande (`std::string`, `std::vector`, structs) |
| --- | --- | --- |
| Só ler | `int n` | `const Mapa& m` |
| Mudar o original | `int& n` | `Mapa& m` |
| Mexer em uma cópia própria | `int n` | `Mapa m` |

"Por que não usar `const int&` em tudo?" Para um `int` não há ganho: levar o endereço custa o mesmo que levar o número, e depois ainda é preciso ir buscá-lo.

## Devolver em vez de alterar

Compare as duas chamadas:

```cpp estilo.cpp
#include <print>

void aplicarDano(int& vida, int dano) { vida -= dano; }
int vidaDepoisDoDano(int vida, int dano) { return vida - dano; }

int main() {
  int vida = 100;
  aplicarDano(vida, 30);
  vida = vidaDepoisDoDano(vida, 30);
  std::println("{}", vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra estilo.cpp -o estilo && ./estilo
```

```text saída
40
```

Na segunda, quem lê a `main` **vê** que `vida` muda, porque há um `=`. Na primeira, só abrindo a função. Quando der, prefira devolver. Deixe o `&` para quando o objeto é grande e a mudança é o próprio assunto, como `embaralhar(cartas)`.

## Uma referência não aceita qualquer coisa

Uma `int&` precisa de uma variável de verdade para apontar. `aplicarDano(100, 30)` não compila: não existe "a variável 100" para alterar. Já `const int&` aceita o 100, porque só vai ler.

> [!nao] E os ponteiros?
>
> Passar um ponteiro, `Robo*`, também evita a cópia, e permite dizer "nenhum" com `nullptr`. Use quando **pode não haver** objeto. Se ele existe sempre, a referência é melhor.

> [!atencao] Nunca devolva referência a uma variável local
>
> A variável some quando a função termina, e a referência fica apontando para um quadro já apagado. O compilador avisa com `-Wall`. Devolva por valor: o C++ [evita a cópia](/conceitos/elisao-de-copia-e-retorno-de-objetos-em-cpp) na maioria dos casos.
