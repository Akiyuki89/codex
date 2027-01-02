> [!definicao]
>
> **Elisão de cópia** é a permissão que o compilador tem de **pular** a cópia e o movimento, construindo o objeto **direto onde ele vai ficar**. Por causa dela, `std::vector<int> criar()` é uma assinatura boa, mesmo que a lista tenha um milhão de itens.

> [!analogia] O guarda-roupa montado no quarto
>
> A loja poderia montar o guarda-roupa no galpão, desmontar, levar e montar de novo. Ninguém faz isso. O montador pergunta **onde vai ficar**, vai até o seu quarto com as tábuas e monta **lá**. O móvel nunca esteve em outro lugar, então não houve mudança nenhuma a pagar.

```animacao
guarda-roupa-no-quarto-cpp
```

## Um objeto que conta tudo

```cpp quarto.cpp
#include <print>

struct Movel {
  Movel() { std::println("  monta"); }
  Movel(const Movel&) { std::println("  COPIA"); }
  Movel(Movel&&) { std::println("  move"); }
};

Movel temporario() { return Movel{}; }

Movel comNome() {
  Movel m;
  return m;
}

int main() {
  std::println("temporário:");
  Movel a = temporario();
  std::println("com nome:");
  Movel b = comNome();
}
```

```bash
g++ -std=c++23 quarto.cpp -o quarto && ./quarto
```

```text saída
temporário:
  monta
com nome:
  monta
```

Uma montagem em cada caso. Nem cópia, nem movimento. O compilador passou por baixo do pano o endereço de `a` para dentro da função, e o móvel foi montado ali.

## Os dois casos têm nome

| | Exemplo | Garantia |
| --- | --- | --- |
| Temporário (RVO) | `return Movel{};` | Obrigatória desde o C++17 |
| Variável com nome (NRVO) | `Movel m; … return m;` | Permitida. Na prática, quase sempre |

*RVO* é a sigla de "otimização do valor de retorno". O N é de *named*, "com nome". Como o primeiro é garantido, funciona até com tipos que não podem ser copiados **nem** movidos.

## Quando não dá

Se a função pode devolver **uma ou outra** variável, o montador não sabe qual vai para o quarto:

```cpp duvida.cpp
#include <print>

struct Movel {
  Movel() { std::println("  monta"); }
  Movel(const Movel&) { std::println("  COPIA"); }
  Movel(Movel&&) { std::println("  move"); }
};

Movel escolher(bool grande) {
  Movel a;
  Movel b;
  if (grande) return a;
  return b;
}

Movel atrapalhado() {
  Movel m;
  return std::move(m);
}

int main() {
  std::println("duas opções:");
  Movel x = escolher(true);
  std::println("com std::move no return:");
  Movel y = atrapalhado();
}
```

```bash
g++ -std=c++23 duvida.cpp -o duvida && ./duvida
```

```text saída
duas opções:
  monta
  monta
  move
com std::move no return:
  monta
  move
```

No primeiro caso, ele **move**, sem você pedir. Ainda é barato. No segundo, o `std::move` **estragou** a elisão: agora há um movimento onde antes não havia nada.

**O que o compilador tenta, nesta ordem**

```fluxo
Construir no lugar final | Custo zero
Mover | Custa copiar a ficha
Copiar | Custa duplicar o conteúdo
```

## O que isso muda no seu código

Antigamente se recomendava passar o resultado por referência, para fugir da cópia:

```text do tempo antigo
void carregarMapa(std::vector<int>& saida);

std::vector<int> mapa;
carregarMapa(mapa);
```

Hoje, escreva o que você quer dizer:

```cpp direto.cpp
#include <print>
#include <vector>

std::vector<int> carregarMapa(int lado) {
  std::vector<int> mapa(lado * lado);
  for (int i = 0; i < std::ssize(mapa); ++i) mapa[i] = i % 7 == 0;
  return mapa;
}

int main() {
  const auto mapa = carregarMapa(1000);
  std::println("{} casas", mapa.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra direto.cpp -o direto && ./direto
```

```text saída
1000000 casas
```

Um milhão de casas, nenhuma cópia, e o resultado ainda pode ser `const`.

O jeito antigo continua útil em um caso: um laço que **reaproveita** a mesma lista a cada quadro, para não pedir memória de novo.

## Os parâmetros também

Um temporário passado por valor é montado direto no parâmetro: `desenhar(Movel{})` faz uma montagem só. Já uma variável com nome, passada por valor, é copiada, porque você ainda pode precisar dela.

> [!nao] Não conte com as mensagens
>
> Como a cópia pode ser pulada, não ponha trabalho importante dentro de um construtor de cópia ou de movimento, como somar em um contador do jogo. O programa teria resultados diferentes conforme o compilador.

> [!atencao] Devolver referência não é "mais rápido"
>
> `const Mapa& criar()` que devolve uma variável local entrega um endereço de algo que já morreu. Devolva por valor: a elisão faz o que você queria, sem o perigo.
