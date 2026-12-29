> [!definicao]
>
> Escolher uma coleção é descobrir **qual pergunta** o programa mais faz aos dados e usar a que a responde sem esforço.

> [!analogia] Mala, mochila ou carrinho
>
> Ninguém pergunta “qual é a **melhor** bolsa?”. Pergunta-se para onde vai. Feira? Carrinho. Escola? Mochila. Viagem longa? Mala. Dá para levar as compras na mala de viagem, sim. Só que vai ser um dia **difícil**.

```animacao
mala-mochila-carrinho-java
```

## O caminho da escolha

```ramos
O que você precisa?
├── Achar pela chave
│   ├── Tanto faz a ordem: HashMap
│   └── Chaves ordenadas: TreeMap
├── Saber se já tem
│   ├── Tanto faz a ordem: HashSet
│   └── Lembrar a de entrada: LinkedHashSet
├── Atender um por vez
│   ├── Ordem de chegada: ArrayDeque
│   └── Mais importante antes: PriorityQueue
└── Só guardar em sequência
    └── ArrayList
```

## O custo de cada pergunta

“Direto” quer dizer que não depende do tamanho. “Um por um” quer dizer que, com o dobro de itens, demora o dobro.

| | Achar pela posição | “Já tem?” | Pôr no fim | Pôr no começo |
| --- | --- | --- | --- | --- |
| `ArrayList` | Direto | Um por um | Direto | Empurra todos |
| `ArrayDeque` | — | Um por um | Direto | Direto |
| `HashSet` / `HashMap` | — | **Direto** | Direto | — |
| `TreeSet` / `TreeMap` | — | Poucos passos | Poucos passos | — |

“Poucos passos” é mesmo pouco: em um milhão de itens, a árvore faz cerca de **vinte** comparações.

## Um caso real

A Lia tem 5 mil pedidos no dia e quer saber, para cada um, se o cliente tem desconto. Os que têm estão em uma **lista** de 2 mil nomes.

```java Caso.java
void main() {
    var comDesconto = new ArrayList<String>();
    for (int i = 0; i < 2_000; i++) comDesconto.add("cliente-" + i);

    contar("List", comDesconto);
    contar("Set ", new HashSet<>(comDesconto));
}

void contar(String nome, Collection<String> comDesconto) {
    int comparacoes = 0, achados = 0;
    for (int pedido = 0; pedido < 5_000; pedido++) {
        String cliente = "cliente-" + pedido;
        if (comDesconto instanceof List<String> lista) {
            for (String c : lista) {
                comparacoes++;
                if (c.equals(cliente)) { achados++; break; }
            }
        } else {
            comparacoes++;
            if (comDesconto.contains(cliente)) achados++;
        }
    }
    IO.println(nome + ": " + achados + " achados, " + comparacoes + " buscas");
}
```

Rodando com `java Caso.java`:

```text saída
List: 2000 achados, 8001000 buscas
Set : 2000 achados, 5000 buscas
```

Mesmo resultado. Trocar **uma palavra** evitou milhões de comparações.

## Quando não importa

Dez itens? Escolha pela **clareza**. Um `Set` já diz a quem lê: “aqui não se repete”. Esse recado vale tanto quanto a velocidade.

- [ ] Escrevi a pergunta antes de escolher
- [ ] A interface está do lado esquerdo
- [ ] Só troquei por velocidade depois de medir

> [!nao] Escolher a mais sofisticada
>
> `TreeMap` “por garantia” cobra ordenação a cada entrada, sem ninguém ler em ordem. Comece simples.

> [!atencao] contains dentro de um laço
>
> Uma lista que pergunta a outra lista, item por item, é a lentidão mais comum de programas iniciantes. Com 100 funciona; com 100 mil, trava. Transforme a de dentro em `Set`.
