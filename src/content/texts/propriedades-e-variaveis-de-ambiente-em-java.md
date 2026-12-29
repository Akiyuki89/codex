> [!definicao]
>
> **Configuração** é tudo o que muda de um lugar para outro **sem mudar o programa**: endereço do banco, porta, senha. Ela vem de fora, por **arquivos** ou por **variáveis de ambiente**.

> [!analogia] O controle do videogame
>
> O jogo é o mesmo na sua casa e na do primo. Você joga com a mão esquerda, som baixo e legenda; ele, tudo ao contrário. Cada um abre o menu **Opções**. Ninguém pede à fábrica **outro disco** por causa do volume. Configuração escrita no código é a fábrica fazendo um disco para cada casa.

```animacao
opcoes-do-jogo-java
```

## Variável de ambiente

É um valor que o sistema entrega ao programa quando ele começa:

```java Ambiente.java
void main() {
    String porta = System.getenv().getOrDefault("CANTINA_PORTA", "8080");
    IO.println("Abrindo na porta " + porta);
}
```

```bash
java Ambiente.java
CANTINA_PORTA=9000 java Ambiente.java
```

```text saída
Abrindo na porta 8080
Abrindo na porta 9000
```

O mesmo programa, duas configurações, nenhuma linha alterada. É o jeito preferido em servidores e contêineres.

## Arquivo properties

Texto simples, `chave=valor`:

```properties cantina.properties
# horário de funcionamento
abre=10:00
fecha=17:30
nome=Cantina da Lia
```

```java Arquivo.java
void main() throws IOException {
    var config = new Properties();
    try (var leitor = Files.newBufferedReader(Path.of("cantina.properties"))) {
        config.load(leitor);
    }
    var abre = LocalTime.parse(config.getProperty("abre"));
    IO.println(config.getProperty("nome") + " abre às " + abre);
    IO.println(config.getProperty("telefone", "sem telefone"));
}
```

Rodando com `java Arquivo.java`:

```text saída
Cantina da Lia abre às 10:00
sem telefone
```

Tudo chega como **texto**. Converta logo, com `LocalTime.parse` ou `Integer.parseInt`.

## Conferir no começo

```java Conferir.java
record Config(int porta, String senhaDoBanco) {
    static Config ler(Map<String, String> ambiente) {
        var faltam = Stream.of("PORTA", "SENHA_BANCO").filter(c -> !ambiente.containsKey(c)).toList();
        if (!faltam.isEmpty()) throw new IllegalStateException("Faltam variáveis: " + faltam);
        return new Config(Integer.parseInt(ambiente.get("PORTA")), ambiente.get("SENHA_BANCO"));
    }

    @Override public String toString() { return "Config[porta=" + porta + ", senha=***]"; }
}

void main() {
    IO.println(Config.ler(Map.of("PORTA", "8080", "SENHA_BANCO", "girassol")));
    Config.ler(Map.of("PORTA", "8080"));
}
```

Rodando com `java Conferir.java`:

```text saída
Config[porta=8080, senha=***]
Exception in thread "main" java.lang.IllegalStateException: Faltam variáveis: [SENHA_BANCO]
	at Conferir$Config.ler(Conferir.java:4)
	at Conferir.main(Conferir.java:13)
```

É melhor o programa **nem subir** do que subir e descobrir às 22h, no primeiro pedido, que falta a senha. E veja o `toString` com asteriscos.

Receber um `Map`, em vez de chamar `getenv` lá dentro, permitiu testar sem mexer no sistema.

| O quê | Onde |
| --- | --- |
| Porta, endereços | Variável ou arquivo |
| Textos, horários, limites | Arquivo |
| **Senhas e chaves** | Variável ou cofre de segredos. Nunca no Git |
| Regra de negócio | No código |

- [ ] Nada de senha no código nem no Git
- [ ] Tudo é conferido ao iniciar
- [ ] Há um arquivo de **exemplo**, sem valores reais

> [!nao] if (ambiente é produção) espalhado
>
> O código não deveria saber onde está. Ele lê “enviar e-mail: sim ou não”, e cada lugar responde.

> [!atencao] A senha que já foi
>
> Se uma senha entrou no Git, apagar no commit seguinte **não resolve**: ela está no histórico. Troque a senha.
