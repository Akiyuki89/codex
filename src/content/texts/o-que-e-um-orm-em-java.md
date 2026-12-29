> [!definicao]
>
> Um **ORM** (*object-relational mapping*, mapeamento objeto-relacional) é uma biblioteca que **traduz** entre objetos do Java e linhas de tabelas. Você mexe em objetos, e ela escreve o SQL.

> [!analogia] A secretária da escola
>
> O professor diz: “a Eva mudou de telefone”. A **secretária** sabe em qual gaveta está a ficha, qual linha riscar e onde carimbar. Ele não precisa saber de gavetas. Que alívio. Mas, se ele pedir “me traga os telefones dos trinta alunos, **um de cada vez**”, ela vai fazer trinta viagens até o arquivo, sem reclamar. Ela é ótima. Só não adivinha a intenção de quem pede.

```animacao
secretaria-da-escola-java
```

## O mesmo trabalho, dos dois jeitos

Com JDBC, para buscar um produto e mudar o preço:

```java
try (var c = conexao.prepareStatement("select id, nome, centavos from produto where id = ?")) {
    c.setLong(1, 1);
    // ler coluna por coluna, montar o objeto...
}
try (var c = conexao.prepareStatement("update produto set nome = ?, centavos = ? where id = ?")) {
    // preencher lacuna por lacuna...
}
```

Com um ORM:

```java
Produto bolo = em.find(Produto.class, 1L);
bolo.mudarPreco(700);
```

E só. No fim da transação, ele percebe a mudança e grava.

## Os nomes que confundem

| Nome | O que é |
| --- | --- |
| **JPA** | O combinado: as anotações e as interfaces. Hoje se chama *Jakarta Persistence* |
| **Hibernate** | A biblioteca mais usada que **cumpre** o combinado |
| **EclipseLink** | Outra que cumpre |
| **Spring Data JPA** | Uma camada **em cima**, que escreve as consultas comuns por você |

No código, você importa `jakarta.persistence`. Se encontrar `javax.persistence`, é um projeto de antes de 2020, ou um exemplo velho da internet.

## Por que os dois mundos não combinam

| No Java | No banco |
| --- | --- |
| Um pedido **tem** uma lista de itens | O item guarda o **número** do pedido |
| Dois objetos podem ter os mesmos dados | Cada linha tem uma chave |
| Existe herança | Não existe |
| Você segue setas à vontade | Cada passo é uma consulta |

O ORM faz a ponte. A quarta linha é onde mais gente tropeça: `pedido.getItens()` parece ler memória e, na verdade, **vai ao banco**.

## Quando ajuda, quando atrapalha

**Ajuda** quando o programa busca um objeto, aplica uma regra e grava. É a maior parte de um sistema comum.

**Atrapalha** em:

- Relatórios, com somas e agrupamentos
- Mudar cem mil linhas de uma vez
- Consultas com muito ajuste fino

Nesses casos, escreva o SQL. O próprio Hibernate deixa, e ferramentas como o jOOQ foram feitas para isso. Dá para usar as duas no mesmo projeto.

- [ ] Sei ler o SQL que ele escreve
- [ ] Olhei o log na primeira vez que usei cada consulta
- [ ] Relatório pesado vai em SQL

> [!nao] Ver o que ele faz
>
> Em desenvolvimento, ligue `hibernate.show_sql=true`. Nos próximos artigos, você vai ver a saída dele o tempo todo. É o melhor jeito de aprender.

> [!atencao] “Com ORM não preciso saber banco”
>
> Precisa, e talvez mais. Quando uma tela demorar dez segundos, a resposta vai estar em um índice que falta, ou em trezentas consultas onde bastava uma. O ORM esconde o SQL, e não os problemas dele.
