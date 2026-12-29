> [!definicao]
>
> **Variável** é um lugar na memória do computador, com **nome**, onde você guarda um valor para usar depois. **Constante** é uma variável que, depois de preenchida, não muda mais.

> [!analogia] O placar do ginásio
>
> No placar está escrito **GOLS** e, embaixo, um número. Saiu um gol? Alguém tira o 1 e põe o 2. O lugar é o mesmo, a palavra GOLS também, só o número mudou. O 1 foi embora: o placar não lembra dele. Já o **nome do time**, pintado na camisa, ninguém troca no meio do jogo. O placar é a variável. O nome na camisa é a constante.

```animacao
placar-do-ginasio-java
```

## A primeira variável

```java Coxinhas.java
void main() {
    int coxinhas = 10;
    IO.println(coxinhas);
}
```

Rodando com `java Coxinhas.java`:

```text saída
10
```

A linha `int coxinhas = 10;` tem quatro partes:

| Parte | Papel |
| --- | --- |
| `int` | O **tipo**: que coisa cabe aqui. `int` é número inteiro |
| `coxinhas` | O **nome**, que você inventa |
| `=` | “Guarde o que está à direita” |
| `10` | O **valor** |

Leia em voz alta: “crie um lugar para número inteiro, chamado coxinhas, e guarde 10”.

Na linha seguinte, `coxinhas` aparece **sem aspas**. Com aspas, seria o texto “coxinhas”. Sem aspas, é “o que está guardado em coxinhas”.

## Trocar o valor

```java Vendeu.java
void main() {
    int coxinhas = 10;
    coxinhas = 7;
    IO.println(coxinhas);

    coxinhas = coxinhas - 2;
    IO.println(coxinhas);
}
```

Rodando com `java Vendeu.java`:

```text saída
7
5
```

Duas coisas para notar.

**O tipo só aparece na criação.** Depois, é só o nome.

**A linha `coxinhas = coxinhas - 2` parece errada**, e está certa. Na escola, `=` significa “é igual”. Aqui, significa “guarde”. O Java faz primeiro o lado **direito**: pega o 7, tira 2, dá 5. Depois guarda o 5 no lugar do 7.

## Quando não pode mudar

O preço de hoje não deve mudar por acidente. Ponha `final` na frente:

```java Preco.java
void main() {
    final int PRECO_DA_COXINHA = 7;
    PRECO_DA_COXINHA = 1;
}
```

Rodando com `java Preco.java`:

```text saída
Preco.java:3: error: cannot assign a value to final variable PRECO_DA_COXINHA
    PRECO_DA_COXINHA = 1;
    ^
1 error
error: compilation failed
```

“Não posso dar um valor à variável final”. O Java impediu **antes** de o programa rodar. É esse o presente: o engano vira aviso.

Por costume, constantes que valem para o programa todo vão em MAIÚSCULAS, com `_` entre as palavras.

## Dar bons nomes

| Nome | Vale? |
| --- | --- |
| `totalDoPedido` | Sim. Primeira palavra minúscula, as outras com maiúscula |
| `x` | Vale, mas ninguém sabe o que é |
| `2pedidos` | **Não compila.** Não pode começar com número |
| `total do pedido` | **Não compila.** Não pode ter espaço |
| `class` | **Não compila.** É palavra do próprio Java |

Esse jeito de juntar palavras se chama **camelCase**, por causa das corcovas do camelo.

## Sua vez

**Dois minutos**

```fluxo
Crie uma variável sucos com 5
Mostre na tela
Venda 3 e mostre de novo
Tente guardar o texto “oito” nela
```

O último passo dá erro. É de propósito: você acabou de conhecer o próximo assunto, os [tipos](/conceitos/tipos-primitivos-em-java).

- [ ] Sei ler as quatro partes de uma declaração
- [ ] Entendi que `=` guarda, em vez de comparar
- [ ] Uso `final` no que não deve mudar

> [!nao] Usar antes de guardar algo
>
> `int total;` cria o lugar, vazio. Usá-lo assim dá erro de compilação: “might not have been initialized”. Guarde um valor primeiro.

> [!atencao] O valor antigo some de verdade
>
> Não existe “voltar”. Se você vai precisar do anterior, guarde-o em **outra** variável antes de trocar.
