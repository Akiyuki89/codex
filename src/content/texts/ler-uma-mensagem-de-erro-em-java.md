> [!definicao]
>
> Uma **mensagem de erro** é o Java explicando por que parou. Ela traz três coisas: **onde** (arquivo e linha), **o quê** (o motivo) e, às vezes, **como chegou ali**.

> [!analogia] A carta devolvida
>
> A carta voltou. No envelope, um carimbo: “**número não existe**”, com a rua e o bairro. Você não rasga a carta nem jura que os Correios te odeiam. Lê o carimbo, vê que escreveu 512 no lugar de **521**, corrige e manda de novo. O carimbo irrita, mas já trouxe **metade do conserto**.

```animacao
carta-devolvida-java
```

## Dois momentos

| Quando | Como se chama | O programa rodou? |
| --- | --- | --- |
| Ao compilar | Erro de compilação | Não. O texto tem um problema |
| Ao executar | **Exceção** | Rodou até ali, e tropeçou |

## Erro ao compilar

Faltou um ponto e vírgula neste programa:

```java Pedido.java
void main() {
    int coxinhas = 3
    IO.println(coxinhas);
}
```

Rodando com `java Pedido.java`:

```text saída
Pedido.java:2: error: ';' expected
    int coxinhas = 3
                    ^
1 error
error: compilation failed
```

Vamos por partes:

- `Pedido.java:2` é o arquivo e a **linha 2**
- `';' expected` quer dizer “eu **esperava** um ponto e vírgula”
- A setinha `^` mostra **onde** faltou

As duas linhas finais só resumem. O conserto está nas três primeiras.

## O mais comum de todos

```java Total.java
void main() {
    int total = 21;
    IO.println(totla);
}
```

Rodando com `java Total.java`:

```text saída
Total.java:3: error: cannot find symbol
    IO.println(totla);
               ^
  symbol:   variable totla
  location: class Total
1 error
error: compilation failed
```

`cannot find symbol` significa “**não conheço esse nome**”. A linha `symbol` conta qual: `totla`. Era `total`. Dedo trocado, letra maiúscula ou algo que não foi criado.

## Um engano, muitas mensagens

Esquecer uma aspa ou uma chave pode gerar **dez** erros, porque o Java se perde dali em diante.

**Regra de ouro**

```fluxo
Suba até a PRIMEIRA mensagem
Conserte só ela
Compile de novo
As outras costumam sumir
```

## Erro ao executar

Aqui o texto está certo. O problema apareceu **durante**:

```java Divisao.java
void main() {
    IO.println("Vamos dividir a conta");
    dividir(40, 0);
}

void dividir(int conta, int pessoas) {
    IO.println(conta / pessoas);
}
```

Rodando com `java Divisao.java`:

```text saída
Vamos dividir a conta
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Divisao.dividir(Divisao.java:7)
	at Divisao.main(Divisao.java:3)
```

A primeira linha apareceu: o programa **rodou** até tropeçar. O resto se chama **stack trace**, o rastro de quem chamou quem:

- `ArithmeticException: / by zero`: o tipo e o motivo. Dividiu por zero
- `Divisao.java:7`: aconteceu na linha 7
- `Divisao.java:3`: e quem levou até lá foi a linha 3

A linha 7 só fez a conta. O **culpado** é a linha 3, que mandou zero pessoas. Leia de cima para baixo até achar onde a informação errada nasceu.

Aqui tirei algumas linhas internas do próprio Java. Em programas grandes, elas são dezenas. Procure **os nomes dos seus arquivos** e ignore o resto.

## Dicionário rápido

| Mensagem | Em português |
| --- | --- |
| `';' expected` | Faltou ponto e vírgula |
| `cannot find symbol` | Não conheço esse nome |
| `incompatible types` | Isto não cabe aí, como texto em caixa de número |
| `missing return statement` | Você prometeu devolver algo e não devolveu |
| `reached end of file while parsing` | Faltou fechar uma chave |
| `NullPointerException` | Você usou algo que estava vazio |
| `ArrayIndexOutOfBoundsException` | Posição que não existe na lista |

## Ainda travado?

1. Leia a mensagem **em voz alta**. Parece bobo, funciona
2. Olhe também a linha **anterior** à indicada
3. Explique o problema a alguém, ou a um patinho de borracha
4. Pesquise a mensagem, **sem** os nomes do seu programa

- [ ] Sei dizer se o erro foi ao compilar ou ao executar
- [ ] Acho o arquivo e a linha em cinco segundos
- [ ] Conserto só o primeiro, e rodo de novo

> [!nao] Mudar coisas no chute
>
> Trocar três linhas de uma vez pode sumir com o erro e criar outro. Uma mudança, um teste.

> [!atencao] O erro aponta onde foi notado
>
> Nem sempre é onde foi cometido. Se a linha 8 parece perfeita, o que falta costuma estar na 7.
