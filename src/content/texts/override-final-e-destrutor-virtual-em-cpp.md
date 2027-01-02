> [!definicao]
>
> **`override`** diz "estou trocando uma função da base", e o compilador confere. **`final`** diz "daqui para baixo ninguém troca mais". O **destrutor virtual** garante que, ao apagar um objeto pelo ponteiro da base, a filha seja desmontada inteira.

> [!analogia] A peça de reposição
>
> Chega um pedido de peça nova para o trem. Se ele traz o **número da peça original**, o almoxarife confere: "esse número não existe no trem, o senhor errou um dígito". Sem o número, ele embrulha o que foi pedido e manda. A peça não encaixa em nada, e o trem continua com a velha.

```animacao
peca-de-reposicao-cpp
```

## O erro que ninguém vê

Uma letra está errada na função da filha. Procure antes de rodar:

```cpp calado.cpp
#include <print>

struct Inimigo {
  virtual ~Inimigo() = default;
  virtual void atualizar() { std::println("fica parado"); }
};

struct Drone : Inimigo {
  void atualisar() { std::println("voa"); }
};

int main() {
  Drone d;
  Inimigo& quem = d;
  quem.atualizar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra calado.cpp -o calado && ./calado
```

```text saída
fica parado
```

`atualisar`, com s. Para o C++ não há erro nenhum: o drone ganhou uma função **nova**, e a da base continuou valendo. Nem `-Wall -Wextra` reclamaram.

Há um engano ainda mais discreto: esquecer um `const` ou trocar o tipo de um parâmetro. O nome está certo e a função é outra. Veja com a palavra que pede conferência:

```cpp conferido.cpp
struct Inimigo {
  virtual ~Inimigo() = default;
  virtual void agir() const {}
};

struct Drone : Inimigo {
  void agir() override {}
};

int main() {}
```

```bash
g++ -std=c++23 conferido.cpp -o conferido
```

```text saída
conferido.cpp:7:8: error: ‘void Drone::agir()’ marked ‘override’, but does not override
```

"Marcado com override, mas não troca nada": na base, `agir` termina com `const`, e na filha, não. O erro que levaria uma tarde virou uma linha.

## O destrutor que não roda

```cpp vaza.cpp
#include <memory>
#include <print>

struct Base {
  ~Base() { std::println("base desfeita"); }
};

struct Som : Base {
  ~Som() { std::println("som desligado"); }
};

int main() {
  std::unique_ptr<Base> p = std::make_unique<Som>();
}
```

```bash
g++ -std=c++23 -Wall -Wextra vaza.cpp -o vaza && ./vaza
```

```text saída
base desfeita
```

O "som desligado" não apareceu. O `unique_ptr<Base>` apaga pelo tipo que conhece, `Base`, e a parte `Som` ficou ligada. Pela regra da linguagem isso é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp): aqui "só" faltou uma linha, em outro programa pode cair.

Uma palavra resolve:

```cpp inteiro.cpp
#include <memory>
#include <print>

struct Base {
  virtual ~Base() { std::println("base desfeita"); }
};

struct Som : Base {
  ~Som() override { std::println("som desligado"); }
};

int main() {
  std::unique_ptr<Base> p = std::make_unique<Som>();
}
```

```bash
g++ -std=c++23 -Wall -Wextra inteiro.cpp -o inteiro && ./inteiro
```

```text saída
som desligado
base desfeita
```

```ramos
Alguém vai herdar desta classe?
Sim, e os objetos serão guardados pelo ponteiro da base -> virtual ~Base() = default
Sim, mas nunca serão apagados pela base -> Destrutor protected, sem virtual
Não -> Nada. Se quiser deixar claro, marque a classe com final
```

## Fechar a porta com final

```cpp fim.cpp
struct Inimigo {
  virtual ~Inimigo() = default;
  virtual void agir() {}
};

struct Chefe final : Inimigo {
  void agir() override {}
};

struct ChefeSecreto : Chefe {};

int main() {}
```

```bash
g++ -std=c++23 fim.cpp -o fim
```

```text saída
fim.cpp:10:8: error: cannot derive from ‘final’ base ‘Chefe’ in derived type ‘ChefeSecreto’
```

`final` também cabe em uma função só: `void agir() final;`. Use em classes que não foram pensadas para ter filhas. De brinde, o compilador consegue [encurtar a chamada](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp).

## O que escrever em cada andar

| Lugar | Escreva |
| --- | --- |
| Função na base | `virtual void agir();` |
| Função na filha | `void agir() override;` |
| Destrutor da base | `virtual ~Base() = default;` |
| Destrutor da filha | Nada, quase sempre |

## Avisos que ajudam

`-Wall` não cobra nada disso. Há dois avisos que cobram:

```bash
g++ -std=c++23 -Wsuggest-override -Wnon-virtual-dtor -c calado.cpp vaza.cpp
```

```text saída
0
```

O número é a quantidade de avisos nos dois arquivos problemáticos desta página: **zero**. Eles não são mágicos. O primeiro só fala quando a função **de fato** troca a da base e esqueceu a palavra, e `atualisar` não troca nada; o segundo, só quando a classe já tem outra função virtual. Nenhum substitui o hábito de escrever `override` sempre.

> [!atencao] virtual em tudo?
>
> Não. Uma classe sem nenhuma função virtual não precisa de destrutor virtual, e um `Vetor2` com 8 bytes escondidos dobraria de tamanho. A regra é: **se há uma função virtual, o destrutor também é**.
