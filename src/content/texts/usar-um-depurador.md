> [!definicao]
>
> Um **depurador** (*debugger*) é um programa que controla outro: executa, **pausa**, mostra a memória e deixa continuar. Foi feito para achar erros. Para quem analisa, serve para ver um valor **depois** de o próprio programa tê-lo decifrado. No Linux, o clássico é o **GDB**; no Windows, o **x64dbg**.

> [!analogia] Estátua!
>
> Todo mundo dança. Quando alguém grita “estátua!”, param como estão: um com o braço no ar, outro escondendo uma **bala** na mão. No meio da dança, ninguém via. Parados, dá para andar entre eles e olhar cada mão. Depois, a música volta.

```animacao
brincadeira-de-estatua
```

:::perigo
Diferente do Ghidra, o depurador **executa** a amostra. Tudo o que vale para a [análise dinâmica](/conceitos/analise-dinamica-arquivos-processos-e-rede) vale aqui: laboratório fechado e *snapshot*.
:::

## O essencial

| No GDB | Faz |
| --- | --- |
| `break nome` | parar ao entrar em uma função |
| `run` | começar |
| `continue` | seguir até a próxima parada |
| `stepi` | uma única instrução |
| `finish` | terminar a função atual e parar |
| `info registers` | ver os registradores |
| `x/s endereço` | ler um **texto** na memória |
| `bt` | quem chamou quem |

## Ler o segredo

A amostra guarda um nome disfarçado. Em vez de desfazer o XOR, deixamos que **ela** desfaça. A função `avisa` recebe o nome já aberto. Paramos ali:

```bash
gdb -q -batch -ex 'break avisa' -ex 'run' -ex 'x/s $rdi' -ex 'bt' ./leitor
```

```text saída
Breakpoint 1, 0x… in avisa ()
0x7ff…:	"pulso.exemplo.invalid"
#0  0x… in avisa ()
#1  0x… in main ()
```

Por que `$rdi`? No Linux de 64 bits, há um combinado: o **primeiro** parâmetro de uma função vai nesse registrador. O segundo vai em `rsi`; o terceiro, em `rdx`. No Windows, a ordem é `rcx`, `rdx`, `r8`, `r9`.

Isso funciona até quando a cifra é de verdade. O programa **tem** a chave. Basta estar lá no momento certo.

## E se tivesse dado certo?

Sem rede, ele diz “sem rede, tento depois”. Queremos ver o outro caminho, sem montar um servidor. A função `avisa` devolve 0 quando dá certo. Deixamos terminar e **trocamos** a resposta:

```bash
gdb -q -batch -ex 'break avisa' -ex 'run' -ex 'finish' \
  -ex 'print $eax' -ex 'set $eax = 0' -ex 'continue' ./leitor
```

```text saída
$1 = -1
Leitor de PDF Rapido 3.0
pronto
[Inferior 1 (process 5053) exited normally]
```

A função devolveu **-1**, erro. Trocamos por 0, e o programa seguiu achando que deu certo. É assim que se passa por “só rodo se for terça-feira” ou “só rodo se não houver depurador”.

Mudar a execução muda a **observação**. Anote sempre: “com o retorno alterado, o programa exibiu…”.

## Boas paradas

| Quero saber | Pare em |
| --- | --- |
| com quem fala | `connect`, `getaddrinfo` |
| o que grava | `fopen`, `open`, `write` |
| o que executa | `execve`, `system` |
| o texto aberto | logo **depois** da função que decifra |
| o programa desempacotado | no salto para o código recém-escrito |

No Windows, os nomes mudam: `CreateFileW`, `CreateProcessW`, `InternetConnectW`.

O último item é o jeito geral de vencer um [empacotador](/conceitos/empacotados-e-ofuscados): deixe-o abrir tudo na memória e copie dali.

## Eles sabem que você está aí

Alguns programas verificam se há um depurador e mudam de comportamento. Podem perguntar ao sistema, ou medir o **tempo**: entre duas linhas, um humano pausando leva segundos. O x64dbg tem um complemento, o ScyllaHide, que disfarça. E ver a verificação já é um achado para o relatório.

## Junto com o Ghidra

Um mostra o mapa; o outro, o trânsito. O caminho comum:

1. No Ghidra, ache a função que interessa.
2. No depurador, pare nela e veja valores reais.
3. Volte ao Ghidra e **renomeie** com o que descobriu.

Os endereços mudam a cada execução, por uma proteção chamada **ASLR**. Compare os últimos dígitos, ou peça ao depurador para usar o nome da função.

- [ ] Snapshot antes da primeira execução
- [ ] Paradas escolhidas a partir da análise estática
- [ ] Cada valor alterado, anotado
- [ ] Segredos achados repassados aos indicadores

> [!nao] Passo a passo desde o começo
>
> São milhões de instruções. Ponha uma parada perto do que interessa e use `continue`.

> [!atencao] Um roteiro vale ouro
>
> Escreva os comandos em um arquivo e rode com `gdb -x roteiro.gdb`. Chegou a versão 4 da amostra? Em um minuto, você tem o nome novo.
