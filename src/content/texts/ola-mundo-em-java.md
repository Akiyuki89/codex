> [!definicao]
>
> **Olá, mundo** é o menor programa que mostra algo na tela. Ele serve para provar que o computador está pronto e para conhecer as partes que **todo** programa tem.

> [!analogia] Um, dois, som
>
> Antes da festa, alguém sobe no palco, bate no microfone e diz: “**um, dois, som**”. Não é discurso. É para saber se o microfone liga, se o cabo está bom e se a caixa fala. Se todo mundo ouviu, a festa pode começar. O olá, mundo é o “um, dois, som” do programador.

```animacao
um-dois-som-java
```

## Escreva você

Crie um arquivo chamado `Ola.java` e digite. Digitar, em vez de copiar, ajuda a mão a aprender:

```java Ola.java
void main() {
    IO.println("Olá, mundo!");
}
```

No terminal, dentro da pasta do arquivo:

```bash
java Ola.java
```

```text saída
Olá, mundo!
```

Você programou um computador. Sério.

## Cada pedacinho

| Pedaço | O que quer dizer |
| --- | --- |
| `void main()` | “Comece por aqui.” Todo programa tem um |
| `{` e `}` | Início e fim do bloco, como abrir e fechar uma caixa |
| `IO.println` | A ordem “escreva uma linha”. IO vem de entrada e saída |
| `( )` | O que vai dentro é o que será escrito |
| `"Olá, mundo!"` | Um texto. As aspas dizem onde começa e termina |
| `;` | Fim da ordem, como o ponto de uma frase |

O espaço antes de `IO.println` é para **pessoas**. O computador não liga, mas quem lê agradece.

## Mais de uma ordem

As ordens são seguidas **de cima para baixo**, uma por vez:

```java Cardapio.java
void main() {
    IO.println("CANTINA DA LIA");
    IO.println("Coxinha   R$ 7");
    IO.print("Suco ");
    IO.println("     R$ 5");
}
```

Rodando com `java Cardapio.java`:

```text saída
CANTINA DA LIA
Coxinha   R$ 7
Suco      R$ 5
```

`println` pula de linha no fim. `print`, sem o `ln`, não pula. Por isso o suco e o preço ficaram juntos.

## O jeito clássico

O que você viu acima ficou pronto no Java **25**. Antes, o mesmo programa era assim, e é assim que ele aparece em quase todo livro, curso e empresa:

```java OlaClassico.java
public class OlaClassico {
    public static void main(String[] args) {
        System.out.println("Olá, mundo!");
    }
}
```

Rodando com `java OlaClassico.java`:

```text saída
Olá, mundo!
```

Mesmo resultado. As palavras a mais, em uma frase cada:

| Palavra | Por enquanto, pense assim |
| --- | --- |
| `public class OlaClassico` | A caixa que guarda o programa. O nome é igual ao do arquivo |
| `public` | Pode ser usado de fora |
| `static` | Funciona sem precisar criar nada antes |
| `String[] args` | Recados que chegam do terminal |
| `System.out` | A saída do sistema: a tela |

**Não decore.** Cada uma tem um artigo próprio mais adiante. Hoje, basta reconhecer.

## Quando usar cada um

- **Compacto:** estudar, testar, programas de um arquivo só
- **Clássico:** projetos com vários arquivos, que é o que vem depois

Nesta trilha, os exemplos pequenos usam o compacto.

## Agora brinque

**Três desafios de um minuto**

```fluxo
Troque o texto pelo seu nome
Escreva três linhas em vez de uma
Apague um ponto e vírgula e veja o que acontece
```

O terceiro vai dar **erro de propósito**. Leia a mensagem com calma: há um [artigo só sobre isso](/conceitos/ler-uma-mensagem-de-erro-em-java).

- [ ] Rodei o programa e vi o texto
- [ ] Sei para que servem as aspas, o ponto e vírgula e as chaves
- [ ] Reconheço o jeito clássico quando aparecer

> [!nao] Trocar maiúsculas por minúsculas
>
> Para o Java, `IO` e `io` são coisas diferentes, e `Main` não é `main`. É o erro número um de quem está começando.

> [!atencao] Não funcionou com void main?
>
> Sua versão deve ser anterior à 25. Confira com `java --version`. Ou use a forma clássica, que funciona em todas.
