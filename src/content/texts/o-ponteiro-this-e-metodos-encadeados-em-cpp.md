> [!definicao]
>
> Todo método recebe, sem você ver, o endereço do objeto que foi chamado. Esse endereço se chama **`this`** ("este"). É assim que um único método, escrito uma vez, sabe se está mexendo em Faísca ou em Pingo.

> [!analogia] A palavra "eu"
>
> Seu Tião ensinou a mesma frase a todos os aprendizes: "**eu** vou varrer". A frase é uma só. Quem é "eu" depende de **quem está falando**. Na boca da Nina, é a Nina; na do Beto, é o Beto. O `this` é o "eu" dos objetos.

```animacao
a-palavra-eu-cpp
```

## Ver o endereço

```cpp quem.cpp
#include <print>

class Robo {
public:
  bool sou_eu(const Robo& outro) const { return this == &outro; }
  void mover(int x) { this->x_ = x; }
  int onde() const { return x_; }

private:
  int x_ = 0;
};

int main() {
  Robo faisca, pingo;
  faisca.mover(5);
  std::println("faisca {}, pingo {}", faisca.onde(), pingo.onde());
  std::println("faisca é faisca? {}", faisca.sou_eu(faisca));
  std::println("faisca é pingo?  {}", faisca.sou_eu(pingo));
}
```

```bash
g++ -std=c++23 -Wall -Wextra quem.cpp -o quem && ./quem
```

```text saída
faisca 5, pingo 0
faisca é faisca? true
faisca é pingo?  false
```

- `this` é um [ponteiro](/conceitos/enderecos-de-memoria-em-cpp), por isso a seta: `this->x_`.
- `x_` sozinho quer dizer a mesma coisa. Escreva `this->` só quando houver dúvida.
- Comparar `this` com o endereço de outro objeto responde "sou eu mesmo?". Um robô que procura inimigos em volta usa isso para não mirar em si.

## Emendar chamadas

Se cada método devolver o próprio objeto, a próxima chamada pode vir grudada:

```cpp efeito.cpp
#include <print>
#include <string>

class Texto {
public:
  Texto& escrever(std::string t) { conteudo_ = t; return *this; }
  Texto& cor(std::string c) { cor_ = c; return *this; }
  Texto& tamanho(int t) { tamanho_ = t; return *this; }
  void desenhar() const { std::println("{} em {}, tamanho {}", conteudo_, cor_, tamanho_); }

private:
  std::string conteudo_;
  std::string cor_ = "branco";
  int tamanho_ = 20;
};

int main() {
  Texto aviso;
  aviso.escrever("Fim de jogo").cor("vermelho").tamanho(48).desenhar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra efeito.cpp -o efeito && ./efeito
```

```text saída
Fim de jogo em vermelho, tamanho 48
```

`*this` é "o objeto que está neste endereço", ou seja, eu mesmo. O `Texto&` no retorno diz que volta **o próprio**, e não uma cópia. Cada chamada entrega o objeto para a seguinte:

**A linha lida da esquerda para a direita**

```fluxo
aviso.escrever(...) | Muda o texto e devolve o aviso
.cor(...) | Muda a cor do mesmo aviso e devolve
.tamanho(...) | Muda o tamanho do mesmo aviso e devolve
.desenhar() | Desenha e não devolve nada: acabou a corrente
```

Classes inteiras montadas assim estão em [Interfaces fluentes e Builder](/conceitos/interfaces-fluentes-e-builder-em-cpp).

## O & que faz falta

```cpp copia.cpp
#include <print>

class Contador {
public:
  Contador somar(int n) { total_ += n; return *this; }
  int total() const { return total_; }

private:
  int total_ = 0;
};

int main() {
  Contador pontos;
  pontos.somar(10).somar(5).somar(1);
  std::println("total: {}", pontos.total());
}
```

```bash
g++ -std=c++23 -Wall -Wextra copia.cpp -o copia && ./copia
```

```text saída
total: 10
```

Era para dar 16. O retorno é `Contador`, sem `&`: o primeiro `somar` mexe no original e devolve uma **cópia**. Os outros dois somam em cópias que vão para o lixo. Nenhum aviso aparece. Trocar por `Contador&` resolve.

## O "eu" por escrito

O C++23 permite declarar o objeto como um parâmetro comum, com a palavra `this` na frente do tipo:

```cpp explicito.cpp
#include <print>

class Robo {
public:
  Robo& andar(this Robo& eu, int passos) {
    eu.x_ += passos;
    return eu;
  }
  int onde(this const Robo& eu) { return eu.x_; }

private:
  int x_ = 0;
};

int main() {
  Robo faisca;
  std::println("{}", faisca.andar(3).andar(4).onde());
}
```

```bash
g++ -std=c++23 -Wall -Wextra explicito.cpp -o explicito && ./explicito
```

```text saída
7
```

Quem chama não nota diferença. Dentro do método, o objeto tem nome (`eu`, aqui) e tipo à vista. Para métodos comuns, a forma antiga continua sendo a mais usada. Esta brilha em [templates](/conceitos/templates-de-funcao-e-de-classe-em-cpp) e em funções que se chamam de novo, e é conhecida em inglês como *deducing this*.

> [!atencao] Não guarde o this de quem vai embora
>
> Anotar o `this` em uma lista ("me avise quando algo acontecer") é comum em jogos. Se o objeto morrer sem riscar o nome da lista, sobra um [ponteiro pendurado](/conceitos/nullptr-e-ponteiro-pendurado-em-cpp). Quem se inscreve no construtor precisa se retirar no destrutor.
