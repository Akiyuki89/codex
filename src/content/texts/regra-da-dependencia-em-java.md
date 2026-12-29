> [!definicao]
>
> A **regra da dependência** diz: o código de **dentro** (as regras) não pode citar **nada** do código de **fora** (web, banco, framework). Quem está fora conhece quem está dentro, e nunca o contrário.

> [!analogia] O sol e os planetas
>
> Os planetas giram em volta do sol. A Terra **depende** dele: se ele mudar, ela sente. O contrário não vale. Tire Netuno, e o sol nem percebe. No seu programa, as regras são o sol. A web é um planeta. O banco é outro. Troque um planeta quando quiser. Se, ao mexer em um planeta, o **sol** precisar mudar, alguém desenhou a seta ao contrário.

```animacao
sol-e-planetas-java
```

## Três anéis

**De fora para dentro**

```fluxo
adaptador (web, banco, terminal)
aplicacao (os casos de uso)
dominio (as regras)
```

| Pacote | Pode citar | Não pode citar |
| --- | --- | --- |
| `dominio` | Só o Java | Todo o resto |
| `aplicacao` | `dominio` | `adaptador`, Spring, JPA |
| `adaptador` | Os dois e as bibliotecas | |

## A seta é o import

Não é preciso adivinhar: a dependência está escrita no topo do arquivo. Este é o projeto que vamos construir ao longo do módulo, visto só pelos `import`:

```text saída
dominio cita:
   java.util
aplicacao cita:
   cantina.dominio
   java.util
adaptador cita:
   cantina.aplicacao
   cantina.dominio
   jakarta
   java.util
   org.springframework
```

O `dominio` só cita o próprio Java. A `aplicacao` cita o domínio. O `adaptador` cita todo mundo. As setas estão certas.

## Mas a regra precisa do banco

Fechar um pedido exige **buscar** o pedido. A aplicação está dentro, e o banco, fora. Como chamar sem citar?

Escreva **dentro** uma interface com o que você precisa:

```java
package cantina.aplicacao;

public interface Pedidos {
    Optional<Pedido> comNumero(int numero);
    void guardar(Pedido pedido);
}
```

E, **fora**, alguém a cumpre:

```java
package cantina.adaptador.banco;

class PedidosNoPostgres implements Pedidos { ... }
```

Repare no `import` do segundo arquivo: ele cita `cantina.aplicacao`. A seta aponta **para dentro**. Quando o programa roda, a chamada vai de dentro para fora. No código, a dependência vai de fora para dentro. Essa diferença é a [inversão de dependência](/conceitos/inversao-de-dependencia-em-java), e é o truque inteiro.

## Por onde ela vaza

Um `import` errado se vê. Estes escorregam:

- Uma interface de dentro que devolve `Page` ou `ResultSet`
- Uma anotação `@Entity` ou `@JsonProperty` na classe da regra
- Um `throws SQLException`
- Um campo que só existe “porque a tela precisa”
- Um `if` na regra que trata um código de erro do banco

- [ ] O pacote do domínio não tem `import` de fora do Java
- [ ] As interfaces de saída moram dentro
- [ ] Elas não mencionam nenhuma tecnologia
- [ ] Um teste confere isso a cada build

> [!nao] Quantos anéis?
>
> Três costumam bastar. Alguns livros desenham quatro ou cinco. O número não importa. A direção das setas, sim.

> [!atencao] Pacote com nome certo e seta errada
>
> Criar pastas `dominio` e `infra` não muda nada se a primeira importa a segunda. Muitos projetos têm as pastas, e não têm a arquitetura.
