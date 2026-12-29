> [!definicao]
>
> Um **pacote** é uma pasta com nome para agrupar classes. **`import`** avisa: “quando eu disser `Pedido`, é **aquele** Pedido, daquele pacote”.

> [!analogia] As duas ruas das Flores
>
> Na cidade há **duas** ruas das Flores: uma no Centro, outra na Vila Nova. O carteiro precisa do endereço completo: “Flores, 10, **Centro**”. Mas, entre vizinhos do Centro, basta dizer “na rua das Flores”. Já combinaram de qual se fala. Pacote é o bairro. Import é essa combinação.

```animacao
ruas-das-flores-java
```

## Pastas e nomes

Um projeto pequeno, com duas pastas:

```arvore
cantina/
├── cardapio/
│   └── Produto.java
└── Loja.java
```

```java cantina/cardapio/Produto.java
package cantina.cardapio;

public class Produto {
    public final String nome;

    public Produto(String nome) {
        this.nome = nome;
    }
}
```

```java cantina/Loja.java
package cantina;

import cantina.cardapio.Produto;

public class Loja {
    void main() {
        IO.println(new Produto("Coxinha").nome);
    }
}
```

Rodando com `java cantina/Loja.java`:

```text saída
Coxinha
```

- `package` é a **primeira** linha do arquivo e repete o caminho das pastas, com pontos
- O nome completo da classe é `cantina.cardapio.Produto`
- `import` permite dizer só `Produto`
- `public` a deixa visível para outros pacotes

## Sem import também dá

```java
var agora = java.time.LocalDate.now();
```

O endereço completo sempre funciona. Só cansa. E é a saída quando duas classes têm o mesmo nome, como `java.util.Date` e `java.sql.Date`: importe uma e escreva a outra por extenso.

## O que já vem importado

| Pacote | Precisa de import? |
| --- | --- |
| `java.lang`: String, Math, Integer | Nunca |
| O **mesmo** pacote | Nunca |
| `java.util`, `java.time`… em arquivo com `class` e `package` | Sim |
| Idem, em arquivo curto com `void main()` solto | Não: o Java 25 importa sozinho |

Existe também `import java.util.*;`, que traz o pacote inteiro. Não deixa o programa mais lento: é só para o compilador. Mas esconde de onde veio cada nome, e a IDE já escreve os imports um a um para você.

## Dar nome aos pacotes

Tudo minúsculo, sem acento. Empresas usam o endereço do site **ao contrário**, para ninguém repetir: quem tem `cantinadalia.com.br` usa `br.com.cantinadalia.pedidos`.

Por dentro, agrupe por **assunto**:

| Por tipo | Por assunto |
| --- | --- |
| `classes`, `utils`, `interfaces` | `pedidos`, `cardapio`, `pagamento` |
| Uma mudança mexe em todas as pastas | Uma mudança fica em uma pasta |

## Quando a pasta e o nome discordam

Se o arquivo está em `cantina/` e diz `package loja;`, a IDE sublinha e o Maven reclama. Mova pela **própria IDE**: ela muda a pasta, o `package` e todos os imports juntos.

- [ ] A linha `package` bate com a pasta
- [ ] Meus pacotes têm nome de assunto
- [ ] Deixo a IDE cuidar dos imports

> [!nao] Deixar tudo sem pacote
>
> Serve para exercícios. Num projeto, classes sem pacote não podem ser importadas por quem tem pacote.

> [!atencao] Importar o errado
>
> Ao aceitar a sugestão da IDE para `List`, olhe: `java.util.List` é a lista; `java.awt.List` é um componente de tela dos anos 90. O código não compila, e o motivo está lá no topo.
