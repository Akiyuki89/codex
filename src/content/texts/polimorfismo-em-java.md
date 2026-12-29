> [!definicao]
>
> **Polimorfismo** quer dizer “muitas formas”. Você chama **o mesmo método** em objetos de tipos diferentes, e cada um responde **do seu jeito**.

> [!analogia] O maestro diz toque
>
> O maestro levanta a batuta: “**toquem!**”. O violinista passa o arco. O baterista bate. O flautista sopra. O maestro **não explica** a cada um como se toca. Dá uma ordem, e cada músico sabe a sua parte. Chegou uma harpista nova? O maestro não aprende nada: diz “toquem” igual.

```animacao
maestro-java
```

## A orquestra em código

```java Orquestra.java
class Musico {
    String tocar() { return "..."; }
}

class Violinista extends Musico {
    @Override String tocar() { return "iiiin"; }
}

class Baterista extends Musico {
    @Override String tocar() { return "tum tum"; }
}

void main() {
    Musico[] orquestra = { new Violinista(), new Baterista(), new Violinista() };

    for (Musico musico : orquestra) {
        IO.println(musico.tocar());
    }
}
```

Rodando com `java Orquestra.java`:

```text saída
iiiin
tum tum
iiiin
```

A variável do laço é do tipo `Musico`. Mesmo assim, saiu o som de cada um. O Java olha para **o objeto que está ali**, e não para o tipo escrito na variável.

| | O que decide |
| --- | --- |
| Tipo da **variável** (`Musico`) | O que você **pode** chamar |
| Tipo do **objeto** (`Violinista`) | O que **acontece** |

## Para que isso serve

Veja o frete da cantina, sem polimorfismo:

```java
int frete(String tipo) {
    if (tipo.equals("bicicleta")) return 3;
    if (tipo.equals("moto")) return 6;
    if (tipo.equals("retirada")) return 0;
    return -1;
}
```

E o mesmo `if` se repete para o prazo, para o texto do recibo, para o peso máximo. Surgiu “drone”? Procure todos.

Com polimorfismo, cada entrega sabe de si:

```java Frete.java
class Entrega {
    int frete() { return 0; }
    String prazo() { return "agora"; }
}

class Bicicleta extends Entrega {
    @Override int frete() { return 3; }
    @Override String prazo() { return "40 min"; }
}

class Moto extends Entrega {
    @Override int frete() { return 6; }
    @Override String prazo() { return "20 min"; }
}

void recibo(int conta, Entrega entrega) {
    IO.println("Total " + (conta + entrega.frete()) + ", chega: " + entrega.prazo());
}

void main() {
    recibo(20, new Entrega());
    recibo(20, new Bicicleta());
    recibo(20, new Moto());
}
```

Rodando com `java Frete.java`:

```text saída
Total 20, chega: agora
Total 23, chega: 40 min
Total 26, chega: 20 min
```

O `recibo` não tem **nenhum** `if`. Quando chegar o drone, cria-se uma classe, e o `recibo` nem fica sabendo.

## Sobrescrita e sobrecarga

- **Sobrescrita** (*override*): a **filha** troca um método da mãe, com os mesmos parâmetros. Decide-se com o programa **rodando**
- **Sobrecarga** (*overload*): vários métodos com o mesmo nome e parâmetros **diferentes**. Decide-se ao **compilar**

## Nem todo if é ruim

Dois casos que nunca vão crescer? Um `if` é mais claro que três classes. O polimorfismo compensa quando a **mesma** pergunta sobre o tipo aparece em vários lugares, ou quando tipos novos chegam sempre.

- [ ] Reconheço o `if` por tipo que se repete
- [ ] Guardo na variável o tipo mais geral
- [ ] Sei quem decide: o objeto

> [!nao] Perguntar o tipo antes de chamar
>
> `if (musico instanceof Baterista) ...` dentro do laço joga fora o ganho. Dê a ordem e confie.

> [!atencao] Atributo não é polimórfico
>
> Se mãe e filha têm um atributo com o **mesmo nome**, vale o tipo da variável. Confuso, então não faça: dados `private`, comportamento em métodos.
