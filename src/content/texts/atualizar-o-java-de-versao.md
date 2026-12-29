> [!definicao]
>
> **Atualizar o Java** são duas mudanças: trocar a **JVM** que roda o programa, e trocar a versão da **linguagem** com que ele é compilado. Dá para fazer uma de cada vez.

> [!analogia] O fogão novo
>
> O fogão novo chegou. As **receitas** continuam as mesmas. As **panelas**, quase todas servem. Menos aquela de fundo torto, que a avó equilibrava com um calço: neste, o encaixe do calço não existe. A Lia não testa isso no dia da festa. Na segunda-feira, põe o fogão novo ao lado do velho e passa panela por panela. Só depois de tudo servir ela pensa nas receitas que só ele sabe fazer.

```animacao
fogao-novo-java
```

## Por que não adiar

A cada seis meses sai uma versão, e a cada dois anos uma **LTS**, com suporte longo: 17, 21, 25. Ficar para trás é ficar sem correção de segurança, e com bibliotecas que já não saem para a sua versão. E o novo costuma gastar menos memória e responder mais rápido **sem mudar o código**.

## A ordem

**Um passo de cada vez**

```fluxo
atualizar bibliotecas, Maven e plugins, ainda no Java velho
rodar os testes na JVM nova, com o código velho
homologação e produção na JVM nova
compilar para a versão nova
usar os recursos novos
```

O segundo passo surpreende: um `.jar` feito no Java 8 **roda** no 25. A JVM nova entende os arquivos antigos. Assim, se algo quebrar, você sabe que foi a JVM, e voltar é só trocar a imagem base.

## O que costuma quebrar

| Desde | O que mudou | Sintoma |
| --- | --- | --- |
| 11 | JAXB, JAX-WS e outros saíram do JDK | `NoClassDefFoundError: javax/xml/bind` |
| 17 | O interior do JDK foi trancado | `InaccessibleObjectException` |
| 18 | UTF-8 virou o padrão em todo sistema | Acentos trocados no Windows |
| 24 | O `SecurityManager` foi desligado de vez | `UnsupportedOperationException` |

E as bibliotecas que mexem em bytecode (Lombok, Mockito, ByteBuddy, ASM) precisam **conhecer** a versão nova. São as primeiras a atualizar.

## Avisos antes da hora

Um programa com hábitos antigos:

```java Antigo.java
import java.util.*;

public class Antigo {
    protected void finalize() { System.out.println("tchau"); }

    public static void main(String[] args) throws Exception {
        Integer nota = new Integer(10);
        System.out.println("nota " + nota + ", ano " + new Date().getYear());

        var campo = ArrayList.class.getDeclaredField("size");       // mexe por dentro do JDK
        campo.setAccessible(true);
        System.out.println(campo.getInt(new ArrayList<>(List.of(1))));
    }
}
```

O `jdeprscan` já vem no JDK e procura o que está marcado para sair:

```text saída
Directory c:
class Antigo uses deprecated method java/lang/Integer::<init>(I)V 
class Antigo uses deprecated method java/util/Date::getYear()I 
class Antigo overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
```

`forRemoval=true` é o urgente: aquilo **vai** sumir. Leia também os avisos do compilador: ele marca com `[removal]` o `new Integer`.

Mas ele não enxerga a [reflexão](/conceitos/reflexao-em-java). Essa só aparece rodando:

```text saída
nota 10, ano 126
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private int java.util.ArrayList.size accessible: module
```

Há uma chave de emergência, que abre a porta: `--add-opens java.base/java.util=ALL-UNNAMED`. Use para ganhar tempo, com data para sair, e procure a versão nova da biblioteca que faz isso.

## Rode com atenção

- Os testes, na versão nova, em um trabalho separado do [pipeline](/conceitos/pipeline-de-java-com-github-actions), antes de ser obrigatório
- `-Xlint:all` ao compilar, e leia os avisos
- Remova as opções antigas da JVM: algumas foram retiradas, e ela **nem abre** com uma opção desconhecida
- Meça memória e tempo antes e depois. O coletor padrão pode ter mudado para o seu caso

## Compilar

```xml
<maven.compiler.release>25</maven.compiler.release>
```

Use `release`, e não `source` e `target`. Os dois antigos deixam você chamar, sem querer, um método que não existe na versão alvo.

- [ ] Existe um trabalho no pipeline com a JVM nova
- [ ] `jdeprscan` não acusa nada com `forRemoval=true`
- [ ] Nenhum `--add-opens` sem data para sair
- [ ] A produção rodou uns dias na JVM nova antes de compilar para ela

> [!nao] De 8 para 25
>
> Pode ir direto? Pode, mas os problemas chegam juntos. Parar no 17 e no 21 custa pouco e mostra qual degrau quebrou o quê. O degrau do 8 para o 17 é o mais alto de todos.

> [!atencao] Mudar tudo no mesmo dia
>
> Java novo, Spring novo e código reescrito, em uma publicação só. Quando algo falhar, serão três suspeitos. Uma mudança por vez.
