> [!definicao]
>
> `String` é **imutável**: depois de criado, o texto **nunca** é alterado. Quando você “troca” uma letra, o Java constrói **outro** texto e deixa o primeiro como estava.

> [!analogia] A camiseta estampada
>
> Na camiseta está escrito “Turma 2025”. Virou o ano. Dá para **trocar a estampa**? Não. A loja faz **outra** camiseta, escrito “Turma 2026”. A antiga continua igualzinha na gaveta. E a parte boa: você pode emprestar a sua sem medo. Ninguém devolve com a estampa mudada.

```animacao
camiseta-estampada-java
```

## O engano clássico

```java Turma.java
void main() {
    String turma = "Turma 2025";

    turma.replace("2025", "2026");
    IO.println(turma);

    turma = turma.replace("2025", "2026");
    IO.println(turma);
}
```

Rodando com `java Turma.java`:

```text saída
Turma 2025
Turma 2026
```

Na primeira vez, o `replace` fez a camiseta nova e **ninguém pegou**. Na segunda, `turma =` recebeu a nova.

## Mudar o texto e mudar a variável

São coisas diferentes, e aqui mora a confusão:

- O **texto** “Turma 2025” não muda nunca
- A **variável** `turma` pode largar um e passar a apontar para outro

```java DoisNomes.java
void main() {
    String a = "Turma 2025";
    String b = a;
    a = a.replace("2025", "2026");

    IO.println("a: " + a);
    IO.println("b: " + b);
}
```

Rodando com `java DoisNomes.java`:

```text saída
a: Turma 2026
b: Turma 2025
```

`b` nem percebeu. Compare com o [array](/conceitos/tipos-por-valor-e-por-referencia-em-java), em que mexer por um nome mudava o outro.

## Por que fizeram assim

| Vantagem | Na prática |
| --- | --- |
| **Segurança** | O endereço conferido é o mesmo endereço usado. Ninguém troca no meio |
| **Dividir sem medo** | Mil partes do programa podem usar o mesmo texto |
| **Servir de etiqueta** | Uma etiqueta que mudasse sozinha não ajudaria a achar nada |
| **Economia** | Textos iguais escritos no código ocupam um lugar só |

A última tem nome: **string pool**, a gaveta de textos.

```java Gaveta.java
void main() {
    String a = "suco";
    String b = "suco";
    IO.println(a == b);
    IO.println(a == new String("suco"));
}
```

Rodando com `java Gaveta.java`:

```text saída
true
false
```

Os dois primeiros vieram da mesma gaveta: são **o mesmo** objeto. Com `new`, você obrigou o Java a fazer outro. É por isso que comparar textos com `==` às vezes funciona e às vezes não. O [próximo artigo](/conceitos/comparar-textos-em-java) resolve.

## O custo

Se cada mudança cria um texto novo, juntar dez mil pedaços um por um cria dez mil textos. Para esse caso, há o [StringBuilder](/conceitos/stringbuilder-em-java).

**Qual usar?**

```fluxo
Poucas emendas? String e o sinal de mais
Emendas dentro de uma repetição? StringBuilder
```

- [ ] Sempre guardo o resultado dos métodos de texto
- [ ] Sei a diferença entre mudar o texto e mudar a variável
- [ ] Sei por que é seguro dividir uma String

> [!nao] Achar que o replace está quebrado
>
> Se o texto “não mudou”, procure um `=` faltando à esquerda. Quase sempre é isso.

> [!atencao] Senha em String fica na memória
>
> Como o texto não pode ser apagado por dentro, ele permanece até o Java fazer faxina. Por isso, algumas ferramentas recebem a senha como `char[]`, que dá para limpar.
