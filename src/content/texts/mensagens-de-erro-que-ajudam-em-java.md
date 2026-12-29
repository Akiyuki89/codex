> [!definicao]
>
> A mensagem de uma exceção é um **recado** para quem vai resolver o problema, talvez meses depois e com pressa. Ela precisa responder: **o que** se esperava, **o que** veio, **onde**.

> [!analogia] O bilhete na geladeira
>
> “**Acabou.**” Acabou o quê? Quando? Preciso comprar? Agora compare: “**Acabou o leite** hoje cedo. **Comprar 2** do azul, o da Bia”. Quem escreveu o primeiro sabia tudo isso. Só não percebeu que quem lê **não estava lá**.

```animacao
bilhete-na-geladeira-java
```

## Da pior à melhor

| Mensagem | Quem lê pensa |
| --- | --- |
| `Erro` | Que erro? |
| `Valor inválido` | Qual valor? Por quê? |
| `Preço inválido: -6` | Melhor! De qual produto? |
| `Preço do produto "bolo" deve ser positivo, veio -6 (linha 12 de precos.csv)` | Já sei onde ir |

```java Recado.java
void conferir(String produto, int preco, int linha) {
    if (preco <= 0) {
        throw new IllegalArgumentException(
            "Preço de \"%s\" deve ser positivo, veio %d (linha %d de precos.csv)"
                .formatted(produto, preco, linha));
    }
}

void main() {
    conferir("bolo", -6, 12);
}
```

Rodando com `java Recado.java`:

```text saída
Exception in thread "main" java.lang.IllegalArgumentException: Preço de "bolo" deve ser positivo, veio -6 (linha 12 de precos.csv)
```

As **aspas** em volta do valor não são enfeite. Com `"bolo "`, elas mostram o espaço sobrando que, sem elas, ninguém veria.

## Duas pessoas, dois recados

Quem programa e quem compra coxinha precisam de coisas diferentes:

```java DoisRecados.java
void main() {
    try {
        cobrar();
    } catch (IllegalStateException e) {
        String codigo = "A7F2";
        IO.println("TELA:  Não conseguimos cobrar agora. Tente em alguns minutos. Código " + codigo);
        IO.println("LOG:   [" + codigo + "] " + e.getMessage());
    }
}

void cobrar() {
    throw new IllegalStateException("Operadora respondeu 503 após 3 tentativas, pedido 881");
}
```

Rodando com `java DoisRecados.java`:

```text saída
TELA:  Não conseguimos cobrar agora. Tente em alguns minutos. Código A7F2
LOG:   [A7F2] Operadora respondeu 503 após 3 tentativas, pedido 881
```

O **código** liga os dois. O cliente liga e diz “A7F2”; quem atende acha a linha exata.

A tela **não** mostra o detalhe técnico. Além de não ajudar, nomes de tabela, caminhos e versões ensinam a quem quer atacar.

## O que nunca entra

Senha, número de cartão, CPF, token de acesso. O registro é copiado, guardado e lido por muita gente. Precisa identificar o cliente? Use o número interno dele.

## O tom

| Evite | Prefira |
| --- | --- |
| “Você digitou errado!” | “O telefone precisa de 11 números” |
| “Operação ilegal” | “Este pedido já foi entregue” |
| “Ops! :(” | O que houve e o que fazer |

- [ ] Esperado, recebido, onde
- [ ] Valores entre aspas
- [ ] Tela e registro separados
- [ ] Nenhum dado pessoal

> [!nao] Mensagem que repete o tipo
>
> `throw new CpfInvalidoException("CPF inválido")` não acrescenta nada. Diga **por quê**: “tem 10 números, precisa de 11”.

> [!atencao] Programar em cima do texto
>
> `if (e.getMessage().contains("503"))` quebra quando alguém corrige uma vírgula. O que o código precisa saber vai no **tipo** ou em um atributo.
