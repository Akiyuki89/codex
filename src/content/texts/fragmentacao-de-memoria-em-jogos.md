> [!definicao]
>
> **Fragmentação** é quando a memória livre existe, mas está **espalhada em buracos pequenos**. O total daria, e mesmo assim um pedido grande falha, ou obriga o programa a pedir ainda mais memória ao sistema.

> [!analogia] As poltronas do cinema
>
> O cinema tem doze lugares livres, e chega uma família de **seis** que quer sentar **junta**. Impossível: há um lugar aqui, dois ali, um lá no canto. As cadeiras livres existem. O que não existe é uma **fileira** delas. E o cinema não pode pedir para todo mundo mudar de lugar no meio do filme.

```animacao
poltronas-do-cinema-cpp
```

## Ver acontecer

Este programa imita um heap de 24 casas. Cada letra é um objeto, e o ponto é espaço livre:

```cpp cinema.cpp
#include <print>
#include <string>

std::string sala(24, '.');

bool sentar(char quem, int quantos) {
  auto lugar = sala.find(std::string(quantos, '.'));
  if (lugar == std::string::npos) return false;
  sala.replace(lugar, quantos, std::string(quantos, quem));
  return true;
}

void sair(char quem) {
  for (char& c : sala) if (c == quem) c = '.';
}

void mostrar(const char* quando) { std::println("{:<22}[{}]", quando, sala); }

int main() {
  for (char quem = 'A'; quem <= 'H'; ++quem) sentar(quem, 3);
  mostrar("sala cheia");

  for (char quem : {'B', 'D', 'F', 'H'}) sair(quem);
  mostrar("metade saiu");

  bool coube = sentar('X', 6);
  std::println("livres: 12. família de 6 coube? {}", coube);

  sentar('p', 1);
  sentar('q', 2);
  sentar('r', 2);
  mostrar("entraram pequenos");
}
```

```bash
g++ -std=c++23 -Wall -Wextra cinema.cpp -o cinema && ./cinema
```

```text saída
sala cheia            [AAABBBCCCDDDEEEFFFGGGHHH]
metade saiu           [AAA...CCC...EEE...GGG...]
livres: 12. família de 6 coube? false
entraram pequenos     [AAApqqCCCrr.EEE...GGG...]
```

Doze casas livres, e nenhum lugar para seis. Cada pequeno que entra pica ainda mais os buracos.

## Os dois tipos

| | O que se perde | Exemplo |
| --- | --- | --- |
| **Externa** | Buracos **entre** os objetos | A família que não senta junta |
| **Interna** | Sobra **dentro** do pedaço entregue | Você pede 33 bytes e recebe 48 |

A interna existe porque os alocadores trabalham com tamanhos fixos. O [padding](/conceitos/alinhamento-e-padding-em-cpp) é parente dela.

## Por que jogos sofrem mais

- **Ficam ligados por horas.** Um programa que roda dois segundos nunca chega a picar a memória.
- **Misturam durações.** Uma textura que fica a fase inteira cai entre duas mensagens que duram um quadro. As mensagens somem; a textura continua ali, no meio do espaço.
- **Consoles têm memória contada.** No computador, o sistema finge que há mais, usando o disco. No console, acabou, acabou.
- **Pedidos grandes chegam tarde.** A próxima fase precisa de um bloco de 200 MB bem quando a memória está mais picada.

O sintoma clássico: o jogo funciona no teste e cai **na terceira hora**, ao trocar de fase, com memória livre no relatório.

## Como evitar

```ramos
O que os objetos têm em comum?
Nascem e morrem juntos -> Uma arena por fase e uma por quadro
Têm o mesmo tamanho -> Um pool para cada tipo: balas, partículas, sons
São enormes e longos, como texturas -> Reserve tudo no começo da fase, do maior para o menor
Nenhum dos anteriores, e são poucos -> O alocador geral dá conta
```

A mesma sala, com as durações separadas:

```cpp separado.cpp
#include <print>
#include <string>

int main() {
  std::string fase = "AAACCCEEEGGG";
  std::string quadro = "BBBDDDFFFHHH";
  std::println("fase [{}]  quadro [{}]", fase, quadro);

  quadro = std::string(quadro.size(), '.');
  std::println("fase [{}]  quadro [{}]", fase, quadro);
  std::println("cabem 6 juntos? {}", quadro.contains("......"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra separado.cpp -o separado && ./separado
```

```text saída
fase [AAACCCEEEGGG]  quadro [BBBDDDFFFHHH]
fase [AAACCCEEEGGG]  quadro [............]
cabem 6 juntos? true
```

Os mesmos objetos e o mesmo espaço. Como os passageiros ficaram de um lado, a saída deles deixou **um** buraco grande, e não quatro pequenos.

Outras medidas que ajudam:

- `reserve` nas listas antes de enchê-las, para que não mudem de lugar várias vezes.
- Guardar os inimigos em uma lista só, e não cada um em um `new`.
- Zerar tudo ao trocar de fase, voltando a memória ao estado inicial conhecido.

## Como descobrir se é isso

**Investigar uma queda na terceira hora**

```fluxo
A memória usada só cresce? | Parece vazamento. Use o AddressSanitizer
O uso é estável, mas o que o sistema entregou cresce? | Parece fragmentação
Registre o maior bloco livre | E não só o total livre
Troque um tipo por vez para pool | E deixe o jogo ligado de novo
```

Um robô que joga sozinho a noite inteira é o melhor teste para isso.

> [!nao] E se der para mudar as pessoas de lugar?
>
> Alguns motores guardam **números** no lugar de endereços. Como ninguém sabe o endereço verdadeiro, o motor pode empurrar os objetos e juntar os buracos, um pouco por quadro. Chama-se desfragmentar, ou compactar.

> [!atencao] Não é o primeiro suspeito
>
> Alocadores modernos resistem bem. Antes de culpar a fragmentação, procure [vazamentos](/conceitos/erros-classicos-vazamento-uso-apos-liberar-em-cpp), que são muito mais comuns e têm o mesmo sintoma: a memória acaba.
