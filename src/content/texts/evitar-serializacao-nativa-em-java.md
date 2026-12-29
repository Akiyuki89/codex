> [!definicao]
>
> **Serialização** é transformar um objeto em bytes, para guardar ou enviar. O Java tem um mecanismo **próprio**, com `Serializable` e `ObjectInputStream`. A recomendação hoje é **não usá-lo** com dados que vêm de fora.

> [!analogia] O pacote sem remetente
>
> Chega um pacote com um recado: “**monte o que está dentro, sem olhar**”. Pode ser um banquinho. Pode ser qualquer outra coisa, e você só descobre **depois de montar**. Com JSON é diferente: chega uma **lista de peças**, você confere se é um banquinho e monta com as suas próprias mãos.

```animacao
pacote-sem-remetente-java
```

## Como é

```java Nativo.java
record Pedido(String cliente, int total) implements Serializable { }

void main() throws Exception {
    var gaveta = new ByteArrayOutputStream();
    try (var saida = new ObjectOutputStream(gaveta)) {
        saida.writeObject(new Pedido("Bia", 21));
    }
    IO.println(gaveta.size() + " bytes para um nome e um número");

    try (var entrada = new ObjectInputStream(new ByteArrayInputStream(gaveta.toByteArray()))) {
        IO.println(entrada.readObject());
    }
}
```

Rodando com `java Nativo.java`:

```text saída
83 bytes para um nome e um número
Pedido[cliente=Bia, total=21]
```

Uma linha para gravar, outra para ler. Tentador. Os problemas:

## 1. Quem escolhe a classe é o pacote

`readObject()` devolve `Object`. O **tipo** a montar está escrito **nos bytes**, e não no seu código. Quem controla os bytes escolhe quais classes serão criadas, dentre todas as que o seu programa tem. Combinando classes comuns de bibliotecas, já se conseguiu fazer servidores executarem comandos. Isso já derrubou muita empresa.

E conferir **depois** não adianta: o estrago ocorre durante a montagem.

## 2. O formato é frágil

Mudou um atributo? Os bytes antigos podem não abrir mais:

```java Mudou.java
class Ficha implements Serializable {
    private static final long serialVersionUID = 1L;
    String nome = "Bia";
}

void main() {
    IO.println(ObjectStreamClass.lookup(Ficha.class).getSerialVersionUID());
}
```

Rodando com `java Mudou.java`:

```text saída
1
```

`serialVersionUID` é o número de versão que tenta controlar isso à mão. Esqueceu, e o Java calcula um que muda com quase qualquer alteração.

## 3. Só o Java lê

O site em JavaScript ou o relatório em Python não abrem.

| | Nativa | JSON |
| --- | --- | --- |
| Quem decide a classe | Os **bytes** | O **seu código** |
| Outra linguagem lê | Não | Sim |
| Dá para ler com os olhos | Não | Sim |
| Aguenta mudanças | Mal | Bem |

## Se não houver escolha

Sistema legado, com bytes que você precisa abrir? Diga **quais** classes aceita e recuse o resto:

```java Filtro.java
record Pedido(String cliente, int total) implements Serializable { }

void main() throws Exception {
    var bytes = new ByteArrayOutputStream();
    try (var s = new ObjectOutputStream(bytes)) { s.writeObject(new ArrayList<>(List.of("intruso"))); }

    try (var entrada = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
        entrada.setObjectInputFilter(ObjectInputFilter.Config.createFilter(
            Pedido.class.getName() + ";java.lang.String;!*"));
        entrada.readObject();
    } catch (InvalidClassException e) {
        IO.println("Barrado: " + e.getMessage());
    }
}
```

Rodando com `java Filtro.java`:

```text saída
Barrado: filter status: REJECTED
```

O `!*` no fim é “**e mais nada**”.

- [ ] Uso JSON para guardar e trocar
- [ ] Nenhum `readObject` recebe dados de fora
- [ ] No legado, há um filtro com lista fechada

> [!nao] Pôr Serializable em tudo
>
> Muito código antigo faz isso por hábito. Sem necessidade, é só mais uma porta.

> [!atencao] O mesmo perigo, com outro nome
>
> Algumas bibliotecas de JSON e YAML têm uma opção que deixa o **texto** escolher a classe. No Jackson, chama-se *default typing*. Deixe desligada, que é o padrão.
