> [!definicao]
>
> Uma **classe abstrata** tem pelo menos uma função sem corpo, marcada com **`= 0`**. Ela não pode virar objeto: existe para ser completada pelas filhas. Quando **todas** as funções são assim, costuma-se chamá-la de **interface**, um contrato do que é preciso saber fazer.

> [!analogia] Precisa-se de ajudante
>
> Na porta da oficina há uma placa: "Precisa-se: quem saiba **varrer** e **atender o telefone**". A placa não é uma pessoa. Não dá para pedir à placa que varra o chão. Mas qualquer um que cumpra as duas exigências pode ocupar a vaga, e a oficina funciona do mesmo jeito.

```animacao
placa-precisa-se-cpp
```

## A vaga e os candidatos

O jogo precisa gravar o progresso. Às vezes em arquivo, às vezes, nos testes, só na memória:

```cpp vaga.cpp
#include <print>
#include <string>
#include <vector>

class Gravador {
public:
  virtual ~Gravador() = default;
  virtual void gravar(const std::string& linha) = 0;
  virtual int total() const = 0;
};

class GravadorNaTela final : public Gravador {
public:
  void gravar(const std::string& linha) override {
    std::println("[gravado] {}", linha);
    ++n_;
  }
  int total() const override { return n_; }

private:
  int n_ = 0;
};

class GravadorNaMemoria final : public Gravador {
public:
  void gravar(const std::string& linha) override { linhas_.push_back(linha); }
  int total() const override { return static_cast<int>(linhas_.size()); }

private:
  std::vector<std::string> linhas_;
};

void terminar_fase(Gravador& g, int fase) {
  g.gravar("fase " + std::to_string(fase));
  g.gravar("baterias 12");
}

int main() {
  GravadorNaTela tela;
  GravadorNaMemoria memoria;
  terminar_fase(tela, 1);
  terminar_fase(memoria, 1);
  std::println("tela {}, memória {}", tela.total(), memoria.total());
}
```

```bash
g++ -std=c++23 -Wall -Wextra vaga.cpp -o vaga && ./vaga
```

```text saída
[gravado] fase 1
[gravado] baterias 12
tela 2, memória 2
```

`terminar_fase` não sabe quem está do outro lado. Amanhã pode nascer um gravador que manda pela internet, e essa função não muda uma letra.

## Não se contrata a placa

```cpp placa.cpp
#include <string>

struct Gravador {
  virtual ~Gravador() = default;
  virtual void gravar(const std::string& linha) = 0;
};

struct Preguicoso : Gravador {};

int main() {
  Preguicoso p;
}
```

```bash
g++ -std=c++23 placa.cpp -o placa
```

```text saída
placa.cpp:11:14: error: cannot declare variable ‘p’ to be of abstract type ‘Preguicoso’
placa.cpp:8:8: note:   because the following virtual functions are pure within ‘Preguicoso’:
placa.cpp:5:16: note:     ‘virtual void Gravador::gravar(const std::string&)’
```

`Preguicoso` herdou a vaga e não cumpriu a exigência. Continua abstrato. O compilador aponta a função que ficou devendo.

## Abstrata com recheio

Uma classe abstrata pode trazer partes prontas. A base cuida do que é igual e deixa um buraco para o que muda:

```cpp recheio.cpp
#include <print>

class Inimigo {
public:
  virtual ~Inimigo() = default;

  void atualizar() {
    if (atordoado_ > 0) {
      --atordoado_;
      std::println("vendo estrelas");
      return;
    }
    agir();
  }
  void atordoar(int quadros) { atordoado_ = quadros; }

private:
  virtual void agir() = 0;
  int atordoado_ = 0;
};

class Drone final : public Inimigo {
  void agir() override { std::println("voa"); }
};

int main() {
  Drone d;
  d.atualizar();
  d.atordoar(1);
  d.atualizar();
  d.atualizar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra recheio.cpp -o recheio && ./recheio
```

```text saída
voa
vendo estrelas
voa
```

Nenhum inimigo novo consegue esquecer a regra de ficar atordoado, porque ela roda antes. A função `agir` é privada e mesmo assim a filha a troca: trocar é permitido, chamar é que não. Essa técnica se chama *template method*.

## Interface ou classe com recheio?

| | Interface pura | Abstrata com recheio |
| --- | --- | --- |
| Tem campos? | Não | Pode ter |
| Serve para | Separar quem pede de quem faz | Repartir código entre tipos parecidos |
| Exemplo no jogo | `Gravador`, `SaidaDeSom`, `Relogio` | `Inimigo` com atordoamento |
| Uma classe pode cumprir várias? | Sim, sem problema | Evite: veja o [diamante](/conceitos/heranca-multipla-e-o-problema-do-diamante-em-cpp) |

> [!nao] Não existe a palavra interface
>
> Java e C# têm uma palavra própria. Em C++ é um costume: uma `class` só com funções `= 0` e um destrutor virtual. E há outra forma de escrever "quem souber fazer isto", resolvida durante a compilação: os [concepts](/conceitos/concepts-em-cpp).

> [!atencao] Interface para tudo
>
> Criar uma interface que só tem uma implementação, "para o caso de um dia precisar", dobra o número de arquivos e não ajuda ninguém. Crie quando existir a **segunda**, ou quando os testes precisarem de uma de mentira.
