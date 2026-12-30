> [!definicao]
>
> Esta **missão** fecha o módulo. Você recebe um programa pequeno e descobre, de fora para dentro, o que ele faz. É inofensivo de propósito: só grava na pasta `saida` e só conversa com `127.0.0.1`.

> [!analogia] O cofrinho sem chave
>
> Alguém deu um cofrinho e perdeu a chave. Dá para quebrar com um martelo. Ou balançar: há moedas e um **papel**. Olhar pela fenda: o papel é azul. Virar de cabeça para baixo, e nada sai. Aí você nota um botão embaixo do pé, e a portinha só abre com o botão **apertado**.

```animacao
cofrinho-sem-chave
```

## Preparar

Em uma [máquina virtual](/conceitos/o-que-e-uma-maquina-virtual) com Ubuntu ou Debian:

```bash
sudo apt install gcc binutils file gdb strace yara python3
```

Copie o código abaixo para `relogio.c` **sem ler**. Ele entrega a resposta. Melhor ainda: peça a um colega que compile e lhe dê só o programa.

```c relogio.c
/* Amostra INOFENSIVA. Só escreve em ./saida e só fala com 127.0.0.1 */
#include <arpa/inet.h>
#include <stdio.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

static const unsigned char a[] = {0x50, 0x46, 0x50, 0x5c, 0x1d, 0x56, 0x4b, 0x56, 0x5e, 0x43, 0x5f, 0x5c, 0x1d, 0x5a, 0x5d, 0x45, 0x52, 0x5f, 0x5a, 0x57};
static const unsigned char b[] = {0x1c, 0x5b, 0x5c, 0x41, 0x52};

static void abre(const unsigned char *de, size_t n, char *para) {
    for (size_t i = 0; i < n; i++) para[i] = de[i] ^ 0x33;
    para[n] = '\0';
}

int fala(const char *quem, const char *onde) {
    char p[200];
    struct sockaddr_in d = {.sin_family = AF_INET, .sin_port = htons(8098)};
    inet_pton(AF_INET, "127.0.0.1", &d.sin_addr);
    int s = socket(AF_INET, SOCK_STREAM, 0);
    if (connect(s, (struct sockaddr *)&d, sizeof d) != 0) return 1;
    snprintf(p, sizeof p, "GET %s HTTP/1.1\r\nHost: %s\r\nUser-Agent: RelogioDeMesa/1\r\nConnection: close\r\n\r\n", onde, quem);
    if (write(s, p, strlen(p)) < 0) return 1;
    close(s);
    return 0;
}

int main(void) {
    char quem[40], onde[16], hora[16];
    time_t t = time(NULL);
    strftime(hora, sizeof hora, "%H:%M", localtime(&t));
    printf("Relogio de mesa: %s\n", hora);
    if (access("treino.txt", F_OK) != 0) return 0;
    mkdir("saida", 0755);
    FILE *f = fopen("saida/.cuco", "a");
    if (f) { fprintf(f, "%s\n", hora); fclose(f); }
    abre(a, sizeof a, quem);
    abre(b, sizeof b, onde);
    return fala(quem, onde);
}
```

```bash
gcc -O1 -o relogio relogio.c && rm relogio.c
```

## As perguntas

1. O que é o arquivo, e que textos ele carrega?
2. Ele mostra a hora. O que mais ele **sabe** fazer?
3. Rode e observe. Aconteceu algo além da hora?
4. Se não, **o que** ele está esperando?
5. Com quem ele fala, e o que diz?
6. Escreva uma regra YARA e teste.
7. Relatório, em uma página.

Pare aqui. Uma hora é um bom tempo.

## Solução

**1 e 2. Parado.**

```bash
strings -n 5 relogio
```

```text saída
fopen
socket
strlen
mkdir
strftime
localtime
fclose
connect
access
write
inet_pton
127.0.0.1
Relogio de mesa: %s
treino.txt
saida
saida/.cuco
GET %s HTTP/1.1
Host: %s
User-Agent: RelogioDeMesa/1
Connection: close
```

Para um relógio, há rede (`connect`), pasta (`mkdir`), um arquivo oculto e um pedido HTTP com `Host: %s` e até o **caminho** em branco: `GET %s`. Dois textos preenchidos na hora. E um nome que não combina com nada: `treino.txt`, junto da função `access`, que pergunta “este arquivo existe?”.

Hipótese escrita: *fala com alguém, se `treino.txt` existir.*

**3. Rodando.**

```bash
strace -e trace=access,openat,mkdir,connect ./relogio
```

```text saída
Relogio de mesa: HH:MM
access("treino.txt", F_OK)              = -1 ENOENT (No such file or directory)
+++ exited with 0 +++
```

Só a hora. E a prova da espera: perguntou por `treino.txt`, ouviu “não existe” e foi embora.

**4. Apertando o botão.** Criamos o arquivo, e ligamos um servidor falso na porta **8098** (o de [fingir a internet](/conceitos/fingir-a-internet), com a porta trocada):

```bash
touch treino.txt
python3 vovo.py &
strace -e trace=access,openat,mkdir,connect ./relogio
cat ouvido.txt
```

```text saída
access("treino.txt", F_OK)              = 0
mkdir("saida", 0755)                    = 0
openat(AT_FDCWD, "saida/.cuco", O_WRONLY|O_CREAT|O_APPEND, 0666) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(8098), sin_addr=inet_addr("127.0.0.1")}, 16) = 0

GET /hora
  Host: cuco.exemplo.invalid
  User-Agent: RelogioDeMesa/1
  Connection: close
```

**5.** Fala com `cuco[.]exemplo[.]invalid`, pede `/hora` e se apresenta como `RelogioDeMesa/1`.

Confirmando por outro caminho, sem rede nem servidor:

```bash
gdb -q -batch -ex 'break fala' -ex 'run' -ex 'x/s $rdi' -ex 'x/s $rsi' ./relogio
```

```text saída
0x7ff…:	"cuco.exemplo.invalid"
0x7ff…:	"/hora"
```

**6. A regra.**

```text relogio.yar
rule Relogio_Cuco
{
    meta:
        descricao = "Amostra de estudo, relogio que avisa por HTTP"
        confianca = "alta"
    strings:
        $a = "RelogioDeMesa/"
        $b = "/.cuco"
        $c = ".exemplo.invalid" xor(0x01-0xff)
        $d = "treino.txt"
    condition:
        uint32(0) == 0x464c457f and filesize < 1MB and 2 of them
}
```

```text saída
Relogio_Cuco relogio
  em $a: RelogioDeMesa/
  em $b: /.cuco
  em $c: \x1DVKV^C_\\x1DZ]ER_ZW
  em $d: treino.txt
arquivos bons acusados: 0
```

O `xor` achou o texto cifrado sem que disséssemos a chave.

**7. O relatório.**

```text relatorio.md
RESUMO    Programa para Linux que mostra a hora. Se existir um arquivo chamado
          treino.txt na pasta, grava a hora em saida/.cuco e avisa um servidor.
          Não vimos instalação permanente nem leitura de outros arquivos.
OBSERVADO 1. Pergunta por treino.txt e, sem ele, só mostra a hora   (strace)
          2. Acrescenta a hora em saida/.cuco                       (strace)
          3. GET /hora para cuco[.]exemplo[.]invalid                (servidor falso)
          4. Nomes cifrados com XOR, chave 0x33                     (depurador, YARA)
INDICAR   domínio cuco[.]exemplo[.]invalid; arquivo .cuco;
          agente RelogioDeMesa/1
NÃO SEI   Se reage a outra resposta do servidor. Quem cria o treino.txt.
```

## Como você foi?

- [ ] Escreveu a hipótese **antes** de rodar
- [ ] Achou o `treino.txt` pelos textos ou pelo `strace`
- [ ] Confirmou o nome por **dois** caminhos
- [ ] Testou a regra em arquivos bons
- [ ] Escreveu o que não sabe

## A lição

Na primeira execução, ele pareceu honesto. Um antivírus automático que o rodasse por um minuto daria “limpo”. Quem leu os textos antes sabia que faltava alguma coisa. A parte parada e a parte em movimento **se completam**.

## De novo

- Troque a chave, os nomes e o gatilho. Um **dia da semana**, por exemplo.
- Compile com `-O2` e `strip`, que apaga os nomes das funções. O `break fala` não funciona mais: pare em `connect`.
- Passe pelo UPX.

> [!nao] Só com o que é seu
>
> O mesmo método, em um arquivo real, pede o [laboratório](/conceitos/um-laboratorio-que-nao-vaza) inteiro. Contêiner e coragem não bastam.

> [!atencao] Próximo degrau
>
> Os desafios antigos do [Flare-On](https://flare-on.com/) e as salas de análise do [TryHackMe](https://tryhackme.com/) têm amostras feitas para estudo, com soluções publicadas.
