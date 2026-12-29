> [!definicao]
>
> **Argumentos** são informações que você entrega ao programa **no momento de ligá-lo**, na mesma linha do comando. Eles chegam em `args`, uma fileira de textos.

> [!analogia] O bilhete na agenda
>
> A mãe escreve na agenda: “**hoje sai mais cedo, às 11h**”. A criança entrega na **porta**, ao chegar. A professora já começa o dia sabendo. Não precisa interromper a aula para perguntar. `readln` é perguntar no meio da aula. Argumento é o bilhete entregue na entrada.

```animacao
bilhete-na-agenda-java
```

## Receber o recado

```java Etiqueta.java
void main(String[] args) {
    IO.println("Recebi " + args.length + " argumento(s)");
    IO.println("Primeiro: " + args[0]);
    IO.println("Segundo:  " + args[1]);
}
```

Agora o `main` tem algo entre os parênteses. É ali que os recados chegam:

```bash
java Etiqueta.java coxinha 3
```

```text saída
Recebi 2 argumento(s)
Primeiro: coxinha
Segundo:  3
```

| Escrito | Vai para |
| --- | --- |
| `java` | É o comando |
| `Etiqueta.java` | É o programa |
| `coxinha` | `args[0]` |
| `3` | `args[1]` |

Os colchetes de `String[]` querem dizer “**vários** textos em fila”.

## Faltou algum

```bash
java Etiqueta.java coxinha
```

```text saída
Recebi 1 argumento(s)
Primeiro: coxinha
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 1 out of bounds for length 1
	at Etiqueta.main(Etiqueta.java:4)
```

“Posição 1 fora dos limites, para tamanho 1.” Com um argumento, só existe a posição **0**.

Por isso, confira antes:

```java Seguro.java
void main(String[] args) {
    if (args.length < 2) {
        IO.println("Uso: java Seguro.java <item> <quantidade>");
        return;
    }
    int quantidade = Integer.parseInt(args[1]);
    IO.println(quantidade + "x " + args[0]);
}
```

```bash
java Seguro.java
java Seguro.java "suco de uva" 2
```

```text saída
Uso: java Seguro.java <item> <quantidade>
2x suco de uva
```

`return` encerra o `main` ali mesmo. Mostrar uma linha de **uso** é gentileza com quem não sabe os argumentos.

E repare nas **aspas** em `"suco de uva"`. Sem elas, chegariam três recados: `suco`, `de` e `uva`.

## Perguntar ou receber?

| | Teclado | Argumento |
| --- | --- | --- |
| Quando | Durante o programa | No começo |
| Bom para | Conversar com alguém | Rodar sozinho, de madrugada, por um robô |
| Exemplo | “Qual a mesa?” | `gerar-relatorio 2026-12` |

Programas que rodam em servidores usam argumentos, porque não há ninguém no teclado para responder.

## Na IDE

Não há linha de comando, e sim um campo. No IntelliJ: menu ao lado do botão verde, *Edit Configurations*, campo **Program arguments**.

- [ ] Sei em qual posição cada palavra chega
- [ ] Confiro `args.length` antes de ler
- [ ] Uso aspas quando há espaço

> [!nao] Passar senha como argumento
>
> A linha de comando fica no histórico do terminal e aparece na lista de programas em execução. Para segredos, use variáveis de ambiente ou um cofre.

> [!atencao] args não é obrigatório
>
> No arquivo compacto, `void main()` sem nada também serve. No jeito clássico, `String[] args` precisa estar lá, mesmo sem uso, nas versões anteriores à 25.
