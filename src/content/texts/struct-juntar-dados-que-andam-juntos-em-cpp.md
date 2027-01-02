> [!definicao]
>
> Uma **`struct`** junta vários valores em **um tipo novo**, criado por você. Cada valor lá dentro é um **campo**, com nome e tipo. Nome, vida e posição deixam de ser três variáveis soltas e viram um `Robo`.

> [!analogia] A ficha da encomenda
>
> Cada encomenda da oficina tem nome do cliente, brinquedo e prazo. No começo seu Tião anotava em **três cadernos**: um de nomes, um de brinquedos, um de prazos. Bastou uma folha sair do lugar para o cavalinho ir para a casa errada. Agora há **uma ficha por encomenda**, com os três campos impressos. Ela passa de mão em mão inteira.

```animacao
ficha-da-encomenda-cpp
```

## Antes e depois

Com variáveis soltas, dois inimigos já são um problema:

```text variáveis soltas
std::string nome1, nome2;
int vida1, vida2;
double x1, x2;
```

Com uma ficha:

```cpp ficha.cpp
#include <print>
#include <string>

struct Robo {
  std::string nome;
  int vida = 100;
  double x = 0.0;
};

int main() {
  Robo faisca{"Faísca", 80, 2.5};
  Robo reserva{"Pingo"};

  faisca.vida -= 30;
  faisca.x += 1.0;

  std::println("{}: vida {}, x {}", faisca.nome, faisca.vida, faisca.x);
  std::println("{}: vida {}, x {}", reserva.nome, reserva.vida, reserva.x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ficha.cpp -o ficha && ./ficha
```

```text saída
Faísca: vida 50, x 3.5
Pingo: vida 100, x 0
```

- A `struct` é o **modelo** da ficha em branco. Ela termina com `;` depois da chave.
- `faisca` e `reserva` são fichas preenchidas, chamadas **objetos**.
- O **ponto** abre um campo: `faisca.vida`.
- Campo que você não preencheu fica com o valor inicial do modelo.

## Preencher pelo nome

Chaves com valores em ordem ficam ilegíveis depois do terceiro campo. Dá para dizer os nomes:

```cpp nomes.cpp
#include <print>

struct Inimigo {
  int vida = 10;
  double velocidade = 1.0;
  bool voa = false;
};

int main() {
  Inimigo mosca{.vida = 1, .voa = true};
  std::println("{} {} {}", mosca.vida, mosca.velocidade, mosca.voa);
}
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
1 1 true
```

Os campos precisam aparecer na mesma ordem do modelo, e os que faltam usam o padrão.

## Ficha dentro de ficha

```cpp dentro.cpp
#include <print>
#include <string>

struct Posicao {
  double x = 0;
  double y = 0;
};

struct Robo {
  std::string nome;
  Posicao onde;
};

void andar(Robo& r, double passo) { r.onde.x += passo; }

int main() {
  Robo a{"Faísca", {1, 2}};
  Robo b = a;
  andar(b, 10);
  std::println("a em {}, b em {}", a.onde.x, b.onde.x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra dentro.cpp -o dentro && ./dentro
```

```text saída
a em 1, b em 11
```

Duas coisas para notar. `b = a` copiou a ficha **inteira**, e mexer em uma não mexe na outra. E a função recebeu `Robo&`, com `&`, para alterar o original; veja [Parâmetros](/conceitos/parametros-por-valor-e-por-referencia-em-cpp).

## Comparar duas fichas

De fábrica, `a == b` não compila para tipos seus. Uma linha liga a comparação campo a campo:

```cpp iguais.cpp
#include <print>

struct Posicao {
  int x = 0;
  int y = 0;
  bool operator==(const Posicao&) const = default;
};

int main() {
  Posicao robo{3, 4};
  Posicao bateria{3, 4};
  if (robo == bateria) std::println("pegou a bateria!");
}
```

```bash
g++ -std=c++23 -Wall -Wextra iguais.cpp -o iguais && ./iguais
```

```text saída
pegou a bateria!
```

O `= default` diz ao compilador: "faça do jeito óbvio". Os detalhes estão em [Comparar com o operador nave espacial](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp).

## Ponto ou seta

Se você tem a ficha na mão, usa o ponto. Se tem só o **endereço** dela, um [ponteiro](/conceitos/referencias-e-ponteiros), usa a seta:

| Você tem | Escreve |
| --- | --- |
| `Robo r` ou `Robo& r` | `r.vida` |
| `Robo* p` | `p->vida` |

`p->vida` é um atalho para `(*p).vida`.

## O que merece virar struct

- Dados que aparecem **sempre juntos**: x e y, hora e minuto.
- Uma função que pede cinco parâmetros.
- Listas paralelas, como `nomes[i]` e `vidas[i]`: troque por uma lista de fichas.

> [!nao] struct e class
>
> As duas criam tipos. A única diferença técnica é que na `struct` tudo começa aberto, e na `class` começa fechado. O costume é usar `struct` para dados e `class` quando há regras a proteger, assunto do [módulo de objetos](/conceitos/classes-e-structs-em-cpp).

> [!atencao] Campos sem valor inicial
>
> `struct Robo { int vida; };` seguido de `Robo r;` deixa **lixo** em `vida`, como qualquer variável local. Escreva `int vida = 100;` no modelo e o problema some em todos os lugares de uma vez.
