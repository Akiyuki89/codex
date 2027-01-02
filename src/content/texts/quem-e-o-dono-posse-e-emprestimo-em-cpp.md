> [!definicao]
>
> **Posse** é a responsabilidade de destruir um objeto. **Empréstimo** é usar o objeto sem essa responsabilidade. Em C++ a posse não é uma palavra da linguagem: é uma decisão sua, e os **tipos** existem para deixá-la escrita.

> [!analogia] A escada do vizinho
>
> O Beto pede a **escada** emprestada. Ele a usa a tarde inteira, e a escada continua sendo sua. O Beto não pode vendê-la, nem jogá-la fora, nem ficar com ela **depois que você se mudar**. Já se você disser "pode ficar", a escada é dele, e o problema de guardá-la também. A briga entre vizinhos começa quando **ninguém disse qual dos dois era**.

```animacao
escada-do-vizinho-cpp
```

## A frase escrita no tipo

Uma função que recebe um `Mapa*` deixa a dúvida no ar: ela vai destruir o mapa? Pode guardar? Os tipos atuais respondem:

| Você escreve | Quem lê entende |
| --- | --- |
| `const Mapa& m` | Empréstimo, só para olhar |
| `Mapa& m` | Empréstimo, e vou mexer |
| `Mapa* m` | Empréstimo, e pode não haver nenhum |
| `std::unique_ptr<Mapa> m` | Posse: agora é meu |
| `std::shared_ptr<Mapa> m` | Posse dividida: vou ficar com uma parte |
| `Mapa m` | Uma cópia só minha |

Um combinado vale para o projeto inteiro: **ponteiro comum nunca é dono**. Com ele, ao ver um `*`, você já sabe que não precisa destruir nada.

## A árvore de donos

Em um jogo bem montado, cada objeto tem um dono, que tem um dono, até chegar à `main`:

```cpp arvore.cpp
#include <memory>
#include <print>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  ~Inimigo() { std::println("    {} sai", nome); }
};

struct Fase {
  std::vector<std::unique_ptr<Inimigo>> inimigos;
  ~Fase() { std::println("  a fase acaba"); }
};

struct Jogo {
  std::unique_ptr<Fase> fase = std::make_unique<Fase>();
  ~Jogo() { std::println("o jogo fecha"); }
};

int main() {
  Jogo jogo;
  jogo.fase->inimigos.push_back(std::make_unique<Inimigo>("aspirador"));
  jogo.fase->inimigos.push_back(std::make_unique<Inimigo>("gato"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra arvore.cpp -o arvore && ./arvore
```

```text saída
o jogo fecha
  a fase acaba
    aspirador sai
    gato sai
```

Ninguém escreveu uma linha de limpeza. A `main` terminou, o jogo soltou a fase, a fase soltou os inimigos. Trocar de fase é `jogo.fase = std::make_unique<Fase>();`, e a antiga desaparece com tudo o que tinha.

## Quem empresta tem de durar mais

A regra do empréstimo é uma só: **o emprestado não pode viver mais que o dono**. Passar para uma função respeita isso sempre, porque a função termina antes. O perigo está em **guardar**:

```cpp guardou.cpp
#include <print>
#include <string>
#include <string_view>

std::string montarNome(int n) { return "robo-de-limpeza-" + std::to_string(n); }

int main() {
  std::string_view certo = "texto fixo do programa";
  std::string_view errado = montarNome(7);
  std::println("{}", certo);
  std::println("{}", errado);
}
```

```bash
g++ -std=c++23 -Wall -Wextra -g -fsanitize=address guardou.cpp -o guardou && ./guardou
```

```text saída
texto fixo do programa
ERROR: AddressSanitizer: heap-use-after-free on address 0x… at pc 0x… bp 0x… sp 0x…
    #10 0x… in main guardou.cpp:11
```

O relatório verdadeiro é bem mais longo; aqui ficaram só as linhas que importam. O `std::string_view` **não guarda** o texto: ele aponta para o de alguém. Na linha do `errado`, esse alguém era um texto temporário, que morreu no fim da própria linha. O vizinho se mudou, e a escada foi junto.

Tipos que são empréstimo, mesmo sem ter `*` nem `&` no nome:

- `std::string_view`, uma janela para um texto.
- `std::span`, uma janela para uma lista.
- Iteradores, como os que `begin()` devolve.
- Lambdas que capturam por referência, com `[&]`.

Use todos como **parâmetro**. Pense duas vezes antes de pôr um deles como campo de uma `struct`.

## Descobrir o dono

**Três perguntas para cada objeto**

```fluxo
Quem o criou? | Costuma ser o primeiro dono
Alguém precisa dele depois que o criador termina? | Se sim, entregue a posse
Quem só olha? | Recebe referência e não guarda
```

Se a resposta para "quem é o dono?" for "depende" ou "acho que os dois", o desenho ainda não está pronto. Vale desenhar a árvore em papel antes de mexer no código.

> [!nao] Rust escreveu a regra na linguagem
>
> Em Rust, posse e empréstimo são conferidos pelo compilador, e um empréstimo que dura demais nem compila. Em C++ você segue as mesmas regras por disciplina, com a ajuda dos tipos, dos avisos e dos sanitizers.

> [!atencao] Não devolva a chave da gaveta
>
> Um método que devolve `Inimigo*` tirado de dentro do objeto empresta algo que pode sumir na linha seguinte. Diga no nome e na documentação até quando vale: "até a próxima chamada de atualizar". Melhor ainda: devolva uma cópia ou um número de identificação.
