> [!definicao]
>
> **Validar** é conferir se um valor serve antes de usá-lo. A pessoa pode digitar letras, deixar em branco, escrever um número absurdo ou fechar o programa no meio. Nenhum desses casos pode quebrar o jogo.

> [!analogia] A peneira da areia
>
> Antes de fazer a massa, o pedreiro passa a areia na **peneira**. Pedra fica em cima, areia passa. Ele não xinga a pedra nem para a obra: **bate a peneira e joga de novo**. Uma pedra só que passe entope a máquina lá na frente, onde é muito mais difícil descobrir de onde ela veio.

```animacao
peneira-da-areia-cpp
```

## O que dá errado

```cpp trava.cpp
#include <iostream>
#include <print>

int main() {
  int a = 7;
  int b = 7;
  std::print("Dois números: ");
  std::cin >> a >> b;
  std::println("a = {}, b = {}", a, b);
}
```

```bash
g++ -std=c++23 -Wall -Wextra trava.cpp -o trava && ./trava
```

```text saída
Dois números: doze 5
a = 0, b = 7
```

Três coisas aconteceram:

1. O `cin` não conseguiu transformar "doze" em número. Pôs **zero** em `a`.
2. Ele entrou em **estado de falha**: uma bandeira interna diz "deu problema".
3. Com a bandeira levantada, ele **recusa tudo**. O `b` nem foi tocado, e o "doze" continua na bandeja.

Se isso estiver em um laço que só para com um número, o programa repete a pergunta para sempre, lendo o mesmo "doze".

## Caminho 1: limpar e tentar de novo

```cpp limpa.cpp
#include <iostream>
#include <limits>
#include <print>

int main() {
  int fase = 0;
  std::print("Fase: ");
  while (!(std::cin >> fase)) {
    if (std::cin.eof()) return 1;
    std::cin.clear();
    std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
    std::print("Só números. Fase: ");
  }
  std::println("Indo para a fase {}.", fase);
}
```

```bash
g++ -std=c++23 -Wall -Wextra limpa.cpp -o limpa && ./limpa
```

```text saída
Fase: doze
Só números. Fase: 3
Indo para a fase 3.
```

| Linha | O que faz |
| --- | --- |
| `!(std::cin >> fase)` | "Não consegui ler?" |
| `eof()` | A entrada acabou de vez. Sem isso, o laço nunca para |
| `clear()` | Abaixa a bandeira de falha |
| `ignore(...)` | Joga fora o que sobrou, até o Enter |

Esse jeito ainda deixa passar "3abc": ele lê o 3, e o "abc" fica esperando para atrapalhar a próxima pergunta.

## Caminho 2: ler texto e converter

O mais seguro é ler a linha **como texto**, que nunca falha por causa de letras, e só então tentar converter. Vale a pena guardar esta função:

```cpp seguro.cpp
#include <charconv>
#include <iostream>
#include <optional>
#include <print>
#include <string>

std::optional<int> paraInteiro(const std::string& texto) {
  int valor = 0;
  const char* fim = texto.data() + texto.size();
  auto [parou, erro] = std::from_chars(texto.data(), fim, valor);
  if (erro != std::errc{} || parou != fim) return std::nullopt;
  return valor;
}

int main() {
  std::string linha;
  while (true) {
    std::print("Escolha de 1 a 5: ");
    if (!std::getline(std::cin, linha)) return 1;

    auto numero = paraInteiro(linha);
    if (!numero) {
      std::println("  \"{}\" não é um número inteiro.", linha);
    } else if (*numero < 1 || *numero > 5) {
      std::println("  {} está fora da faixa.", *numero);
    } else {
      std::println("Combinado: {}.", *numero);
      return 0;
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra seguro.cpp -o seguro && ./seguro
```

```text saída
Escolha de 1 a 5: abc
  "abc" não é um número inteiro.
Escolha de 1 a 5: 3x
  "3x" não é um número inteiro.
Escolha de 1 a 5: 99
  99 está fora da faixa.
Escolha de 1 a 5: 4
Combinado: 4.
```

Três ideias novas, em uma frase cada:

- **`std::from_chars`** converte texto em número, diz **onde parou** e se deu erro. Se parou antes do fim, sobrou lixo, como no "3x".
- **`std::optional<int>`** é "um `int`, ou nada". Combina com uma conversão que pode não dar certo.
- **`*numero`** pega o valor de dentro, depois de conferir que ele existe.

Você não precisa entender cada linha de `paraInteiro` hoje. Use como está; os detalhes voltam em [Converter entre texto e número](/conceitos/converter-entre-texto-e-numero-em-cpp).

## As quatro perguntas

**A peneira completa**

```fluxo
Chegou alguma coisa? | A entrada pode ter terminado
É do tipo certo? | Letras no lugar de número
Está na faixa? | Fase 99 em um jogo de 5 fases
Faz sentido agora? | Usar uma poção que já acabou
```

> [!atencao] Conferir só o tipo não chega
>
> O `99` é um inteiro perfeito. Usado para escolher um item em uma lista de cinco, ele lê memória que não é sua. A faixa importa tanto quanto o tipo.
