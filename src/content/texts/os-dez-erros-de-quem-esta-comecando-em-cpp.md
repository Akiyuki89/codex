> [!definicao]
>
> Todo mundo que aprende C++ passa pelos mesmos tropeços. Esta página junta os **dez mais comuns**, com o sintoma, a causa e o conserto. Serve para ler uma vez agora e para voltar quando algo estiver estranho.

> [!analogia] O mural dos dedos martelados
>
> Na parede da oficina há um **mural** com desenhos de dedos enfaixados. Cada aprendiz que se machuca desenha o que aconteceu, para o próximo não repetir. Ninguém tem vergonha: o primeiro desenho, já amarelado, é **do próprio seu Tião**.

```animacao
mural-dos-dedos-martelados-cpp
```

## Os dez, de uma vez

| | Erro | Sintoma |
| --- | --- | --- |
| 1 | `if (x = 5)` | A condição é sempre verdadeira |
| 2 | Variável sem valor inicial | Número absurdo que muda a cada vez |
| 3 | `1 / 2` | Dá zero |
| 4 | `i <= tamanho` | Lê um item que não existe |
| 5 | `;` depois do `if` ou do `for` | O bloco roda sempre, ou uma vez só |
| 6 | Esquecer o `&` no parâmetro | A função "não altera nada" |
| 7 | `cin >>` antes de `getline` | A segunda pergunta é pulada |
| 8 | Esquecer o `break` no `switch` | Faz o caso certo **e** o de baixo |
| 9 | Chamar a função sem `()` | Nada acontece |
| 10 | Rodar o programa antigo | A mudança "não funciona" |

## Os que o compilador conta

Este programa tem quatro dos dez. Ele compila. Veja o que os avisos dizem:

```cpp quatro.cpp
#include <print>

void tocarSom() { std::println("bip"); }

int main() {
  int vida = 10;
  int bonus;

  if (vida = 5) std::println("vida baixa");
  int total = vida + bonus;
  for (int i = 0; i < 3; ++i);
    std::println("vai aparecer três vezes?");
  tocarSom;
  return total > 1000000;
}
```

```bash
g++ -std=c++23 -Wall -Wextra quatro.cpp -o quatro 2>&1 | grep warning
```

```text saída
quatro.cpp:9:12: warning: suggest parentheses around assignment used as truth value [-Wparentheses]
quatro.cpp:11:3: warning: this ‘for’ clause does not guard... [-Wmisleading-indentation]
quatro.cpp:13:3: warning: statement is a reference, not call, to function ‘tocarSom’ [-Waddress]
quatro.cpp:13:3: warning: statement has no effect [-Wunused-value]
quatro.cpp:10:7: warning: ‘bonus’ is used uninitialized [-Wuninitialized]
```

Um `;` depois do `for` encerrou o laço ali. E `tocarSom`, sem parênteses, só cita o nome da função, sem chamá-la. Com `-Wall -Wextra`, tudo isso aparece em segundos.

## Os que ninguém conta

Estes compilam sem um pio e dão o resultado errado:

```cpp calados.cpp
#include <print>

void curar(int vida) { vida = vida + 50; std::print("(curando até {}) ", vida); }

int main() {
  int acertos = 1;
  int tiros = 2;
  double mira = acertos / tiros;
  std::println("mira: {}", mira);

  int vida = 10;
  curar(vida);
  std::println("vida: {}", vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra calados.cpp -o calados && ./calados
```

```text saída
mira: 0
(curando até 60) vida: 10
```

A mira deveria ser 0.5, e a vida, 60. Os consertos:

| Erro | Conserto | Detalhes |
| --- | --- | --- |
| Divisão de inteiros | `static_cast<double>(acertos) / tiros` | [Operadores e conversões](/conceitos/operadores-e-conversoes-em-cpp) |
| Falta o `&` | `void curar(int& vida)` | [Parâmetros](/conceitos/parametros-por-valor-e-por-referencia-em-cpp) |

## O que o vigia encontra

Passar do fim da lista costuma ficar calado. Há um vigia que confere os colchetes, e no GCC 15 ele já vem ligado quando você compila sem otimização:

```cpp vigia.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> itens{10, 20, 30};
  int soma = 0;
  for (std::size_t i = 0; i <= itens.size(); ++i) soma += itens[i];
  std::println("{}", soma);
}
```

```bash
g++ -std=c++23 -g vigia.cpp -o vigia && ./vigia
```

```text saída
Assertion '__n < this->size()' failed.
```

A mensagem completa é maior; esta é a parte que importa. Ela diz que o índice `__n` deveria ser menor que o tamanho, e não foi: o `<=` do laço deveria ser `<`.

Em compiladores mais antigos, ou compilando com `-O2`, esse vigia dorme. Aí entra o `-fsanitize=address`, que encontra o mesmo erro e muitos outros de memória.

## Roteiro para quando nada faz sentido

**Antes de mudar qualquer coisa**

```fluxo
Compile de novo | O programa rodado é o do texto atual?
Ligue -Wall -Wextra | E leia o primeiro aviso
Ligue -fsanitize=address,undefined | E rode outra vez
Mostre os valores | Um println antes da linha suspeita
Corte ao meio | Tire metade do programa. O erro continua?
```

O último passo é o mais útil. Ao reduzir o programa até sobrarem dez linhas, quase sempre você acha o erro sozinho. Se não achar, tem dez linhas prontas para mostrar a alguém.

> [!nao] O décimo
>
> Salvar o arquivo e rodar sem compilar parece bobo, e acontece com gente de vinte anos de estrada. Junte os comandos em uma linha só, com `&&`, e o problema acaba.

> [!atencao] Copiar sem ler
>
> Trechos da internet, e também os escritos por inteligência artificial, trazem estes mesmos erros. Antes de colar, passe a lista de dez com o dedo. Depois de colar, compile com avisos.
