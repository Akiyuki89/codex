> [!definicao]
>
> O computador pensa em um número de 1 a 100. Você chuta, e ele responde "é maior" ou "é menor", até acertar. É um jogo completo: tem **sorteio**, **entrada**, **laço**, **decisão** e **fim**. Vamos montá-lo em quatro passos, rodando a cada um.

> [!analogia] Quente ou frio
>
> Um aprendiz esconde a bateria da Faísca na oficina. Você anda e pergunta. "**Frio**." Muda de lado. "**Quente!**" Ninguém procura olhando canto por canto: vai ao **meio** da sala, ouve a dica e descarta metade. Em poucos passos está com a mão nela.

```animacao
quente-ou-frio-cpp
```

## Passo 1: um palpite, número fixo

Antes de sortear, use um número que você conhece. Assim dá para saber se a resposta está certa:

```cpp passo1.cpp
#include <iostream>
#include <print>

int main() {
  const int segredo = 42;
  int palpite = 0;

  std::print("Palpite: ");
  std::cin >> palpite;

  if (palpite < segredo) std::println("É maior.");
  else if (palpite > segredo) std::println("É menor.");
  else std::println("Acertou!");
}
```

```bash
g++ -std=c++23 -Wall -Wextra passo1.cpp -o passo1 && ./passo1
```

```text saída
Palpite: 30
É maior.
```

O segredo, 42, é maior que 30. Confira também com 50 e com 42, para ver os três caminhos.

## Passo 2: repetir até acertar

Falta o laço e um contador. O laço certo é o que **não sabe** quantas voltas dará:

```cpp passo2.cpp
#include <iostream>
#include <print>

int main() {
  const int segredo = 42;
  int palpite = 0;
  int tentativas = 0;

  while (palpite != segredo) {
    std::print("Palpite: ");
    std::cin >> palpite;
    ++tentativas;

    if (palpite < segredo) std::println("  É maior.");
    if (palpite > segredo) std::println("  É menor.");
  }
  std::println("Acertou em {} tentativas!", tentativas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra passo2.cpp -o passo2 && ./passo2
```

```text saída
Palpite: 50
  É menor.
Palpite: 25
  É maior.
Palpite: 42
Acertou em 3 tentativas!
```

Se alguém digitar "abc", este programa entra em laço eterno. Você já sabe o motivo: [validar a entrada](/conceitos/validar-o-que-a-pessoa-digitou-em-cpp).

## Passo 3: sortear

O sorteio do C++ tem duas peças:

| Peça | Papel |
| --- | --- |
| `std::mt19937 dado(semente);` | A máquina que gera números embaralhados |
| `std::uniform_int_distribution faixa(1, 100);` | Ajusta para a faixa que você quer, com chances iguais |

A **semente** é o ponto de partida. A mesma semente dá sempre a mesma sequência. Para jogar, a semente vem de `std::random_device`, que muda a cada vez. Para testar, você escolhe uma.

## Passo 4: o jogo completo

```cpp adivinhe.cpp
#include <iostream>
#include <print>
#include <random>
#include <string>

int lerPalpite(int minimo, int maximo) {
  std::string linha;
  while (true) {
    std::print("Palpite de {} a {}: ", minimo, maximo);
    if (!std::getline(std::cin, linha)) return -1;
    try {
      std::size_t lidos = 0;
      int valor = std::stoi(linha, &lidos);
      if (lidos == linha.size() && valor >= minimo && valor <= maximo) return valor;
    } catch (const std::exception&) {
    }
    std::println("  Digite um número inteiro nessa faixa.");
  }
}

int main(int quantos, char* textos[]) {
  const unsigned semente = quantos > 1 ? std::stoul(textos[1]) : std::random_device{}();
  std::mt19937 dado(semente);
  std::uniform_int_distribution faixa(1, 100);

  const int segredo = faixa(dado);
  constexpr int limite = 7;

  std::println("Escondi uma bateria entre 1 e 100. São {} tentativas.", limite);

  for (int vez = 1; vez <= limite; ++vez) {
    const int palpite = lerPalpite(1, 100);
    if (palpite == -1) return 1;
    if (palpite == segredo) {
      std::println("Achou na tentativa {}!", vez);
      return 0;
    }
    std::println("  É {}. Restam {}.", palpite < segredo ? "maior" : "menor", limite - vez);
  }
  std::println("Acabou! A bateria estava no {}.", segredo);
}
```

O `main` ganhou parâmetros: são as palavras escritas depois do nome do programa. Com `./adivinhe`, o sorteio muda a cada vez. Com `./adivinhe 7`, a semente é 7 e o segredo é sempre o mesmo:

```bash
g++ -std=c++23 -Wall -Wextra adivinhe.cpp -o adivinhe && ./adivinhe 7
```

```text saída
Escondi uma bateria entre 1 e 100. São 7 tentativas.
Palpite de 1 a 100: 50
  É menor. Restam 6.
Palpite de 1 a 100: oito
  Digite um número inteiro nessa faixa.
Palpite de 1 a 100: 25
  É menor. Restam 5.
Palpite de 1 a 100: 12
  É menor. Restam 4.
Palpite de 1 a 100: 6
  É maior. Restam 3.
Palpite de 1 a 100: 9
  É menor. Restam 2.
Palpite de 1 a 100: 8
Achou na tentativa 6!
```

Duas peças merecem atenção:

- `std::stoi` lança uma exceção quando não há número nenhum. O `try` e o `catch` seguram o erro, e a pergunta se repete. O `lidos` conta quantas letras foram usadas, e assim "8x" é recusado.
- `lerPalpite` **só** devolve um valor bom, ou -1 se a entrada acabou. O resto do jogo não precisa desconfiar de nada.

## Por que sete tentativas

Chutando sempre o **meio** do que sobrou, cada resposta joga metade fora: 100, 50, 25, 13, 7, 4, 2, 1. Com sete palpites, a pessoa que corta ao meio sempre consegue. Essa estratégia é a [busca binária](/conceitos/busca-binaria), usada por programas no mundo inteiro.

## Agora é com você

1. Ao acertar, pergunte se a pessoa quer jogar de novo.
2. Crie três níveis, com faixas e limites diferentes, usando um [enum class](/conceitos/switch-e-enum-class-em-cpp).
3. Diga "quente" quando a diferença for menor que 5. `std::abs` ajuda.
4. Inverta: você pensa no número, e o **programa** adivinha, cortando ao meio.

> [!atencao] rand() e o resto da divisão
>
> Muitos tutoriais usam `rand() % 100 + 1`. Funciona, mas a qualidade do sorteio varia de um compilador para outro, alguns números saem um pouco mais do que outros, e sem `srand` o jogo repete a mesma partida sempre. Use `<random>`.
