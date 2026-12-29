> [!definicao]
>
> Um **contexto delimitado** (*bounded context*) é um pedaço do sistema em que cada palavra tem **um sentido só**, com as suas próprias classes. Passou da fronteira, a mesma palavra pode querer dizer outra coisa.

> [!analogia] A manga da feira e a manga da camisa
>
> “Me dá uma manga.” Na feira, você ganha uma fruta. Na costureira, um pedaço de tecido. Ninguém se confunde, porque o **lugar** diz qual é. Agora imagine criar uma “Manga” única, que sirva para as duas: peso, comprimento, grau de maturação, tipo de punho. Metade dos campos estaria sempre vazia, e a costureira teria medo de apagar o caroço.

```animacao
manga-da-feira-java
```

## A classe que serve a todos

```java
class Cliente {
    String nome, apelido, cpf, telefone, email;
    int fiado, limite;                       // o caixa
    String rua, numero, portao, cachorro;    // a entrega
    List<String> alergias;                   // a cozinha
    LocalDate aniversario; int pontos;       // a promoção
    // ... mais 30
}
```

Quatro setores mexem nela. A cozinha muda `alergias` de texto para lista, e a **entrega** para de compilar. Ninguém sabe mais quais campos pode apagar.

## Uma para cada lugar

```java src/main/java/cantina/caixa/Cliente.java
package cantina.caixa;

public class Cliente {
    private final int id;
    private int fiado;
    public Cliente(int id) { this.id = id; }
    public void levarFiado(int centavos) { fiado += centavos; }
    public String toString() { return "caixa: cliente " + id + " deve " + fiado; }
}
```

```java src/main/java/cantina/entrega/Cliente.java
package cantina.entrega;

public record Cliente(int id, String endereco, boolean temCachorro) {
    public String aviso() { return "entrega: " + endereco + (temCachorro ? " (cuidado com o cachorro)" : ""); }
}
```

```java src/main/java/cantina/cozinha/Cliente.java
package cantina.cozinha;

import java.util.Set;

public record Cliente(int id, Set<String> alergias) {
    public boolean podeComer(String ingrediente) { return !alergias.contains(ingrediente); }
}
```

```java src/main/java/cantina/Provar.java
package cantina;

import java.util.Set;

class Provar {
    public static void main(String[] args) {
        int bia = 7;

        var noCaixa = new cantina.caixa.Cliente(bia);
        noCaixa.levarFiado(800);
        System.out.println(noCaixa);
        System.out.println(new cantina.entrega.Cliente(bia, "Rua das Flores, 7", true).aviso());
        System.out.println("cozinha: amendoim? " + new cantina.cozinha.Cliente(bia, Set.of("amendoim")).podeComer("amendoim"));
    }
}
```

Rodando com `java src/main/java/cantina/Provar.java`:

```text saída
caixa: cliente 7 deve 800
entrega: Rua das Flores, 7 (cuidado com o cachorro)
cozinha: amendoim? false
```

Três classes com o mesmo nome, em três pacotes. Não é repetição: são **três ideias**. O que as liga é só o número 7.

## Onde passa a fronteira

| Pista | Exemplo |
| --- | --- |
| A mesma palavra muda de sentido | “Pedido” do balcão e pedido de compra |
| Outra pessoa decide | A contadora, a cozinheira |
| Muda em outro ritmo | Promoção muda toda semana; nota fiscal, por lei |
| Campos que só um setor usa | Cachorro |

Repare que quase todas falam de **pessoas**, e não de tabelas.

## Como eles conversam

```ramos
Um mapa simples
cantina
  caixa (manda: pedido pago)
  cozinha (ouve o caixa)
  entrega (ouve a cozinha)
  empresa de cartão (de fora, com tradutor)
```

Este desenho se chama **mapa de contextos**. Vale fazer em um papel, com setas. As perguntas são: quem precisa de quem? Quem se adapta a quem?

- **Uma classe pública** ou um evento, com poucos dados
- Se o outro lado é estranho ou de outra empresa, uma [camada anticorrupção](/conceitos/camada-anticorrupcao-em-java)
- **Nunca** ler a tabela do outro

## Contexto não é microsserviço

Um contexto é uma divisão de **ideias**. Três deles podem viver no mesmo programa, como pacotes, ou no mesmo banco, com *schemas* separados. Virar um serviço separado é outra decisão, e pode nunca chegar.

- [ ] Sei listar os contextos do meu sistema
- [ ] Cada um tem as suas classes, mesmo com nomes iguais
- [ ] Eles se referem uns aos outros por identificador
- [ ] Nenhum lê a tabela do outro

> [!nao] Quantos?
>
> A cantina tem uns três ou quatro. Se você achou vinte em um sistema pequeno, está dividindo **telas**, e não ideias.

> [!atencao] A biblioteca de classes comuns
>
> Pôr `Cliente` em um `comum.jar`, “para não repetir”, junta de novo o que você separou. Compartilhe coisas miúdas e estáveis, como `Dinheiro`, e quase nada mais.
