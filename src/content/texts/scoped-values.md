> [!definicao]
>
> Um **ScopedValue** é um valor que fica disponível para **todo o código executado dentro de um trecho**, sem precisar ir como parâmetro. Quando o trecho acaba, ele deixa de existir.

> [!analogia] A pulseira do evento
>
> No parque, você ganha uma **pulseira** na entrada: “Bia, criança, sem glúten”. Todo funcionário lê a pulseira. Ninguém pergunta o seu nome de novo a cada barraca. Você não troca a pulseira no meio do dia. E, ao **sair**, ela é cortada, e a próxima pessoa recebe a sua. O antigo `ThreadLocal` era um crachá que às vezes ficava esquecido na cadeira, e o próximo a sentar virava a Bia.

```animacao
pulseira-do-evento-java
```

## O incômodo que ele resolve

Quem está fazendo o pedido importa lá no fundo, na hora de registrar. No caminho há cinco métodos que não querem saber:

```java
fechar(pedido, usuario) → cobrar(pedido, usuario) → registrar(texto, usuario)
```

## Com a pulseira

```java Pulseira.java
final ScopedValue<String> CLIENTE = ScopedValue.newInstance();

void fechar() { cobrar(); }

void cobrar() { registrar("cobrei R$ 8,00"); }

void registrar(String texto) {
    IO.println("[" + (CLIENTE.isBound() ? CLIENTE.get() : "ninguém") + "] " + texto);
}

void main() {
    ScopedValue.where(CLIENTE, "Bia").run(() -> fechar());
    ScopedValue.where(CLIENTE, "Rui").run(() -> fechar());
    fechar();
}
```

Rodando com `java Pulseira.java`:

```text saída
[Bia] cobrei R$ 8,00
[Rui] cobrei R$ 8,00
[ninguém] cobrei R$ 8,00
```

`where(CLIENTE, "Bia")` põe a pulseira. `run` é o passeio. Fora dele, `isBound()` responde que não há pulseira nenhuma. Se você chamar `get()` sem ela, recebe `NoSuchElementException`.

Para receber um resultado, troque `run` por `call`.

## Um trecho dentro do outro

```java Dentro.java
final ScopedValue<String> CLIENTE = ScopedValue.newInstance();

void main() {
    ScopedValue.where(CLIENTE, "Bia").run(() -> {
        IO.println("antes: " + CLIENTE.get());
        ScopedValue.where(CLIENTE, "sistema").run(() -> IO.println("dentro: " + CLIENTE.get()));
        IO.println("depois: " + CLIENTE.get());
    });
}
```

Rodando com `java Dentro.java`:

```text saída
antes: Bia
dentro: sistema
depois: Bia
```

O valor de fora **volta sozinho**. Não há um `set` que alguém possa esquecer de desfazer.

## Por que não ThreadLocal

`ThreadLocal` faz algo parecido há muitos anos e está em quase todo sistema:

| | `ThreadLocal` | `ScopedValue` |
| --- | --- | --- |
| Mudar no meio | Qualquer um chama `set` | Ninguém muda |
| Quando acaba | Quando alguém lembra de `remove()` | No fim do trecho, sempre |
| Esquecer de limpar | O próximo pedido na mesma thread vê o usuário **anterior** | Não acontece |
| Com muitas threads virtuais | Uma cópia por thread | Dividido, leve |

O terceiro item já causou vazamento de dados de verdade: um cliente vendo as coisas de outro.

Os `ScopedValue` também passam para as subtarefas abertas com `StructuredTaskScope`, sem você fazer nada.

## O que pôr na pulseira

**Combina:** quem está logado, o número do pedido para o log, o idioma, a empresa em um sistema com várias.

**Não combina:** dados da regra de negócio. Se o preço depende da quantidade, `quantidade` é um **parâmetro**. Quem lê a assinatura precisa saber do que o método depende.

- [ ] É informação de contexto, e não da regra
- [ ] O valor é imutável
- [ ] A chave é `static final` ou um campo final

> [!nao] Pronto no Java 25
>
> Depois de várias prévias, os `ScopedValue` ficaram definitivos no 25. Não precisam de `--enable-preview`.

> [!atencao] Virar variável global disfarçada
>
> Com dez chaves, ninguém mais sabe do que um método precisa para funcionar, e o teste falha com um `NoSuchElementException` misterioso. Uma ou duas para o sistema inteiro costumam bastar.
