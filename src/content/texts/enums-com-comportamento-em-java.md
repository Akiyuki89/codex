> [!definicao]
>
> Os valores de um enum são **objetos**. Por isso podem ter **atributos**, um **construtor** e **métodos**, e cada valor pode até agir de um jeito próprio.

> [!analogia] As camisetas P, M e G
>
> No armário da loja, “M” não é só uma letra. Quem diz M já diz: 52 de largura, 72 de altura, serve em tal pessoa. O vendedor **não carrega uma tabela à parte** no bolso: está costurado na **etiqueta** de cada tamanho.

```animacao
etiqueta-pmg-java
```

## Dados na etiqueta

```java Tamanhos.java
enum Copo {
    PEQUENO(200, 4),
    MEDIO(300, 5),
    GRANDE(500, 7);

    private final int ml;
    private final int preco;

    Copo(int ml, int preco) {
        this.ml = ml;
        this.preco = preco;
    }

    int preco() { return preco; }

    String descricao() { return ml + " ml por R$ " + preco; }
}

void main() {
    for (Copo copo : Copo.values()) {
        IO.println(copo + ": " + copo.descricao());
    }
    IO.println("Dois grandes: " + 2 * Copo.GRANDE.preco());
}
```

Rodando com `java Tamanhos.java`:

```text saída
PEQUENO: 200 ml por R$ 4
MEDIO: 300 ml por R$ 5
GRANDE: 500 ml por R$ 7
Dois grandes: 14
```

Parte por parte:

- `PEQUENO(200, 4)` chama o construtor. É ali, na lista, que os objetos nascem
- Depois do último, vem um **ponto e vírgula**. Sem ele, o resto não compila
- O construtor é privado, mesmo sem a palavra: ninguém cria um copo novo de fora

Se um dia houver um copo GIGANTE, é **uma linha**, já com o seu preço. Com `switch`, seriam três ou quatro lugares para lembrar.

## Cada um do seu jeito

Quando a **conta** muda, e não só o número:

```java Descontos.java
enum Cliente {
    ALUNO {
        int pagar(int valor) { return valor; }
    },
    PROFESSOR {
        int pagar(int valor) { return valor - valor / 10; }
    },
    FUNCIONARIO {
        int pagar(int valor) { return Math.max(0, valor - 5); }
    };

    abstract int pagar(int valor);
}

void main() {
    for (Cliente c : Cliente.values()) {
        IO.println(c + " paga " + c.pagar(40));
    }
}
```

Rodando com `java Descontos.java`:

```text saída
ALUNO paga 40
PROFESSOR paga 36
FUNCIONARIO paga 35
```

`abstract` obriga cada valor a preencher a lacuna. Esqueceu em um novo? Não compila.

## Procurar por um dado

```java Procurar.java
enum Pagamento {
    PIX("P"), DINHEIRO("D"), CARTAO("C");

    private final String tecla;

    Pagamento(String tecla) { this.tecla = tecla; }

    static Pagamento daTecla(String digitada) {
        for (Pagamento p : values()) {
            if (p.tecla.equalsIgnoreCase(digitada)) return p;
        }
        throw new IllegalArgumentException("Tecla desconhecida: " + digitada);
    }
}

void main() {
    IO.println(Pagamento.daTecla("d"));
}
```

Rodando com `java Procurar.java`:

```text saída
DINHEIRO
```

O código curto, `D`, vale para a tela ou o arquivo. No programa, circula `DINHEIRO`.

## Um mapa só para enums

Para contar algo por valor do enum, existe o `EnumMap`: rápido, e sempre na ordem da lista.

```java
Map<Copo, Integer> vendidos = new EnumMap<>(Copo.class);
```

| Muda entre os valores | Faça |
| --- | --- |
| Nada: só o nome importa | Enum simples |
| Um número ou texto | Atributo |
| A conta | Método em cada valor |
| Quase tudo, com dados próprios | [Classes seladas](/conceitos/classes-seladas-em-java) |

- [ ] Os atributos do enum são `final`
- [ ] Um `switch` repetido virou método
- [ ] O preço que muda toda semana não está aqui

> [!nao] Preço que muda no enum
>
> No exemplo serve. Na vida real, preço é dado: a Lia não deveria chamar uma pessoa programadora para dar aumento no suco.

> [!atencao] Atributo que muda
>
> Um enum existe **uma vez** no programa todo. Se alguém alterar um atributo dele, altera para todos. Daí o `final`.
