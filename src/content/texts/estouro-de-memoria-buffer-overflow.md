> [!definicao]
>
> Um **buffer** é um pedaço de memória com tamanho certo, para guardar algo por um tempo. Há **estouro** (*overflow*) quando o programa escreve **mais do que cabe**. O excesso não some: cai em cima do que estava ao lado. No catálogo, é o **CWE-787** e seus parentes.

> [!analogia] A jarra e o copo na bandeja
>
> O copo enche e você continua servindo. O suco passa da borda, corre pela bandeja e molha o bilhete que estava ao lado. A jarra não sabe o tamanho do copo. Quem serve é que precisava olhar.

```animacao
jarra-e-copo
```

## Por que o vizinho importa

Quando uma função é chamada, o programa guarda na **pilha** as variáveis dela e um **endereço de volta**, que diz para onde ir quando ela terminar.

```text
antes:   [ nome: 8 espaços ][ guarda ][ endereço de volta ]
depois:  [ Maria Ap][arecida ][ da Silva... ]
```

Se o texto for comprido o bastante, ele cobre o endereço de volta. O programa termina a função e pula para um lugar que não existe, e cai. O perigo é alguém escolher **com cuidado** o que cai ali. Essa parte fica nos cursos de laboratório. Aqui interessa a causa e o que a impede.

## Ver o freio funcionando

```c cracha.c
#include <stdio.h>
#include <string.h>

static void cracha(const char *nome) {
    char espaco[8];
    strcpy(espaco, nome);              /* copia até o fim, sem olhar o tamanho */
    printf("crachá: %s\n", espaco);
}

int main(int argc, char **argv) {
    cracha(argc > 1 ? argv[1] : "Ana");
    puts("fim normal");
    return 0;
}
```

```text saída
$ ./cracha "Ana"
crachá: Ana
fim normal
(código 0)
$ ./cracha "Maria Aparecida da Silva"
crachá: Maria Aparecida da Silva
*** stack smashing detected ***: terminated
(encerrado pelo sistema, código 134)
```

O nome comprido **coube na tela** e estragou a memória. O programa só foi parado porque o compilador pôs um valor-guarda, o **canário**, entre as variáveis e o endereço de volta. Antes de voltar, ele confere o guarda. Se mudou, para tudo.

Note que ele imprimiu antes de cair. Sem o guarda, poderia ter seguido como se nada fosse.

## A correção

```c cracha_ok.c
#include <stdio.h>

static void cracha(const char *nome) {
    char espaco[8];
    int queria = snprintf(espaco, sizeof espaco, "%s", nome);
    if (queria >= (int)sizeof espaco) {
        printf("recusado: %d letras, cabem %zu\n", queria, sizeof espaco - 1);
        return;
    }
    printf("crachá: %s\n", espaco);
}

int main(int argc, char **argv) {
    cracha(argc > 1 ? argv[1] : "Ana");
    puts("fim normal");
    return 0;
}
```

```text saída
crachá: Ana
fim normal
recusado: 24 letras, cabem 7
fim normal
```

A função agora sabe o tamanho do copo, e **recusa**. Cortar em silêncio seria outro defeito: um crachá escrito “Maria A” para três pessoas.

## As proteções em volta

| Proteção | Faz | Quem liga |
| --- | --- | --- |
| **Canário** | percebe a escrita antes de voltar | compilador |
| **NX / DEP** | dados não podem ser executados | processador e sistema |
| **ASLR** | os endereços mudam a cada execução | sistema |
| **PIE** | o próprio programa também muda de lugar | compilador |
| **RELRO** | tabelas internas viram só leitura | compilador |
| **CET** | pilha de sombra com cópia dos endereços | processador, sistema e compilador |

Cada uma dificulta. Juntas, transformam a maioria das tentativas em **queda** do programa. Queda ainda é problema, porque tira o serviço do ar.

```bash
cat /proc/sys/kernel/randomize_va_space
readelf -lW cracha_ok | grep -E 'GNU_STACK|GNU_RELRO'
```

```text saída
2
  GNU_STACK      0x000000 0x0000000000000000 0x0000000000000000 0x000000 0x000000 RW  0x10
  GNU_RELRO      0x002da0 0x0000000000003da0 0x0000000000003da0 0x000260 0x000260 R   0x1
```

O `2` é o ASLR completo. A linha `GNU_STACK` traz `RW`, sem `E` de executável.

## Cortar pela raiz

Python, Java, Go, JavaScript e C# conferem o tamanho em cada acesso. [Rust](/conceitos/memoria-segura-por-que-rust-ajuda) também, e ainda controla o uso de memória já liberada, sem coletor de lixo.

```text saída
IndexError: bytearray index out of range
```

Um erro limpo, no lugar certo. Por isso agências de governo recomendam linguagens com memória segura para código novo. O que continua em C e C++ são sistemas operacionais, navegadores e aparelhos: justamente os que você **atualiza**.

## O que cabe a você

**Se escreve em C ou C++:**

- [ ] sem `strcpy`, `sprintf`, `gets`; avisos do compilador como erro;
- [ ] proteções ligadas na versão final;
- [ ] AddressSanitizer e [fuzzing](/conceitos/fuzzing-jogar-lixo-ate-quebrar) nos testes.

**Se só usa:**

- [ ] atualizações em dia, primeiro em navegador e no que atende a rede;
- [ ] serviço com pouca permissão, isolado;
- [ ] quedas repetidas do mesmo programa investigadas.

## Reconhecer

Mensagens como `stack smashing detected` e `segfault` no registro do sistema, em série, no mesmo serviço, depois de pedidos de uma origem: alguém pode estar tentando. Pode também ser só defeito. Nos dois casos, há algo para corrigir.

> [!nao] Só a queda
>
> O programa roda com um nome comum e é parado pela proteção. Não há exemplo de como desviar a execução. Quem quer estudar isso encontra trilhas próprias no TryHackMe, no Hack The Box e no pwn.college.

> [!atencao] Nome comprido em todo campo
>
> No ambiente de teste, cadastre alguém com 300 letras no nome. O teste é simples e continua achando defeito em 2026, em qualquer linguagem.

## Fontes

- [CWE-787](https://cwe.mitre.org/data/definitions/787.html)
- [OpenSSF: opções de compilação que reforçam C e C++](https://best.openssf.org/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.html)
