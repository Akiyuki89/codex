> [!definicao]
>
> **Mapear** é converter os dados da forma de uma camada para a forma de outra: o JSON vira objeto das regras, e este vira linha da tabela.

> [!analogia] O chinelo na porta
>
> Na casa da avó do Caio, ninguém entra de sapato. Na porta, você troca: sapato fica, chinelo entra. Dá um pouco de trabalho, e a **sala fica limpa**. Na saída, troca de volta. O sapato é bom para a rua, e o chinelo, para a casa. Quem insiste em usar um só para tudo ou escorrega na calçada ou enche o tapete de barro.

```animacao
chinelo-na-porta-java
```

## Três formas do mesmo pedido

| | Na API | Nas regras | No banco |
| --- | --- | --- | --- |
| Preço | `"centavos": 800` | `Dinheiro` | `centavos int` |
| Situação | Nem aparece | `Situacao.ABERTO` | `'ABERTO'` |
| Total | `"R$ 28,50"` | `total()`, calculado | Não existe |
| Itens | Uma lista | Uma lista protegida | **Outra tabela**, com posição |
| Quem manda mudar | A tela | A cantina | O DBA |

A última linha é o motivo. São três formas porque há três **donos**. Com uma classe só, um pedido da tela muda a tabela.

## Quem traduz

O adaptador, sempre. Ele está fora e pode conhecer os dois lados:

```java
// na web: JSON -> regras
var itens = novo.itens().stream()
    .map(i -> new Item(i.nome(), i.quantidade(), new Dinheiro(i.centavos()))).toList();

// no banco: linha -> regras
.query((r, i) -> new Item(r.getString(1), r.getInt(2), new Dinheiro(r.getInt(3))))
```

Um `pedido.paraJson()` dentro do domínio seria o tapete pedindo para usar sapato.

## Um defeito que o compilador pega

```java Traduzir.java
record Dinheiro(int centavos) { }
record Cliente(String nome, String email, Dinheiro limite) { }          // regras
record ClienteJson(String nome, String limite) { }                      // API

ClienteJson paraFora(Cliente c) {
    return new ClienteJson(c.nome(), "R$ %d,%02d".formatted(c.limite().centavos() / 100, c.limite().centavos() % 100));
}

void main() {
    var bia = new Cliente("Bia", "bia@exemplo.com", new Dinheiro(15_000));
    IO.println(bia);
    IO.println(paraFora(bia));
}
```

Rodando com `java Traduzir.java`:

```text saída
Cliente[nome=Bia, email=bia@exemplo.com, limite=Dinheiro[centavos=15000]]
ClienteJson[nome=Bia, limite=R$ 150,00]
com um campo novo na API -> Mudou.java:6: error: constructor ClienteJson in record ClienteJson cannot be applied to given types;
```

Duas coisas boas:

- O e-mail **não saiu**. Ele nem existe na forma de fora. Devolver a entidade direto vazaria sem ninguém notar
- Um campo novo quebra a **compilação**, e não a tela de alguém. É a vantagem de escrever à mão, com construtor, em vez de copiar por reflexão

## Quando pular

Traduzir dez campos iguais para dez campos iguais não protege nada. Alguns atalhos honestos:

| Situação | Atalho |
| --- | --- |
| Cadastro simples, sem regras | Uma classe para tudo |
| Leitura para uma tela | SQL direto para o `record` da API |
| A API é só para a sua própria tela | Menos cuidado com a forma |
| Entre caso de uso e controlador | Devolva o `record` do caso de uso, se servir |

Mantenha separado o que tem **donos diferentes**: a API pública e o banco quase sempre têm.

## Ferramentas

O [MapStruct](/conceitos/dtos-e-mapstruct) escreve as cópias por você e avisa do que ficou de fora. Vale a pena quando há **muitas** classes com muitos campos parecidos. Com cinco, um método chamado `paraFora` é mais fácil de ler e de depurar.

- [ ] A tradução está nos adaptadores
- [ ] Nada sensível existe na forma de fora
- [ ] Cada forma tem um dono diferente
- [ ] Um campo esquecido vira erro de compilação

> [!nao] Teste de ida e volta
>
> Guarde um pedido completo e busque de volta. Se algo se perder na tradução, este teste mostra. Um só já cobre quase todos os campos.

> [!atencao] Três cópias no caminho
>
> API → comando → domínio → entidade do banco → linha. Se o comando é idêntico à API, e ninguém além da web o usa, corte um passo.
