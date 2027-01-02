> [!definicao]
>
> **`std::shared_ptr`** é um ponteiro com **vários donos**. Um contador sabe quantos são, e o objeto só é destruído quando o último vai embora. **`std::weak_ptr`** acompanha o objeto **sem ser dono**: não o mantém vivo, mas consegue perguntar se ele ainda existe.

> [!analogia] O último apaga a luz
>
> Na sala de reunião há uma regra: **quem sair por último apaga a luz**. Ninguém combina quem será. Cada um que entra soma um, cada um que sai subtrai, e no zero a luz se apaga. Já quem passa no **corredor** e olha pelo vidro não conta: pode ver se há gente, mas a presença dele não mantém a luz acesa.

```animacao
ultimo-apaga-a-luz-cpp
```

## O contador

```cpp luz.cpp
#include <memory>
#include <print>

struct Textura {
  ~Textura() { std::println("textura descarregada"); }
};

int main() {
  auto a = std::make_shared<Textura>();
  std::println("donos: {}", a.use_count());
  {
    auto b = a;
    std::println("donos: {}", a.use_count());
  }
  std::println("donos: {}", a.use_count());
  a.reset();
  std::println("fim");
}
```

```bash
g++ -std=c++23 -Wall -Wextra luz.cpp -o luz && ./luz
```

```text saída
donos: 1
donos: 2
donos: 1
textura descarregada
fim
```

Ao contrário do [`unique_ptr`](/conceitos/unique-ptr-em-cpp), aqui o `=` é permitido: ele cria mais um dono. O `use_count` serve para estudar e depurar; não tome decisões no jogo com ele.

O caso clássico em jogos é este mesmo: dez inimigos usam a mesma imagem. Enquanto um deles existir, ela fica na memória.

## Olhar pelo vidro

```cpp vidro.cpp
#include <memory>
#include <print>
#include <string>

struct Inimigo {
  std::string nome;
};

void mirar(const std::weak_ptr<Inimigo>& alvo) {
  if (auto vivo = alvo.lock()) {
    std::println("mirando em {}", vivo->nome);
  } else {
    std::println("o alvo sumiu");
  }
}

int main() {
  auto gato = std::make_shared<Inimigo>("gato");
  std::weak_ptr<Inimigo> mira = gato;

  mirar(mira);
  gato.reset();
  mirar(mira);
}
```

```bash
g++ -std=c++23 -Wall -Wextra vidro.cpp -o vidro && ./vidro
```

```text saída
mirando em gato
o alvo sumiu
```

O `lock()` faz as duas coisas de uma vez: pergunta se ainda existe e, se existir, entrega um `shared_ptr` **temporário**, que segura o objeto enquanto você o usa. É a resposta para o [ponteiro pendurado](/conceitos/nullptr-e-ponteiro-pendurado-em-cpp).

## O abraço que não solta

Se dois objetos são donos **um do outro**, o contador de nenhum chega a zero:

```cpp ciclo.cpp
#include <memory>
#include <print>

struct Robo;

struct Controle {
  std::shared_ptr<Robo> robo;
  ~Controle() { std::println("controle destruído"); }
};

struct Robo {
  std::shared_ptr<Controle> controle;
  ~Robo() { std::println("robô destruído"); }
};

int main() {
  auto r = std::make_shared<Robo>();
  auto c = std::make_shared<Controle>();
  r->controle = c;
  c->robo = r;
  std::println("donos do robô: {}", r.use_count());
  std::println("fim da main");
}
```

```bash
g++ -std=c++23 -Wall -Wextra ciclo.cpp -o ciclo && ./ciclo
```

```text saída
donos do robô: 2
fim da main
```

Nenhum "destruído" apareceu. Ao sair da `main`, as variáveis `r` e `c` saem da conta, e sobra **um** dono de cada lado: o outro. Os dois esperam para sempre. Trocando um dos lados por `std::weak_ptr`, o nó se desfaz:

```bash
sed 's/std::shared_ptr<Robo> robo/std::weak_ptr<Robo> robo/' ciclo.cpp > solto.cpp
g++ -std=c++23 -Wall -Wextra solto.cpp -o solto && ./solto
```

```text saída
donos do robô: 1
fim da main
robô destruído
controle destruído
```

A pergunta para escolher o lado fraco: **quem faz sentido sem o outro?** O robô é o principal; o controle só o observa.

## O preço

```cpp preco.cpp
#include <memory>
#include <print>

int main() {
  std::println("comum {}, unique {}, shared {}", sizeof(int*), sizeof(std::unique_ptr<int>), sizeof(std::shared_ptr<int>));
}
```

```bash
g++ -std=c++23 -Wall -Wextra preco.cpp -o preco && ./preco
```

```text saída
comum 8, unique 8, shared 16
```

O dobro do tamanho, porque ele guarda também o endereço do contador. E cada cópia soma no contador de um jeito seguro entre threads, o que é bem mais lento que copiar um número. Por isso, ao passar para uma função que só vai **usar**, passe `const Textura&`, e não o `shared_ptr`.

Prefira `std::make_shared` a `shared_ptr(new ...)`: ele pega objeto e contador em um pedido só.

## Qual dos três

```ramos
Quem decide quando o objeto morre?
Um lugar só -> unique ptr. É o caso comum
Vários, e não dá para saber quem será o último -> shared ptr
Eu só observo, e ele pode sumir -> weak ptr
Eu só uso durante uma função -> Referência comum
```

> [!nao] Um shared_ptr de mim mesmo
>
> Dentro de um método, `std::shared_ptr<Robo>(this)` cria um **segundo contador** para o mesmo objeto, e ele será destruído duas vezes. Se precisar disso, a classe herda de `std::enable_shared_from_this` e chama `shared_from_this()`.

> [!atencao] shared_ptr não é "o seguro"
>
> Usá-lo em tudo esconde a pergunta que importa: de quem é isto? O objeto morre "em algum momento", quando alguém esquecido largar a última cópia. Em jogos, isso aparece como memória que só cresce. Comece com `unique_ptr` e troque quando o segundo dono existir de verdade.
