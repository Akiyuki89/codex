> [!definicao]
>
> A **vtable** ("tabela virtual") é uma lista com os endereços das funções virtuais de **uma classe**. Todo objeto dessa classe guarda, escondido, um ponteiro para ela: o **vptr**. É por ele que o programa descobre, enquanto roda, qual função chamar.

> [!analogia] A folha do modelo na parede
>
> Na parede da oficina há **uma folha por modelo**: "para dar corda no pião, faça assim; para dar corda no trem, assado". Cada brinquedo não carrega o manual inteiro. Ele tem uma **etiqueta com o número da folha**. O aprendiz lê a etiqueta, vai até a folha e segue a linha "dar corda".

```animacao
folha-do-modelo-cpp
```

## O peso da etiqueta

A etiqueta ocupa espaço, e isso se mede:

```cpp peso.cpp
#include <print>

struct Comum {
  int vida = 10;
  int id = 0;
  void agir() {}
};

struct ComVirtual {
  int vida = 10;
  int id = 0;
  virtual ~ComVirtual() = default;
  virtual void agir() {}
  virtual void morrer() {}
};

int main() {
  std::println("comum: {} bytes", sizeof(Comum));
  std::println("com virtual: {} bytes", sizeof(ComVirtual));
}
```

```bash
g++ -std=c++23 -Wall -Wextra peso.cpp -o peso && ./peso
```

```text saída
comum: 8 bytes
com virtual: 16 bytes
```

São 8 bytes a mais: **um** ponteiro. Três funções virtuais ou trinta, o objeto cresce os mesmos 8, porque a lista mora na tabela, e não no objeto.

## Montar uma à mão

Nada explica melhor do que fazer. Este programa não usa `virtual`. Ele imita o mecanismo com um [ponteiro para função](/conceitos/ponteiros-const-e-ponteiro-para-funcao-em-cpp):

```cpp feita.cpp
#include <print>

struct Inimigo;

struct Tabela {
  const char* modelo;
  void (*agir)(Inimigo&);
};

struct Inimigo {
  const Tabela* tabela;
  int vida;
};

void sugar(Inimigo& e) { std::println("suga, vida {}", e.vida); }
void voar(Inimigo& e) { std::println("voa, vida {}", e.vida); }

const Tabela folha_aspirador{"aspirador", sugar};
const Tabela folha_drone{"drone", voar};

int main() {
  Inimigo todos[] = {{&folha_aspirador, 30}, {&folha_drone, 10}, {&folha_aspirador, 25}};

  for (Inimigo& e : todos) {
    std::print("{}: ", e.tabela->modelo);
    e.tabela->agir(e);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra feita.cpp -o feita && ./feita
```

```text saída
aspirador: suga, vida 30
drone: voa, vida 10
aspirador: suga, vida 25
```

São três inimigos e **duas** tabelas. Os dois aspiradores apontam para a mesma folha. Quando você escreve `virtual`, o compilador cria as tabelas, preenche o ponteiro no construtor e troca `e.agir()` por essa volta.

**O que acontece em inimigo->agir()**

```fluxo
Ler o vptr | O objeto diz qual é a folha dele
Ler a linha da tabela | A posição de "agir" é a mesma em todas as folhas
Saltar | O processador vai para o endereço encontrado
Executar | Com o próprio objeto como "eu"
```

## Por que o construtor usa a base

O vptr é preenchido em etapas. Enquanto roda o construtor da base, a etiqueta do objeto aponta para a folha **da base**. Só quando chega a vez da filha é que ela é trocada. Por isso uma função virtual chamada no construtor da base não enxerga a versão da filha, como se vê em [Funções virtuais](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp).

## O custo de verdade

Dois saltos são poucos nanossegundos. O que costuma pesar é outra coisa:

| Custo | Por quê |
| --- | --- |
| Os dois saltos | Pequeno, quase sempre invisível |
| O compilador não enxerga o destino | Ele não consegue copiar a função para dentro do laço nem juntar contas |
| Objetos espalhados pelo heap | Cada um em um canto da memória, e o processador espera |

O terceiro é o maior, e não é culpa do `virtual`: é da lista de ponteiros. Os números dessa espera estão em [Cache da CPU e localidade](/conceitos/cache-da-cpu-e-localidade-em-cpp).

## Quando o compilador economiza a volta

Se o tipo exato é conhecido, não há o que procurar:

```cpp direto.cpp
#include <print>

struct Inimigo {
  virtual ~Inimigo() = default;
  virtual int dano() const { return 1; }
};

struct Chefe final : Inimigo {
  int dano() const override { return 50; }
};

int golpe(const Chefe& c) { return c.dano(); }

int main() {
  Chefe c;
  std::println("{}", golpe(c));
}
```

```bash
g++ -std=c++23 -O2 -S direto.cpp -o - | grep -A4 '^_Z5golpe'
```

```text saída
_Z5golpeRK5Chefe:
.LFB3900:
	.cfi_startproc
	endbr64
	movl	$50, %eax
```

`-S` mostra as instruções do processador em vez de criar o programa. Dentro de `golpe` não há chamada nenhuma: o compilador colocou o `50` ali. Ele pôde fazer isso por causa do `final`, que garante não existir uma filha de `Chefe` com outra resposta. Esse atalho se chama **devirtualização**.

> [!nao] Isso está na regra da linguagem?
>
> Não. O documento do C++ diz o que a chamada virtual deve fazer, e não como. GCC, Clang e MSVC usam tabelas, cada um com seus detalhes. Por isso nunca escreva código que conte com a posição do ponteiro escondido.

> [!atencao] Não copie objetos com memcpy
>
> Objetos com `virtual` carregam um endereço que só vale **neste programa, nesta execução**. Gravar os bytes deles em um arquivo e ler amanhã traz um endereço velho, e a primeira chamada derruba o jogo. Grave os campos, um por um.
