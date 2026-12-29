> [!definicao]
>
> Uma classe é **imutável** quando seus objetos **não mudam** depois de criados. Quem precisa de outro valor recebe **outro objeto**.

> [!analogia] A foto impressa
>
> Você empresta uma foto impressa a cinco amigos. Ninguém consegue mudar o seu sorriso nela. Quer uma com chapéu? Tira **outra foto**, e a primeira continua igual. Agora compare com emprestar o **caderno**: volta com um bigode desenhado, e você não sabe quem foi.

```animacao
foto-impressa-java
```

## O caderno rabiscado

```java Caderno.java
class Preco {
    int valor;
    Preco(int valor) { this.valor = valor; }
}

void aplicarPromocao(Preco p) {
    p.valor = p.valor / 2;
}

void main() {
    Preco coxinha = new Preco(8);
    aplicarPromocao(coxinha);
    IO.println("Amanhã a coxinha custa " + coxinha.valor);
}
```

Rodando com `java Caderno.java`:

```text saída
Amanhã a coxinha custa 4
```

A promoção era só para hoje. O método mexeu no original, e o preço ficou errado para sempre.

## A foto

```java Foto.java
final class Preco {
    private final int valor;

    Preco(int valor) { this.valor = valor; }

    int valor() { return valor; }

    Preco comMetade() { return new Preco(valor / 2); }
}

void main() {
    Preco coxinha = new Preco(8);
    Preco hoje = coxinha.comMetade();
    IO.println("Hoje " + hoje.valor() + ", amanhã " + coxinha.valor());
}
```

Rodando com `java Foto.java`:

```text saída
Hoje 4, amanhã 8
```

O nome `comMetade` ajuda: “eu **com** metade”, uma versão nova. É como a String faz: `toUpperCase` devolve outra.

## A receita

1. Atributos `private final`
2. Nenhum método que altere
3. Classe `final`, para uma filha não furar o combinado
4. **Copiar** listas e arrays ao receber e ao entregar

O quarto passo é o que todos esquecem:

```java Janela.java
final class Combo {
    private final List<String> itens;

    Combo(List<String> itens) { this.itens = List.copyOf(itens); }

    List<String> itens() { return itens; }
}

void main() {
    var minha = new ArrayList<>(List.of("coxinha", "suco"));
    Combo combo = new Combo(minha);
    minha.add("bolo");
    IO.println(combo.itens());
}
```

Rodando com `java Janela.java`:

```text saída
[coxinha, suco]
```

O bolo foi parar na **minha** lista, e o combo nem viu. Sem o `copyOf`, os dois teriam a mesma lista, e o `final` não ajudaria: ele trava a **variável**, e não o que há dentro da lista.

## O que se ganha

| Situação | Com objeto que não muda |
| --- | --- |
| Passar para um método | Ele não estraga |
| Usar em várias partes ao mesmo tempo | Ninguém tropeça no outro |
| Chave de um `HashMap` | Nunca troca de gaveta |
| Procurar um erro | Se nasceu certo, continua certo |

## E a memória?

Criar objetos pequenos é barato em Java, e os que ninguém usa somem logo. Só repense em um cálculo com milhões de mudanças seguidas. É para isso que existe o `StringBuilder` ao lado da String.

Nem tudo deve ser imutável. Preço, data, endereço e nota: sim. Uma conta que recebe depósitos o dia todo pode mudar, desde que por métodos com regra.

- [ ] Valores são imutáveis por padrão
- [ ] Copio as coleções que recebo
- [ ] Métodos de “mudança” devolvem algo novo

> [!nao] Esquecer de usar o que voltou
>
> `coxinha.comMetade();` sozinho não faz nada visível. Guarde o resultado.

> [!atencao] final não é imutável
>
> `private final List<...>` impede trocar **de** lista, e não mexer **na** lista. Use `List.copyOf`.
