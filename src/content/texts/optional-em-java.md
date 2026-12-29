> [!definicao]
>
> Um **`Optional`** é uma **caixa** com um valor dentro, ou **vazia**. Um método que devolve `Optional<Cliente>` avisa: “posso não achar”.

> [!analogia] A caixa de presente
>
> O tio manda uma caixa. Pode haver um brinquedo, ou só o papel de seda. Você **abre e olha** antes de sair brincando. O `null` é outra coisa: é o carteiro que não trouxe caixa **nenhuma** e não avisou. Você estica o braço para pegar e cai no vazio.

```animacao
caixa-de-presente-java
```

## O aviso no tipo

```java Procurar.java
record Cliente(String nome, String telefone) { }

List<Cliente> clientes = List.of(new Cliente("Bia", "99-1111"), new Cliente("Rui", "99-2222"));

Optional<Cliente> buscar(String nome) {
    return clientes.stream().filter(c -> c.nome().equals(nome)).findFirst();
}

void main() {
    IO.println(buscar("Bia"));
    IO.println(buscar("Zé"));

    IO.println(buscar("Bia").map(Cliente::telefone).orElse("sem telefone"));
    IO.println(buscar("Zé").map(Cliente::telefone).orElse("sem telefone"));
}
```

Rodando com `java Procurar.java`:

```text saída
Optional[Cliente[nome=Bia, telefone=99-1111]]
Optional.empty
99-1111
sem telefone
```

Se `buscar` devolvesse `Cliente`, quem chama poderia esquecer que talvez não exista. Com `Optional`, `buscar("Zé").telefone()` **nem compila**. É preciso abrir a caixa.

## Abrir a caixa

| Escrito | Se vazia |
| --- | --- |
| `orElse("...")` | Usa este valor |
| `orElseGet(() -> ...)` | Calcula um, só se precisar |
| `orElseThrow(() -> new ...)` | Cai, com a sua mensagem |
| `ifPresent(c -> ...)` | Não faz nada |
| `ifPresentOrElse(c -> ..., () -> ...)` | Faz a segunda coisa |

```java Abrir.java
Optional<String> mesaLivre(boolean lotado) {
    return lotado ? Optional.empty() : Optional.of("Mesa 4");
}

void main() {
    mesaLivre(false).ifPresentOrElse(
        mesa -> IO.println("Sente-se na " + mesa),
        () -> IO.println("Aguarde"));

    String mesa = mesaLivre(true)
        .orElseThrow(() -> new IllegalStateException("Nenhuma mesa livre"));
}
```

Rodando com `java Abrir.java`:

```text saída
Sente-se na Mesa 4
Exception in thread "main" java.lang.IllegalStateException: Nenhuma mesa livre
	at Abrir.lambda$main$2(Abrir.java:11)
	at java.base/java.util.Optional.orElseThrow(Optional.java:403)
	at Abrir.main(Abrir.java:11)
```

## Mexer sem abrir

`map` e `filter` agem **só se** houver algo. Caixa vazia continua vazia, sem cair:

```java
buscar("Bia")
    .map(Cliente::telefone)          // a caixa agora tem um telefone
    .filter(t -> t.startsWith("99"))  // esvazia, se não começar com 99
    .orElse("desconhecido");
```

E, quando a transformação **já** devolve um Optional, use `flatMap`, para não ficar com uma caixa dentro da outra. É a mesma ideia do [flatMap](/conceitos/achatar-com-flatmap-em-java) das listas.

## Criar uma

- `Optional.of(x)`: tenho certeza de que há algo. Se `x` for null, cai
- `Optional.ofNullable(x)`: pode ser null; nesse caso, vira vazia
- `Optional.empty()`: vazia

O `ofNullable` é a ponte com código antigo: `Optional.ofNullable(mapa.get("lasanha"))`.

- [ ] Meus métodos de busca devolvem `Optional`
- [ ] Sempre digo o que fazer se vazio
- [ ] Uso `orElseGet` quando o padrão custa caro

> [!nao] get() sem olhar
>
> `buscar("Zé").get()` cai do mesmo jeito que o null, com outro nome. Se tem certeza, use `orElseThrow()`, que ao menos diz isso.

> [!atencao] Devolver null
>
> `Optional<Cliente> buscar(...) { return null; }` é a pior das combinações: quem recebe confia na caixa, e não há caixa. Devolva `Optional.empty()`.
