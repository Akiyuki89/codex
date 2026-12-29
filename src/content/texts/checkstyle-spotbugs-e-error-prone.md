> [!definicao]
>
> **Análise estática** é examinar o código sem rodar o programa. **Checkstyle**, **SpotBugs** e **Error Prone** são três ferramentas de Java que fazem isso, em momentos diferentes.

> [!analogia] A vistoria do carro
>
> Para vender o carro, ele passa por três pessoas. A primeira **olha por fora**: placa legível, faróis no lugar. A segunda **abre o capô** e procura vazamento. A terceira vai **no banco do lado** enquanto você dirige e avisa na hora: “a seta!”. Checkstyle olha por fora. SpotBugs abre o capô. Error Prone vai ao lado e fala antes de você errar.

```animacao
vistoria-do-carro-java
```

## Um código com defeito

Compila sem nenhum aviso. Procure os dois erros antes de continuar:

```java src/main/java/cantina/Cliente.java
package cantina;

class Cliente {
    private final String nome;
    private final Integer pontos;

    Cliente(String nome, Integer pontos) {
        nome.trim();
        this.nome = nome;
        this.pontos = pontos;
    }

    boolean empatouCom(Cliente outro) {
        return pontos == outro.pontos;
    }

    String nome() {
        return nome;
    }
}
```

## Error Prone: ao lado do motorista

Ele se encaixa no compilador. Feito pelo Google, procura erros que quase sempre são defeito de verdade.

```xml
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-compiler-plugin</artifactId>
  <version>3.16.0</version>
  <configuration>
    <compilerArgs>
      <arg>-XDcompilePolicy=simple</arg>
      <arg>--should-stop=ifError=FLOW</arg>
      <arg>-Xplugin:ErrorProne</arg>
    </compilerArgs>
    <annotationProcessorPaths>
      <path>
        <groupId>com.google.errorprone</groupId>
        <artifactId>error_prone_core</artifactId>
        <version>2.54.0</version>
      </path>
    </annotationProcessorPaths>
  </configuration>
</plugin>
```

Ele também pede um arquivo `.mvn/jvm.config` com algumas permissões. A lista pronta está na [página de instalação](https://errorprone.info/docs/installation).

Agora o mesmo código **não compila**:

```text saída
[ERROR] src/main/java/cantina/Cliente.java:[14,23] [BoxedPrimitiveEquality] Comparison using reference equality instead of value equality. Reference equality of boxed primitive types is usually not useful, as they are value object
[ERROR] src/main/java/cantina/Cliente.java:[8,18] [ReturnValueIgnored] Return value of 'trim' must be used
[WARNING] src/main/java/cantina/Cliente.java:[14,23] [ReferenceEquality] Comparison using reference equality instead of value equality
```

Os dois defeitos:

1. `nome.trim()` **devolve** um texto novo e não muda o original. O resultado foi jogado fora. O certo é `this.nome = nome.trim()`
2. `pontos == outro.pontos` compara se é o **mesmo objeto**, porque `Integer` é objeto. Com números pequenos parece funcionar. O certo é `equals`

## SpotBugs: abre o capô

Ele lê os `.class`, depois de compilar. Isso o deixa ver o caminho dos dados entre métodos.

```bash
mvn compile spotbugs:check
```

```text saída
[ERROR] High: Suspicious comparison of Integer references in cantina.Cliente.empatouCom(Cliente) [cantina.Cliente] At Cliente.java:[line 14] RC_REF_COMPARISON
[ERROR] High: Return value of String.trim() ignored in new cantina.Cliente(String, Integer) [cantina.Cliente] At Cliente.java:[line 8] RV_RETURN_VALUE_IGNORED
```

Achou os mesmos dois, por outro caminho. Em código maior, um costuma pegar o que o outro deixa passar.

## Checkstyle: olha por fora

Confere **regras de escrita**: nomes, tamanho dos métodos, chaves obrigatórias, ordem dos imports. Não entende o que o código faz. Se você já usa formatação automática, metade do trabalho dele está feito. Guarde-o para as regras de nome e de tamanho.

## Qual usar

| Ferramenta | Olha | Acha | Custo |
| --- | --- | --- | --- |
| Error Prone | Durante a compilação | Defeitos prováveis | Baixo, comece por ele |
| SpotBugs | O arquivo compilado | Defeitos e riscos | Mais lento, mais alarme falso |
| Checkstyle | O texto | Fuga do padrão | Baixo, pede configuração |
| SonarQube | Tudo, com painel | Um pouco de cada | Um servidor para cuidar |

## Ligar em um projeto antigo

Ligar tudo de uma vez mostra três mil avisos, e a equipe desliga no mesmo dia. Faça assim:

1. Ligue só o que é **erro**, e conserte
2. Escolha **uma** categoria de aviso por semana
3. Depois de limpa, ela passa a **barrar** o build

- [ ] Pelo menos uma ferramenta roda no servidor
- [ ] O build para quando ela acha um erro
- [ ] Cada exceção tem um motivo escrito

> [!nao] Calar um aviso
>
> Às vezes a ferramenta se engana. Silencie **aquele ponto**, com `@SuppressWarnings("NomeDaRegra")` e um comentário dizendo por quê. Nunca desligue a regra inteira por causa de um caso.

> [!atencao] Passou, então está certo
>
> Essas ferramentas conhecem erros **comuns**. Elas não sabem que o desconto deveria ser 10%, e não 1%. Para isso existem testes e revisão.
