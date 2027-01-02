> [!definicao]
>
> Um **`assert`** escreve no código uma certeza: "aqui o dano nunca é negativo". Se um dia ela for falsa, o programa **para na hora** e mostra onde. O **`static_assert`** faz o mesmo **durante a compilação**, para certezas que não dependem do jogo rodando.

> [!analogia] O gabarito da bancada
>
> Ao lado da serra há uma chapa com um furo do tamanho exato da peça: o **gabarito**. Cada peça passa por ele antes de seguir. Se não passa, a serra está desregulada, e é melhor parar **agora** do que descobrir com cem carrinhos tortos montados. O gabarito não vai dentro da caixa do brinquedo.

```animacao
gabarito-da-bancada-cpp
```

## Parar perto da causa

```cpp dano.cpp
#include <cassert>
#include <print>

int levar(int vida, int dano) {
  assert(dano >= 0 && "dano negativo curaria o inimigo");
  return vida - dano;
}

int main() {
  std::println("{}", levar(30, 10));
  std::println("{}", levar(30, -10));
}
```

```bash
g++ -std=c++23 -Wall -Wextra dano.cpp -o dano && ./dano
```

```text saída
20
dano: dano.cpp:5: int levar(int, int): Assertion `dano >= 0 && "dano negativo curaria o inimigo"' failed.
```

A mensagem traz arquivo, linha, função e a conta que falhou. O texto entre aspas é um truque conhecido: uma frase vale "verdadeiro", então não muda a condição, e aparece na tela.

Sem o assert, o inimigo ficaria com 40 de vida, e alguém passaria a tarde procurando o defeito na tela, no som, em qualquer lugar menos em quem passou `-10`.

## Ele some na versão final

```bash
g++ -std=c++23 -DNDEBUG dano.cpp -o dano && ./dano
```

```text saída
20
40
```

`NDEBUG` quer dizer "sem depuração". Com ele definido, a linha do `assert` **desaparece** antes de compilar. Não custa nada no jogo que vai para a loja, e também não protege ninguém lá. O CMake liga essa opção sozinho na versão `Release`.

Isso gera um erro famoso:

```text não faça
assert(carregar_mapa("porao.txt"));   // na versão final, o mapa não é carregado
```

O que está dentro do `assert` some junto. Nunca ponha ali algo que **faz** alguma coisa.

## static_assert: antes de existir programa

```cpp tipos.cpp
#include <array>
#include <cstdint>
#include <print>

struct Pacote {
  std::uint8_t tipo;
  std::uint16_t x, y;
};
static_assert(sizeof(Pacote) == 5, "o servidor espera 5 bytes");

int main() {}
```

```bash
g++ -std=c++23 tipos.cpp -o tipos
```

```text saída
tipos.cpp:9:30: error: static assertion failed: o servidor espera 5 bytes
tipos.cpp:9:30: note: the comparison reduces to ‘(6 == 5)’
```

A certeza estava errada: o compilador põe um byte vazio depois de `tipo`, para alinhar o que vem depois. O motivo está em [Alinhamento e padding](/conceitos/alinhamento-e-padding-em-cpp). Descobrir isso aqui é muito melhor do que descobrir com o servidor recebendo números trocados.

Outro uso comum é manter duas listas do mesmo tamanho:

```cpp nomes.cpp
#include <array>
#include <print>

enum class Item { chave, bateria, corda, total };

constexpr std::array nomes{"chave", "bateria", "corda"};
static_assert(nomes.size() == static_cast<std::size_t>(Item::total), "falta o nome de um item");

int main() { std::println("{}", nomes[static_cast<int>(Item::corda)]); }
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
corda
```

Quem acrescentar um item ao `enum` e esquecer o nome não consegue compilar.

## Certeza ou possibilidade?

Esta é a pergunta que decide tudo. Um `assert` é para o que **só pode** ser falso se alguém programou errado.

| Situação | Use |
| --- | --- |
| Índice calculado pelo seu código | `assert` |
| Ponteiro que esta função exige | `assert` |
| Tamanho de uma struct, tabela completa | `static_assert` |
| Nome digitado pela pessoa | `if` e uma mensagem |
| Arquivo que pode não existir | [expected](/conceitos/optional-variant-e-expected-em-cpp) ou [exceção](/conceitos/excecoes-e-noexcept-em-cpp) |
| Mensagem que chegou pela rede | `if`, sempre. Pode ser alguém mal-intencionado |

## Ligar as conferências da biblioteca

`v[10]` em uma lista de três itens é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). O GCC tem asserts prontos dentro da biblioteca, desligados por padrão:

```cpp fora.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> v{1, 2, 3};
  std::println("{}", v[10]);
}
```

```bash
g++ -std=c++23 -D_GLIBCXX_ASSERTIONS fora.cpp -o fora && ./fora
```

```text saída
Assertion '__n < this->size()' failed.
```

Deixe essa opção ligada enquanto desenvolve.

> [!nao] Contratos no C++26
>
> O C++26 traz **contratos**: a condição vai na própria assinatura, como em `int levar(int vida, int dano) pre(dano >= 0);`, e quem compila escolhe se ela é ignorada, só avisada ou se para o programa. A publicação oficial ainda estava pendente em janeiro de 2027, e o GCC 15 desta trilha não os tem. Pela documentação, o GCC 16 tem.

> [!atencao] Parar o jogo na cara do jogador
>
> Assert é para você e para a equipe. Na versão da loja, prefira registrar o problema em um arquivo e seguir com algo seguro. Muitos estúdios escrevem uma macro própria, que para durante o desenvolvimento e só anota depois.
