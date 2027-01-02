> [!definicao]
>
> O operador **`<=>`** compara dois valores e devolve **uma de três respostas**: o primeiro é menor, são iguais ou o primeiro é maior. O apelido veio do desenho, que lembra uma nave de jogo antigo. A partir dele o compilador monta `<`, `<=`, `>` e `>=`.

> [!analogia] A balança de dois pratos
>
> Para comparar dois sacos de pregos, seu Tião não faz quatro perguntas ("é mais leve? é mais leve ou igual?..."). Ele põe um em cada **prato** e olha **uma vez**: desceu para cá, desceu para lá ou ficou parado. Todas as outras perguntas se respondem com essa olhada.

```animacao
balanca-de-dois-pratos-cpp
```

## Uma linha, seis sinais

```cpp versao.cpp
#include <compare>
#include <print>

struct Versao {
  int maior = 0;
  int menor = 0;
  int correcao = 0;

  auto operator<=>(const Versao&) const = default;
};

int main() {
  Versao salvo{1, 4, 9}, jogo{1, 5, 0};

  std::println("salvo < jogo:  {}", salvo < jogo);
  std::println("salvo >= jogo: {}", salvo >= jogo);
  std::println("salvo == jogo: {}", salvo == jogo);
  if (salvo < jogo) std::println("este jogo salvo é de uma versão anterior");
}
```

```bash
g++ -std=c++23 -Wall -Wextra versao.cpp -o versao && ./versao
```

```text saída
salvo < jogo:  true
salvo >= jogo: false
salvo == jogo: false
este jogo salvo é de uma versão anterior
```

O `= default` compara campo por campo, **na ordem em que foram escritos**, e para na primeira diferença. Os dois `maior` são 1. No `menor`, 4 vem antes de 5, e a resposta já saiu: o 9 nem foi olhado. É como achar palavra no dicionário.

Isso tem uma consequência: mudar a ordem dos campos na `struct` muda o resultado das comparações.

## Uma ordem só sua

No placar, vale primeiro a **maior** pontuação e, no empate, o **menor** tempo. O `default` não sabe disso, então a conta é escrita à mão:

```cpp recorde.cpp
#include <algorithm>
#include <compare>
#include <print>
#include <string>
#include <vector>

struct Recorde {
  std::string nome;
  int pontos;
  int segundos;

  std::strong_ordering operator<=>(const Recorde& o) const {
    if (auto c = o.pontos <=> pontos; c != 0) return c;
    if (auto c = segundos <=> o.segundos; c != 0) return c;
    return nome <=> o.nome;
  }
  bool operator==(const Recorde&) const = default;
};

int main() {
  std::vector<Recorde> placar{
      {"Nina", 300, 95}, {"Beto", 500, 120}, {"Caio", 500, 80}, {"Duda", 300, 95}};

  std::ranges::sort(placar);
  for (const auto& r : placar) std::println("{} {} {}s", r.nome, r.pontos, r.segundos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra recorde.cpp -o recorde && ./recorde
```

```text saída
Caio 500 80s
Beto 500 120s
Duda 300 95s
Nina 300 95s
```

- `o.pontos <=> pontos` está com os lados **trocados**: é assim que se pede do maior para o menor.
- `c != 0` quer dizer "houve diferença". A resposta se compara com zero: negativa é menor, positiva é maior.
- Caio passou Beto pelo tempo. Nina e Duda empataram em tudo, e o nome desempatou.

Com isso pronto, `std::ranges::sort` já sabe ordenar. Ele está em [Ordenar e buscar](/conceitos/ordenar-e-buscar-com-algoritmos-em-cpp).

Repare na linha do `operator==`. Quando o `<=>` é escrito à mão, o `==` **não** vem junto. Os autores da linguagem decidiram assim porque saber se dois textos são iguais é bem mais rápido do que saber qual vem antes: tamanhos diferentes já bastam para o "não".

## As três respostas, e a quarta

```cpp respostas.cpp
#include <compare>
#include <limits>
#include <print>

void dizer(std::partial_ordering r) {
  if (r < 0) std::println("menor");
  else if (r > 0) std::println("maior");
  else if (r == 0) std::println("igual");
  else std::println("não dá para comparar");
}

int main() {
  double estranho = std::numeric_limits<double>::quiet_NaN();
  dizer(3 <=> 7);
  dizer(2.5 <=> 2.5);
  dizer(9 <=> 1);
  dizer(1.0 <=> estranho);
}
```

```bash
g++ -std=c++23 -Wall -Wextra respostas.cpp -o respostas && ./respostas
```

```text saída
menor
igual
maior
não dá para comparar
```

`NaN` ("não é um número") é o resultado de contas sem resposta, como zero dividido por zero. Ele não é maior, nem menor, nem igual a nada. Por isso há tipos diferentes de resposta:

| Tipo | Quando aparece |
| --- | --- |
| `std::strong_ordering` | Inteiros e textos: iguais são iguais mesmo |
| `std::weak_ordering` | Empate sem serem idênticos, como "Ana" e "ANA" em uma ordem que ignora maiúsculas |
| `std::partial_ordering` | Números com vírgula: pode não haver resposta |

Com `auto` no lugar do tipo e `= default`, o compilador escolhe. Uma struct com `double` dentro recebe `partial_ordering`.

> [!nao] Precisa de todos?
>
> Para saber apenas se dois objetos são iguais, escreva só `bool operator==(const T&) const = default;`. Uma posição no mapa tem igualdade, mas "esta posição é menor do que aquela" não significa nada.

> [!atencao] Campos que não deviam contar
>
> O `= default` compara **tudo**, inclusive o campo `horario_em_que_abri_a_tela`. Se dois recordes iguais saem diferentes, procure um campo que não faz parte da identidade deles.
