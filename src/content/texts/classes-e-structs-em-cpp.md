> [!definicao]
>
> Uma **classe** é um tipo criado por você que guarda **dados** e as **funções** que cuidam desses dados. Cada exemplar feito a partir dela é um **objeto**. Em C++ existem duas palavras para criar esse tipo: `class` e `struct`.

> [!analogia] A carcaça do brinquedo
>
> O robô de corda do seu Tião tem uma **carcaça**. Do lado de fora ficam a chave de dar corda e o botão de parar. Por dentro, molas e engrenagens. A criança usa o que está do lado de fora. Se ela pudesse enfiar o dedo nas engrenagens, o robô durava uma tarde.

```animacao
carcaca-do-brinquedo-cpp
```

## Dados de um lado, funções do outro

Com uma [struct só de dados](/conceitos/struct-juntar-dados-que-andam-juntos-em-cpp), qualquer parte do programa mexe em qualquer campo:

```cpp solto.cpp
#include <print>

struct Robo {
  int vida = 100;
};

int main() {
  Robo faisca;
  faisca.vida -= 130;
  std::println("vida: {}", faisca.vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra solto.cpp -o solto && ./solto
```

```text saída
vida: -30
```

Vida negativa não faz sentido no jogo. A regra "a vida nunca passa de zero para baixo" precisa morar em algum lugar. Se ela ficar espalhada por vinte pontos do programa, um deles vai esquecer.

## A regra mora junto do dado

```cpp robo.cpp
#include <algorithm>
#include <print>

class Robo {
public:
  void levar_dano(int quanto) {
    vida_ = std::max(0, vida_ - quanto);
  }

  void mostrar() {
    std::println("vida: {}", vida_);
  }

private:
  int vida_ = 100;
};

int main() {
  Robo faisca;
  Robo reserva;

  faisca.levar_dano(130);
  faisca.mostrar();
  reserva.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra robo.cpp -o robo && ./robo
```

```text saída
vida: 0
vida: 100
```

- `levar_dano` e `mostrar` são **métodos**: funções que pertencem ao objeto. Dentro deles, `vida_` é a vida **daquele** robô.
- `public:` abre a parte de fora. `private:` abre a parte de dentro.
- `vida_` com um traço no fim é um costume, e não uma regra: ajuda a ver de longe que aquilo é interno.
- `std::max` devolve o maior dos dois números. Assim a vida para em zero.

Faísca levou o golpe e o robô reserva continuou inteiro. Cada objeto tem a **sua** cópia dos dados.

## E se alguém mexer por dentro?

```cpp teimoso.cpp
class Robo {
  int vida_ = 100;
};

int main() {
  Robo faisca;
  faisca.vida_ = 999;
}
```

```bash
g++ -std=c++23 teimoso.cpp -o teimoso
```

```text saída
teimoso.cpp:7:10: error: ‘int Robo::vida_’ is private within this context
```

O programa nem chega a existir. "is private within this context" quer dizer: daqui você não tem acesso a essa peça. Repare que ninguém escreveu `private`: em uma `class`, tudo é fechado até que se diga o contrário.

## class ou struct?

| | `struct` | `class` |
| --- | --- | --- |
| Membros, se você não disser nada | Abertos (`public`) | Fechados (`private`) |
| Herança, se você não disser nada | Aberta | Fechada |
| Pode ter métodos e construtores? | Sim | Sim |
| Velocidade e tamanho | Iguais | Iguais |

São a mesma máquina com a porta começando em posições diferentes. A escolha é um recado para quem lê:

```ramos
Existe alguma regra ligando os campos?
Não. Qualquer combinação de valores é válida, como x e y -> struct, com os campos abertos
Sim. Algum valor estragaria o objeto, como vida negativa -> class, com os campos fechados
```

## Método fora da classe

Em programas maiores, a classe mostra só a lista de métodos no arquivo `.h`, e o corpo fica no `.cpp`. O nome da classe vem na frente, com `::`:

```cpp separado.cpp
#include <print>

class Porta {
public:
  void alternar();
  void mostrar();

private:
  bool aberta_ = false;
};

void Porta::alternar() { aberta_ = !aberta_; }
void Porta::mostrar() { std::println("{}", aberta_ ? "aberta" : "fechada"); }

int main() {
  Porta saida;
  saida.alternar();
  saida.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra separado.cpp -o separado && ./separado
```

```text saída
aberta
```

`Porta::alternar` se lê "o `alternar` que é da `Porta`". A divisão entre os dois arquivos está em [Arquivos .h e .cpp](/conceitos/arquivos-h-e-cpp).

> [!atencao] O ponto e vírgula no fim
>
> A classe termina com `};`. Sem o `;`, o compilador reclama da **linha de baixo**, que está certa. Se um erro estranho aparecer logo depois de uma classe, olhe a última chave dela.
