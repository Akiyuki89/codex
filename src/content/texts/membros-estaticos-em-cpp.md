> [!definicao]
>
> Um membro **`static`** pertence **à classe**, e não a cada objeto. Mil inimigos têm mil vidas, mas dividem um único contador de inimigos. Ele existe mesmo quando não há nenhum objeto.

> [!analogia] O número de série
>
> Cada brinquedo que sai da oficina leva um **número de série** gravado embaixo: cada um tem o seu. Já o **carimbo que sabe qual é o próximo número** é um só, e fica na parede. Se cada brinquedo carregasse o próprio carimbo, todos teriam o número 1.

```animacao
numero-de-serie-cpp
```

## Um contador para todos

```cpp serie.cpp
#include <print>

class Inimigo {
public:
  Inimigo() : id_(proximo_++) { ++vivos_; }
  ~Inimigo() { --vivos_; }

  Inimigo(const Inimigo&) = delete;
  Inimigo& operator=(const Inimigo&) = delete;

  int id() const { return id_; }
  static int vivos() { return vivos_; }

private:
  int id_;
  inline static int proximo_ = 1;
  inline static int vivos_ = 0;
};

int main() {
  std::println("antes: {}", Inimigo::vivos());
  Inimigo a, b;
  {
    Inimigo c;
    std::println("ids {} {} {}, vivos: {}", a.id(), b.id(), c.id(), Inimigo::vivos());
  }
  std::println("depois: {}", Inimigo::vivos());
}
```

```bash
g++ -std=c++23 -Wall -Wextra serie.cpp -o serie && ./serie
```

```text saída
antes: 0
ids 1 2 3, vivos: 3
depois: 2
```

- `id_` é de cada um. `proximo_` e `vivos_` são da classe.
- `Inimigo::vivos()` se chama com o **nome da classe**, sem precisar de um objeto. A primeira linha foi impressa quando ainda não havia nenhum.
- `inline` permite declarar e dar o valor no mesmo lugar, mesmo dentro de um arquivo `.h`.
- As duas linhas com `= delete` proíbem copiar. Uma cópia nasceria com o id repetido e sem passar pelo contador.

## Método sem "eu"

Um método `static` não tem [this](/conceitos/o-ponteiro-this-e-metodos-encadeados-em-cpp). Se tentar usar um campo comum, ele não sabe de quem:

```cpp semeu.cpp
class Inimigo {
public:
  static int dobro() { return vida_ * 2; }

private:
  int vida_ = 10;
};

int main() { return Inimigo::dobro(); }
```

```bash
g++ -std=c++23 semeu.cpp -o semeu
```

```text saída
semeu.cpp:3:31: error: invalid use of member ‘Inimigo::vida_’ in static member function
```

A pergunta do compilador é justa: a vida de **qual** inimigo?

## Dois usos que valem a pena

**Constantes da classe.** O nome fica organizado e o valor é conhecido antes de o programa rodar:

```cpp limites.cpp
#include <print>

class Mochila {
public:
  static constexpr int limite = 20;

  static Mochila cheia() {
    Mochila m;
    m.itens_ = limite;
    return m;
  }

  int itens() const { return itens_; }

private:
  int itens_ = 0;
};

int main() {
  std::println("cabem {} itens", Mochila::limite);
  std::println("esta tem {}", Mochila::cheia().itens());
}
```

```bash
g++ -std=c++23 -Wall -Wextra limites.cpp -o limites && ./limites
```

```text saída
cabem 20 itens
esta tem 20
```

**Fábricas com nome.** `Mochila::cheia()` conta o que você vai receber. Um construtor não pode ter nome próprio; um método `static`, sim.

## Qual static é qual

A palavra tem três empregos em C++, e eles não se parecem:

| Onde aparece | O que quer dizer |
| --- | --- |
| Dentro da classe | Um só para todos os objetos |
| Dentro de uma função | A variável lembra o valor entre chamadas |
| Fora de tudo, em um `.cpp` | Só este arquivo enxerga |

Os dois últimos estão em [Variáveis static e funções inline](/conceitos/variaveis-static-e-funcoes-inline-em-cpp).

> [!nao] Código antigo
>
> Antes do C++17 não havia `inline static`. A classe declarava `static int vivos_;` e um único `.cpp` precisava repetir `int Inimigo::vivos_ = 0;`. Quem esquecia via o erro "undefined reference" na hora de ligar os arquivos. Se você encontrar esse par de linhas, é isso.

> [!atencao] É uma variável global disfarçada
>
> Um campo `static` que muda pode ser alterado por qualquer objeto, a qualquer hora, inclusive por dois núcleos ao mesmo tempo. Testes ficam dependentes da ordem. Um contador para curiosos tudo bem; a pontuação do jogo, não: ela deve morar em um objeto `Partida`, que você cria e recomeça quando quiser.
