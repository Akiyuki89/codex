> [!definicao]
>
> `break` **encerra** o laço. `continue` **pula** o resto da volta atual e vai para a próxima. Um **rótulo** dá nome a um laço, para que o `break` saiba de qual sair.

> [!analogia] Procurar a chave na bolsa
>
> Você tira as coisas da bolsa, uma a uma. Recibo velho? **Nem olha**, joga de lado e pega a próxima: isso é `continue`. Achou a chave? **Para na hora**, não precisa esvaziar o resto: isso é `break`. Continuar revirando depois de achar seria perder tempo.

```animacao
chave-na-bolsa-java
```

## Parar ao achar

```java Bolsa.java
void main() {
    String[] bolsa = {"recibo", "caneta", "chave", "batom"};

    for (String item : bolsa) {
        IO.println("Olhei: " + item);
        if (item.equals("chave")) {
            IO.println("Achei!");
            break;
        }
    }
}
```

Rodando com `java Bolsa.java`:

```text saída
Olhei: recibo
Olhei: caneta
Olhei: chave
Achei!
```

O batom nem foi olhado. Com quatro itens, tanto faz. Com quatro milhões, faz diferença.

## Pular um

```java Pular.java
void main() {
    int[] vendas = {12, 0, 30, -1, 8};
    int soma = 0;

    for (int venda : vendas) {
        if (venda <= 0) {
            continue;
        }
        soma += venda;
    }
    IO.println(soma);
}
```

Rodando com `java Pular.java`:

```text saída
50
```

Os valores que não servem são descartados logo no começo da volta. O resto do bloco fica livre para o caso normal.

## Dois laços

`break` só sai do laço **mais próximo**. Em uma tabela, isso engana:

```java Assentos.java
void main() {
    int[][] sala = {{1, 1, 1}, {1, 0, 1}, {0, 1, 1}};

    busca:
    for (int fila = 0; fila < sala.length; fila++) {
        for (int lugar = 0; lugar < sala[fila].length; lugar++) {
            if (sala[fila][lugar] == 0) {
                IO.println("Livre: fila " + fila + ", lugar " + lugar);
                break busca;
            }
        }
    }
}
```

Rodando com `java Assentos.java`:

```text saída
Livre: fila 1, lugar 1
```

`busca:` é o **rótulo**, um nome que você inventa. `break busca` sai dos dois de uma vez. Sem ele, a procura continuaria na fila seguinte e acharia também o outro lugar vago.

## Uma saída mais elegante

Rótulos são raros. Quase sempre, vale transformar a busca em um **método**, porque `return` encerra tudo:

```java AssentosMetodo.java
void main() {
    int[][] sala = {{1, 1, 1}, {1, 0, 1}, {0, 1, 1}};
    IO.println(primeiroLivre(sala));
}

String primeiroLivre(int[][] sala) {
    for (int fila = 0; fila < sala.length; fila++) {
        for (int lugar = 0; lugar < sala[fila].length; lugar++) {
            if (sala[fila][lugar] == 0) return "fila " + fila + ", lugar " + lugar;
        }
    }
    return "lotado";
}
```

Rodando com `java AssentosMetodo.java`:

```text saída
fila 1, lugar 1
```

De brinde, ele responde “lotado” quando não acha. Na versão com rótulo, seria preciso lembrar disso à parte.

| Comando | Faz |
| --- | --- |
| `continue` | Próxima volta |
| `break` | Fora deste laço |
| `break nome` | Fora do laço chamado `nome` |
| `return` | Fora do método inteiro |

- [ ] Sei a diferença entre pular e parar
- [ ] Paro a busca assim que acho
- [ ] Prefiro um método a um rótulo

> [!nao] Espalhar cinco break no mesmo laço
>
> Quem lê não consegue mais dizer quando ele termina. Um ou dois bastam. Além disso, divida em métodos.

> [!atencao] continue no while pode travar
>
> Se o `continue` vier **antes** da linha que muda o contador, a contagem nunca anda, e o laço vira infinito. No `for` isso não acontece, porque o passo está no cabeçalho.
