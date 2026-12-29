> [!definicao]
>
> A linguagem **C** está no núcleo do Linux, no OpenSSL e no interpretador do Python. Nela, a memória é uma fila de casinhas numeradas, e **ninguém confere** se você passou do seu espaço. Falhas de **memória** nascem daí.

> [!analogia] As vagas do estacionamento
>
> Cada carro tem a sua **vaga**, pintada no chão. A tinta não segura ninguém. Se chega uma **caminhonete** comprida, ela ocupa a vaga dela e **metade da vizinha**, e amassa o carro que estava ali. Pior: às vezes o carro amassado só é percebido **horas depois**, pelo dono, que não faz ideia de quem foi.

```animacao
vagas-do-estacionamento-cy
```

## Casinhas em fila

Um vetor de três números, e onde cada um mora:

```text
a[0]=10 em 0x7ffc2952065c
a[1]=20 em 0x7ffc29520660
a[2]=30 em 0x7ffc29520664
```

Os endereços andam de **4 em 4**, o tamanho de um `int`. Logo depois do último existe outra coisa. O C não avisa. Compare com o Python, que confere sempre: `IndexError: list index out of range`.

| Lugar | O que guarda | Quem cuida |
| --- | --- | --- |
| **Pilha** (*stack*) | Variáveis da função | Some sozinha quando a função termina |
| **Monte** (*heap*) | O que você pediu com `malloc` | Você devolve com `free`, uma vez só |

## O estouro

```c copia.c
#include <stdio.h>
#include <string.h>

int main(int argc, char **argv) {
    char turma[8];
    if (argc != 2) return 2;
    strcpy(turma, argv[1]);
    printf("turma: %s\n", turma);
    return 0;
}
```

São oito casinhas. O `strcpy` copia até achar o fim do texto, **sem perguntar se cabe**. Com `7B`, funciona. Com `turma-da-manha-inteira`, são 23 bytes, contando o zero que marca o fim.

**Impacto.** No melhor caso, o programa cai. No pior, o que foi escrito por cima muda o rumo do programa. Por isso “estouro de buffer” costuma vir com nota alta nos avisos.

## Achar durante os testes

O **AddressSanitizer** põe cercas em volta de cada variável:

```bash
gcc -g -O1 -U_FORTIFY_SOURCE -fsanitize=address,undefined copia.c -o asan
./asan turma-da-manha-inteira
```

```text (resumido)
ERROR: AddressSanitizer: stack-buffer-overflow
WRITE of size 23
    #1 in main /lab/c/copia.c:7
    [32, 40) 'turma' (line 5) <== Memory access at offset 40 overflows this variable
```

Tipo do erro, tamanho, linha e o nome da variável. Desligamos o `_FORTIFY_SOURCE` só neste teste, porque ele interrompia antes, com menos detalhes.

## Corrigir

```c copia_segura.c
#include <stdio.h>

int main(int argc, char **argv) {
    char turma[8];
    if (argc != 2) return 2;
    int n = snprintf(turma, sizeof turma, "%s", argv[1]);
    if (n < 0 || (size_t)n >= sizeof turma) {
        fputs("turma longa demais\n", stderr);
        return 1;
    }
    printf("turma: %s\n", turma);
    return 0;
}
```

O `snprintf` recebe o **tamanho** e nunca passa dele. E ele conta quanto **precisaria**: se for mais do que cabe, recusamos. Cortar o texto calado seria trocar uma falha por outra.

## Usar depois de devolver

```c devolvida.c (trecho)
    char *nome = malloc(16);
    if (!nome) return 1;
    strcpy(nome, "Lia");
    free(nome);
    printf("aluna: %s\n", nome);
```

Depois do `free`, aquele espaço pode ser entregue a **outra** parte do programa. É o *use-after-free*. O próprio compilador percebeu, com `-Wall -O2`:

```text
devolvida.c:10:5: warning: pointer 'nome' used after 'free' [-Wuse-after-free]
```

Em programas grandes, o `free` e o uso ficam em arquivos diferentes, e o aviso não aparece. O AddressSanitizer mostra os três momentos: onde foi usado, onde foi devolvido e onde foi pedido.

## A rede de proteção

Compilamos o programa **com defeito** com as proteções ligadas:

| Proteção | O que faz | O que apareceu |
| --- | --- | --- |
| `-D_FORTIFY_SOURCE=3` | Confere o tamanho nas funções conhecidas | `*** buffer overflow detected ***: terminated` |
| `-fstack-protector-strong` | Põe um valor secreto na pilha e confere na saída | `*** stack smashing detected ***: terminated` |

O programa **morreu**, com código 134. Para o usuário, é uma queda. Para a segurança, é muito melhor do que continuar com a memória estragada.

**Como aparece nos logs.** Essas duas frases, ou um processo encerrado por `SIGABRT` ou `SIGSEGV` várias vezes seguidas com entradas estranhas. Não trate como “caiu de novo, reinicia”.

- [ ] Compilo com `-Wall -Wextra` e não ignoro avisos
- [ ] Os testes rodam com o AddressSanitizer
- [ ] Toda cópia recebe o tamanho do destino
- [ ] Cada `malloc` tem um dono e um `free`

> [!nao] Publicar com o AddressSanitizer ligado
>
> Ele deixa o programa mais lento, gasta mais memória e foi feito para testes. Em produção, use as proteções da tabela, que custam pouco.

> [!atencao] O melhor conserto é não precisar dele
>
> Python, Go, Java e [Rust](/conceitos/o-que-e-rust) conferem os limites por você. Para código novo que recebe dados de fora, prefira uma delas. O C que já existe continua precisando de gente que o entenda, e de atualizações em dia.
