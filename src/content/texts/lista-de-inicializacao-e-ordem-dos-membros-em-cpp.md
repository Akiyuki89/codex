> [!definicao]
>
> A **lista de inicialização** é o trecho entre os dois-pontos e a chave do construtor: `Robo(int v) : vida_(v) { }`. Ela diz com que valor cada campo **nasce**. O que está dentro das chaves roda depois, com todos os campos já prontos.

> [!analogia] O eixo antes das rodas
>
> Na folha do carrinho há uma lista de peças: eixo, rodas, carroceria. O aprendiz monta **na ordem da folha**, sempre. Se alguém pedir por bilhete "ponha as rodas e depois o eixo", ele ignora a ordem do bilhete e segue a folha. É melhor assim: roda sem eixo não tem onde encaixar.

```animacao
eixo-antes-das-rodas-cpp
```

## Nascer certo ou trocar depois

```cpp duas.cpp
#include <print>

struct Peca {
  Peca() { std::println("  peça nasceu vazia"); }
  Peca(int n) { std::println("  peça nasceu com {}", n); }
  Peca& operator=(int n) {
    std::println("  peça trocada para {}", n);
    return *this;
  }
};

struct NoCorpo {
  Peca motor;
  NoCorpo() { motor = 7; }
};

struct NaLista {
  Peca motor;
  NaLista() : motor(7) {}
};

int main() {
  std::println("no corpo:");
  NoCorpo a;
  std::println("na lista:");
  NaLista b;
}
```

```bash
g++ -std=c++23 -Wall -Wextra duas.cpp -o duas && ./duas
```

```text saída
no corpo:
  peça nasceu vazia
  peça trocada para 7
na lista:
  peça nasceu com 7
```

`Peca` é um tipo que avisa o que acontece com ele. A linha com `operator=` é o que roda quando se usa o sinal `=`.

No corpo houve **dois** trabalhos: nascer vazia e depois ser trocada. Na lista houve um. Com um `int` a diferença não se nota; com uma lista de mil itens, sim.

## Quando só a lista serve

Alguns campos precisam de valor no instante em que nascem:

```cpp obrigatorio.cpp
#include <print>
#include <string>

struct Mundo {
  std::string nome;
};

class Inimigo {
public:
  Inimigo(Mundo& mundo, int id) : mundo_(mundo), id_(id) {}

  void mostrar() { std::println("inimigo {} em {}", id_, mundo_.nome); }

private:
  Mundo& mundo_;
  const int id_;
};

int main() {
  Mundo porao{"Porão"};
  Inimigo aspirador(porao, 7);
  aspirador.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra obrigatorio.cpp -o obrigatorio && ./obrigatorio
```

```text saída
inimigo 7 em Porão
```

| Campo | Por que precisa da lista |
| --- | --- |
| `const int id_` | Depois de nascer, não pode mais mudar |
| `Mundo& mundo_` | Uma referência nasce ligada a alguém |
| Tipo sem construtor vazio | Não tem como "nascer vazio" para ser trocado |

## A ordem que vale

Aqui o tamanho da vida máxima sai da força. Parece certo, mas leia a declaração:

```cpp ordem.cpp
#include <print>

class Chefe {
public:
  explicit Chefe(int forca) : forca_(forca), vida_(forca_ * 10) {}
  void mostrar() { std::println("força {}, vida {}", forca_, vida_); }

private:
  int vida_;
  int forca_;
};

int main() {
  Chefe aspirador(8);
  aspirador.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra -c ordem.cpp
```

```text saída
ordem.cpp:10:7: warning: ‘Chefe::forca_’ will be initialized after [-Wreorder]
ordem.cpp:9:7: warning:   ‘int Chefe::vida_’ [-Wreorder]
ordem.cpp:5:12: warning:   when initialized here [-Wreorder]
ordem.cpp:5:52: warning: member ‘Chefe::forca_’ is used uninitialized [-Wuninitialized]
ordem.cpp:5:52: warning: ‘*this.Chefe::forca_’ is used uninitialized [-Wuninitialized]
```

O compilador aponta dois problemas ligados. Na classe, `vida_` vem **primeiro**, então nasce primeiro, qualquer que seja a ordem da lista. Nesse momento `forca_` ainda não tem valor: a conta multiplica lixo por dez. O resultado é imprevisível, e por isso não há saída para mostrar aqui.

O conserto é escrever a classe na ordem em que as peças dependem umas das outras:

```cpp certo.cpp
#include <print>

class Chefe {
public:
  explicit Chefe(int forca) : forca_(forca), vida_(forca_ * 10) {}
  void mostrar() { std::println("força {}, vida {}", forca_, vida_); }

private:
  int forca_;
  int vida_;
};

int main() {
  Chefe aspirador(8);
  aspirador.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra certo.cpp -o certo && ./certo
```

```text saída
força 8, vida 80
```

Nenhum aviso. Outra saída é usar o **parâmetro** em vez do campo: `vida_(forca * 10)` funciona em qualquer ordem.

## Três lugares para dar valor

| Onde | Quando usar |
| --- | --- |
| Na declaração: `int vida_ = 100;` | O valor é o mesmo para todo mundo |
| Na lista: `: vida_(v)` | O valor chega de quem cria |
| No corpo | Sobra para conferir dados e avisar alguém |

Se a declaração e a lista derem valores, **vale a lista**.

> [!nao] Por que a linguagem ignora a ordem da lista
>
> Uma classe pode ter vários construtores, cada um com a sua lista, mas tem um destrutor só. Ele precisa desmontar na ordem inversa da montagem. Com uma ordem única, a da declaração, isso sempre dá certo.

> [!atencao] Não desligue o aviso
>
> O aviso "will be initialized after" parece birra de arrumação. Trate como erro: hoje a ordem trocada pode ser inofensiva, e na semana que vem um campo passa a depender do outro.
