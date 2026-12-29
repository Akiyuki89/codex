> [!definicao]
>
> **Estouro** acontece quando o resultado de uma conta não cabe no tipo. Em Java, o número inteiro **dá a volta** e reaparece do outro lado, geralmente negativo, **sem erro nenhum**.

> [!analogia] O marcador de quilômetros
>
> O carro do vovô tem um marcador de **seis números**. Ele chegou a 999.999. Um quilômetro depois, mostra **000.000**. O carro não ficou novo! É só que não havia um sétimo espaço. Quem compra olhando apenas o marcador leva um susto. O `int` é esse marcador.

```animacao
marcador-do-carro-java
```

## Ver acontecer

```java Volta.java
void main() {
    int maximo = Integer.MAX_VALUE;
    IO.println(maximo);
    IO.println(maximo + 1);
}
```

Rodando com `java Volta.java`:

```text saída
2147483647
-2147483648
```

De dois bilhões positivos para dois bilhões **negativos**, somando um. Não apareceu mensagem, e o programa segue como se nada fosse.

## Um caso que parece inocente

Quantos milissegundos há em 30 dias?

```java Dias.java
void main() {
    int errado = 30 * 24 * 60 * 60 * 1000;
    long aindaErrado = 30 * 24 * 60 * 60 * 1000;
    long certo = 30L * 24 * 60 * 60 * 1000;

    IO.println(errado);
    IO.println(aindaErrado);
    IO.println(certo);
}
```

Rodando com `java Dias.java`:

```text saída
-1702967296
-1702967296
2592000000
```

A segunda linha engana muita gente. O resultado vai para um `long`, com espaço de sobra. Mas a **conta** foi feita só com `int`, e estourou **antes** de ser guardada.

O conserto é o `L` no primeiro número: ele contagia a conta inteira.

## Quando você quer ser avisado

```java Exato.java
void main() {
    int estoque = Integer.MAX_VALUE;
    int novo = Math.addExact(estoque, 1);
    IO.println(novo);
}
```

Rodando com `java Exato.java`:

```text saída
Exception in thread "main" java.lang.ArithmeticException: integer overflow
```

`Math.addExact`, `subtractExact` e `multiplyExact` fazem a conta e **param** se não couber. Um erro na hora vale mais do que um valor errado no relatório de sexta.

## Onde isso aparece na vida real

| Situação | Por que estoura |
| --- | --- |
| Tempo em milissegundos | Cresce rápido: 25 dias já passam do `int` |
| Código de venda que nunca para de crescer | Um dia chega aos 2 bilhões |
| Valor em centavos multiplicado por quantidade | Dois números médios dão um enorme |

## Qual usar

**Escolha pelo pior caso**

```fluxo
Sempre pequeno? int
Pode crescer sem limite? long
Passar do limite seria grave? Math.xxxExact
Maior que tudo isso? BigInteger
```

`BigInteger` guarda inteiros do tamanho que a memória permitir. É mais lento, e raramente necessário.

- [ ] Sei o tamanho aproximado do `int`
- [ ] Ponho `L` no **primeiro** número da conta grande
- [ ] Uso `long` para identificadores e para tempo

> [!nao] Achar que daria erro
>
> A falta de aviso é o perigo. Um total negativo na tela costuma ser estouro. Desconfie dele antes de procurar o sinal trocado.

> [!atencao] double não é a saída
>
> Ele não dá a volta, mas perde precisão nos inteiros muito grandes, acima de uns nove quatrilhões. Para contar, fique com `long`.
