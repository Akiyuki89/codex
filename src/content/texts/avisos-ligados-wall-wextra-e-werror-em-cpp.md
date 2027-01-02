> [!definicao]
>
> Um **aviso** (*warning*) é o compilador dizendo "isto é permitido, mas acho que você se enganou". As opções **`-Wall`** e **`-Wextra`** ligam a maior parte desses avisos. Desligados, o programa nasce do mesmo jeito, com o engano dentro.

> [!analogia] O detector de fumaça
>
> A cozinha funciona sem **detector de fumaça**. O almoço sai igual. A diferença aparece no dia em que o pano encosta no fogo: com o detector, um apito chato e um pano molhado; sem ele, você descobre pelo cheiro, tarde demais. O C++ vem com o detector instalado e **desligado**.

```animacao
detector-de-fumaca-cpp
```

## O mesmo programa, calado e falante

A Faísca deveria ganhar uma vida extra só quando as baterias chegassem a dez. Leia com atenção o `if`:

```cpp vida.cpp
#include <print>

int main() {
  int baterias = 2;
  int vidas;

  if (baterias = 10) {
    std::println("Vida extra!");
  }
  std::println("{} baterias", baterias);
}
```

Sem avisos:

```bash
g++ -std=c++23 vida.cpp -o vida && ./vida
```

```text saída
Vida extra!
10 baterias
```

Ela tinha 2 e ganhou a vida extra assim mesmo. E o compilador não disse nada. Agora com o detector ligado:

```bash
g++ -std=c++23 -Wall -Wextra vida.cpp -o vida
```

```text saída
vida.cpp: In function ‘int main()’:
vida.cpp:7:16: warning: suggest parentheses around assignment used as truth value [-Wparentheses]
    7 |   if (baterias = 10) {
      |       ~~~~~~~~~^~~~
vida.cpp:5:7: warning: unused variable ‘vidas’ [-Wunused-variable]
    5 |   int vidas;
      |       ^~~~~
```

Ele achou dois problemas:

- `baterias = 10` **guarda** dez. Para **comparar** é `==`, com dois sinais.
- A variável `vidas` foi criada e ninguém a usa. Pode ser sobra, pode ser esquecimento.

O nome entre colchetes, como `[-Wparentheses]`, é o nome daquele aviso. Serve para pesquisar.

## O que cada opção liga

| Opção | O que faz |
| --- | --- |
| `-Wall` | Os avisos mais certeiros. Apesar do nome (*all*, todos), não são todos |
| `-Wextra` | Mais um punhado que o `-Wall` deixou de fora |
| `-Wshadow` | Duas variáveis com o mesmo nome, uma escondendo a outra |
| `-Wconversion` | Número que pode perder um pedaço ao trocar de tipo |
| `-Wpedantic` | Uso de extensões que só aquele compilador aceita |
| `-Werror` | Todo aviso vira erro e o programa não nasce |

No MSVC, o equivalente a `-Wall -Wextra` é `/W4`, e o de `-Werror` é `/WX`.

## Com -Werror, não passa

```bash
g++ -std=c++23 -Wall -Wextra -Werror vida.cpp -o vida2 2>&1 | grep -E 'error|being'
ls vida2
```

```text saída
vida.cpp:7:16: error: suggest parentheses around assignment used as truth value [-Werror=parentheses]
vida.cpp:5:7: error: unused variable ‘vidas’ [-Werror=unused-variable]
cc1plus: all warnings being treated as errors
ls: cannot access 'vida2': No such file or directory
```

Repare no `error:` no lugar de `warning:`, e no programa `vida2`, que não existe.

```ramos
Devo usar -Werror?
Estou estudando -> Não precisa. Leia os avisos e conserte
Projeto de equipe, no servidor que confere tudo -> Sim. Aviso ignorado vira mil avisos
Biblioteca que outras pessoas vão compilar -> Não. Um compilador novo cria avisos novos e quebra o programa delas
```

## Quando o aviso está errado

Às vezes você criou a variável de propósito e ainda vai usá-la. Diga isso no código:

```cpp quieto.cpp
#include <print>

int main() {
  [[maybe_unused]] int fase = 1;
  std::println("Sem avisos.");
}
```

```bash
g++ -std=c++23 -Wall -Wextra quieto.cpp -o quieto && ./quieto
```

```text saída
Sem avisos.
```

`[[maybe_unused]]` quer dizer "talvez fique sem uso, e eu sei". É melhor do que desligar o aviso no projeto inteiro.

> [!atencao] Ligue no primeiro dia
>
> Em um projeto de um arquivo, aparecem dois avisos. Em um projeto de dois anos que nunca ligou, aparecem quatro mil, e ninguém mais lê. Comece com eles ligados e mantenha a contagem em zero.
