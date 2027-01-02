> [!definicao]
>
> **`friend`** ("amigo") é uma linha dentro da classe que dá o nome de alguém de fora e diz: **este pode entrar**. A função ou classe citada passa a enxergar o que é `private`.

> [!analogia] A vizinha com a chave
>
> Seu Tião viaja e alguém precisa regar as plantas **dentro** da oficina. Ele não deixa a porta aberta para a rua inteira. Faz **uma cópia da chave** e entrega à dona Célia, pelo nome. A filha dela não ganhou chave. E a chave da casa da dona Célia continua só com ela.

```animacao
vizinha-com-a-chave-cpp
```

## O caso mais comum

Você quer escrever `a + b` com a sua classe. O `+` recebe dois objetos e não pertence a nenhum deles, então fica melhor fora da classe. Só que ele precisa ler a parte privada:

```cpp pontos.cpp
#include <print>

class Pontos {
public:
  explicit Pontos(int v) : valor_(v) {}
  int valor() const { return valor_; }

  friend Pontos operator+(const Pontos& a, const Pontos& b) {
    return Pontos(a.valor_ + b.valor_);
  }

private:
  int valor_;
};

int main() {
  Pontos fase1(120), fase2(80);
  Pontos total = fase1 + fase2;
  std::println("{}", total.valor());
}
```

```bash
g++ -std=c++23 -Wall -Wextra pontos.cpp -o pontos && ./pontos
```

```text saída
200
```

A função está escrita dentro da classe por comodidade, mas **não é um método**: não tem `this`, recebe os dois lados como parâmetros. Esse formato se chama *hidden friend* ("amigo escondido"), e é o jeito recomendado de criar operadores. Mais exemplos em [Sobrecarga de operadores](/conceitos/sobrecarga-de-operadores-em-cpp).

Aqui o `friend` era até dispensável, porque existe o método público `valor()`. Quando a classe já mostra o que a função precisa, prefira o caminho público.

## Uma classe ajudante

Outro uso honesto: duas classes que nasceram para trabalhar juntas. Só a fábrica pode criar um bilhete numerado:

```cpp bilhete.cpp
#include <print>

class Bilhete {
public:
  int numero() const { return numero_; }

private:
  friend class Bilheteria;
  explicit Bilhete(int n) : numero_(n) {}
  int numero_;
};

class Bilheteria {
public:
  Bilhete emitir() { return Bilhete(++ultimo_); }

private:
  int ultimo_ = 0;
};

int main() {
  Bilheteria caixa;
  caixa.emitir();
  std::println("bilhete {}", caixa.emitir().numero());
}
```

```bash
g++ -std=c++23 -Wall -Wextra bilhete.cpp -o bilhete && ./bilhete
```

```text saída
bilhete 2
```

O construtor é privado. Fora da bilheteria, ninguém consegue inventar um número:

```cpp falso.cpp
class Bilhete {
  friend class Bilheteria;
  explicit Bilhete(int n) : numero_(n) {}
  int numero_;
};

int main() {
  Bilhete falso(1);
}
```

```bash
g++ -std=c++23 falso.cpp -o falso
```

```text saída
falso.cpp:8:18: error: ‘Bilhete::Bilhete(int)’ is private within this context
```

## As regras da amizade

| Pergunta | Resposta |
| --- | --- |
| Posso me declarar amigo de uma classe alheia? | Não. Só a própria classe dá a chave |
| Se A é amiga de B, B é amiga de A? | Não |
| Amigo de amigo entra? | Não |
| A classe filha herda os amigos da mãe? | Não |
| O amigo vê só um campo? | Não. Ele vê tudo o que é privado |

A última linha é o preço. Quem ganha a chave entra na casa inteira.

## Antes de usar

```ramos
Por que alguém de fora precisa do dado privado?
Para somar, comparar ou imprimir -> friend em um operador é normal
Para ler um valor inofensivo -> Crie um método const e pronto
Para mudar um campo sem passar pela regra -> A regra está no lugar errado: crie uma ação
Para testar um detalhe interno -> Teste pelo que é público, ou separe esse detalhe em outra classe
```

> [!nao] friend quebra o encapsulamento?
>
> Menos do que um setter público. O `friend` abre a porta para **um nome**, escrito na própria classe, onde todos podem ver. O setter abre para o programa inteiro.

> [!atencao] Amizade vira dependência
>
> Quem é amigo conhece as gavetas pelo nome. Se você renomear um campo privado, o amigo quebra junto. Com um ou dois, tudo bem. Com dez, mudar qualquer coisa na classe vira reforma na rua toda.
