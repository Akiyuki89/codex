> [!definicao]
>
> Um **comentário** é um texto no meio do código que o Java **ignora**. Serve para pessoas. O **Javadoc** é um tipo de comentário que ferramentas conseguem ler, para mostrar ajuda e gerar páginas.

> [!analogia] O bilhete e o rótulo
>
> Na geladeira da cantina há um **bilhete**: “não troque de lugar, a prateleira de baixo congela”. É para quem trabalha ali. Já o pote de molho tem um **rótulo**: o que é, como usar, validade. Quem compra lê o rótulo, sem precisar entrar na cozinha. Comentário é bilhete. Javadoc é rótulo.

```animacao
bilhete-e-rotulo-java
```

## Três jeitos de comentar

```java Comentarios.java
void main() {
    // Uma linha: vale daqui até o fim
    IO.println("Aberto"); // também pode vir depois

    /* Várias linhas:
       tudo entre os dois sinais
       é ignorado */
    IO.println("Fechado");

    // IO.println("Isto não roda");
}
```

Rodando com `java Comentarios.java`:

```text saída
Aberto
Fechado
```

A última linha comentada mostra um truque comum: “desligar” uma ordem por um instante, sem apagar.

## O que vale a pena escrever

| Comentário | Presta? |
| --- | --- |
| `// soma 1 ao total` | Não. O código já diz isso |
| `// arredonda para cima: combinado com a Lia em 12/03` | **Sim**. Ninguém adivinharia |
| `// não mudar a ordem: a impressora trava` | **Sim**. Evita um acidente |

O código conta **o quê**. O comentário conta **por quê**.

Muitas vezes, um nome melhor dispensa o bilhete. Em vez de `int x = 7; // preço da coxinha`, escreva `int precoDaCoxinha = 7;`.

## Javadoc: o rótulo

Ele fica **logo acima** do que explica, e começa com `/**`. Veja um **método**, que é um pedaço de código com nome, pronto para ser chamado:

```java Conta.java
/** Contas da cantina. */
public class Conta {

    /**
     * Calcula o troco.
     *
     * @param pago  quanto a pessoa entregou, em reais
     * @param conta quanto custou, em reais
     * @return quanto devolver
     */
    public static int troco(int pago, int conta) {
        return pago - conta;
    }

    /// Diz se o pedido ganha um **brinde**.
    ///
    /// Regra da Lia: a partir de 30 reais.
    public static boolean ganhaBrinde(int conta) {
        return conta >= 30;
    }
}
```

| Marca | Explica |
| --- | --- |
| `@param` | O que **entra** |
| `@return` | O que **sai** |
| `@throws` | O que pode dar errado |

O segundo usa `///`, com texto em **Markdown**, a escrita simples de asteriscos e listas. Funciona desde o Java 23 e é mais agradável de digitar.

## Onde isso aparece

**Na IDE:** pare o mouse sobre `troco`, e o rótulo surge. É por isso que o editor “sabe” explicar cada peça da biblioteca padrão.

**Em páginas:** o comando `javadoc` monta um site:

```bash
javadoc -Xdoclint:none -d paginas -quiet Conta.java
ls paginas | head -4
```

```text saída
Conta.html
allclasses-index.html
allpackages-index.html
element-list
```

`-Xdoclint:none` só pede silêncio sobre detalhes que faltam. Abra o `index.html` no navegador. A [documentação oficial do Java](https://docs.oracle.com/en/java/javase/25/) é feita **com esta mesma ferramenta**.

## O que rotular

**Vale um Javadoc?**

```fluxo
Outras pessoas vão usar? Sim
Há uma regra que não é óbvia? Sim
É só para dentro e o nome explica? Não precisa
```

- [ ] Meus comentários contam motivos
- [ ] O que é usado por outros tem Javadoc
- [ ] Mudei o código? Revi o comentário junto

> [!nao] Deixar código velho comentado
>
> “Vai que precisa.” Em um mês, ninguém sabe se pode apagar. O Git guarda o passado; pode remover sem medo.

> [!atencao] Comentário não é cofre
>
> Senha em comentário está tão exposta quanto em qualquer linha. Quem lê o arquivo lê tudo.
