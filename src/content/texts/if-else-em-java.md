> [!definicao]
>
> `if` quer dizer **se**. O programa faz uma pergunta e só executa o bloco **se** a resposta for `true`. `else` quer dizer **senão**, e cuida do outro caso.

> [!analogia] O guarda-chuva na porta
>
> Antes de sair, você olha pela janela. **Se** está chovendo, pega o guarda-chuva. **Senão**, se está sol forte, pega o boné. **Senão**, sai do jeito que está. Você olha a janela uma vez, segue **um** dos caminhos e pronto. Ninguém sai de guarda-chuva e boné “para garantir”.

```animacao
guarda-chuva-na-porta-java
```

## Se

```java Janela.java
void main() {
    boolean chovendo = true;

    if (chovendo) {
        IO.println("Pegue o guarda-chuva");
    }
    IO.println("Pode sair");
}
```

Rodando com `java Janela.java`:

```text saída
Pegue o guarda-chuva
Pode sair
```

Entre parênteses vai a **pergunta**. Entre chaves, o que fazer se a resposta for sim. Troque `true` por `false` e rode de novo: a primeira linha some, a última continua. Ela está **fora** das chaves, então acontece sempre.

## Se, senão

```java Troco.java
void main() {
    int pago = 10;
    int conta = 14;

    if (pago >= conta) {
        IO.println("Troco: " + (pago - conta));
    } else {
        IO.println("Faltam: " + (conta - pago));
    }
}
```

Rodando com `java Troco.java`:

```text saída
Faltam: 4
```

Um dos dois lados acontece. Nunca os dois, nunca nenhum.

## Vários caminhos

```java Desconto.java
void main() {
    int total = 65;

    if (total >= 100) {
        IO.println("Desconto de 10%");
    } else if (total >= 50) {
        IO.println("Suco grátis");
    } else {
        IO.println("Obrigada pela visita!");
    }
}
```

Rodando com `java Desconto.java`:

```text saída
Suco grátis
```

O Java testa **de cima para baixo** e para no primeiro sim. Com total 120, ele entra no primeiro e nem olha o segundo, embora 120 também seja maior que 50.

## A ordem muda o resultado

```java Trocado.java
void main() {
    int total = 120;

    if (total >= 50) {
        IO.println("Suco grátis");
    } else if (total >= 100) {
        IO.println("Desconto de 10%");
    }
}
```

Rodando com `java Trocado.java`:

```text saída
Suco grátis
```

O cliente de 120 perdeu o desconto. O caso mais **exigente** precisa vir primeiro.

## Sair cedo deixa mais limpo

Um `if` dentro de outro, dentro de outro, vira uma escada difícil de ler. Compare:

```java
if (aberto) {
    if (temMesa) {
        if (total > 0) {
            fecharConta();
        }
    }
}
```

```java
if (!aberto) return;
if (!temMesa) return;
if (total <= 0) return;
fecharConta();
```

O segundo resolve os impedimentos primeiro e segue em linha reta. `return` encerra o método ali.

## Sua vez

**Ingresso do parque**

```fluxo
Menor de 6 anos: grátis
De 6 a 12: meia
60 ou mais: meia
Os outros: inteira
```

Escreva com `if` e `else if`. Depois teste com 5, 6, 12, 13, 59 e 60. Os erros moram nas **bordas**.

- [ ] Sei por que só um bloco é executado
- [ ] Ponho o caso mais específico primeiro
- [ ] Testo os números das bordas

> [!nao] Ponto e vírgula depois do if
>
> `if (chovendo);` termina a ordem ali mesmo. O bloco seguinte acontece **sempre**. Compila, e parece feitiço.

> [!atencao] Use chaves sempre
>
> Com uma linha só, elas são opcionais. Um dia alguém acrescenta a segunda linha, alinha bonito e esquece as chaves: só a primeira fica dentro do `if`.
