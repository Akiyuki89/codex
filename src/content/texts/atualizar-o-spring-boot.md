> [!definicao]
>
> **Atualizar o Spring Boot** é trocar a versão dele e, com ela, a de dezenas de bibliotecas que ele escolhe e testa em conjunto. A versão **maior** (o primeiro número) pode quebrar o seu código; a **menor**, em geral, não.

> [!analogia] A escada do farol
>
> O farol tem quatro andares. Quem tenta pular um **andar inteiro** cai. Quem sobe degrau por degrau chega cansado, e chega. Em cada patamar há uma placa: “no próximo andar, a porta da esquerda não existe mais”. Quem para e lê já sobe pelo lado certo. E quem ficou dez anos no térreo tem muita escada pela frente, mas os degraus são do mesmo tamanho.

```animacao
escada-do-farol-java
```

## O calendário

Sai uma versão menor a cada seis meses, por volta de maio e novembro. Cada uma recebe correções gratuitas por **pouco mais de um ano**. A 3.5, última da linha 3, terminou em junho de 2026. A 4.0 termina em 31 de dezembro de 2026.

Ou seja: quem atualiza uma vez por ano, com calma, nunca fica descoberto. Quem espera três faz uma mudança enorme de uma vez.

## O caminho

**Degrau por degrau**

```fluxo
2.x → última 2.7
2.7 → 3.0, com Java 17 e jakarta
3.x → última 3.5
3.5 → 4.0
4.0 → a mais nova da linha 4
```

A última versão de cada linha **avisa** o que vai sumir na próxima. Nela, compile com `-Xlint:deprecation` e zere os avisos. Metade da mudança seguinte já fica feita.

## O que mudou nos andares

**Do 2 para o 3:** Java 17 no mínimo, e `javax` virou `jakarta`:

```java
import javax.persistence.Entity;      // antes
import jakarta.persistence.Entity;    // depois
```

É só um nome, em centenas de arquivos. Mas toda biblioteca que usava o nome antigo precisa de versão nova. Cuidado: `javax.sql` e `javax.crypto` são do **próprio Java** e ficam como estão.

**Do 3 para o 4:**

- **Jackson 3**: o pacote passou de `com.fasterxml.jackson` para `tools.jackson` (as anotações ficaram no antigo), e o `JsonMapper` é imutável
- **Peças menores**: cada tecnologia ganhou o seu módulo e o seu starter. Usava o Flyway só com a biblioteca dele? Agora precisa do `spring-boot-starter-flyway`
- O starter `web` passou a se chamar `webmvc`. O nome antigo ainda funciona
- O que estava marcado para sair na linha 3 **saiu**, como o `@MockBean`, trocado por `@MockitoBean`

## A configuração que mudou de nome

Uma propriedade com nome antigo é **ignorada em silêncio**. É o erro mais traiçoeiro: o programa abre, e a sua configuração não vale. O tradutor avisa:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-properties-migrator</artifactId>
  <scope>runtime</scope>
</dependency>
```

```yaml src/main/resources/application.yml
server.max-http-header-size: 20KB
spring.dao.exceptiontranslation.enabled: true
```

```text saída
The use of configuration keys that have been renamed was found in the environment:
Property source application.yml:
	Key: server.max-http-header-size
		Line: 1
		Replacement: server.max-http-request-header-size
	Key: spring.dao.exceptiontranslation.enabled
		Line: 2
		Replacement: spring.persistence.exceptiontranslation.enabled
```

Arrume os nomes e **tire** a dependência. Ela é só para a mudança.

## Não brigue com a lista

O Spring Boot traz uma lista de versões que funcionam juntas. Cada versão fixada à mão no seu `pom.xml` é uma exceção que alguém esqueceu. Antes de subir, apague as que puder:

```bash
./mvnw versions:display-property-updates
```

## Na prática

1. Leia o *guia de migração* da versão, no site do Spring. Uma hora de leitura poupa dias
2. Deixe o [OpenRewrite](/conceitos/openrewrite) fazer a parte repetitiva
3. Confira à mão: segurança, consultas e **o formato do JSON** que sai (guarde um exemplo antes e compare)
4. Publique primeiro o serviço menos importante

- [ ] Sei até quando a minha versão recebe correções
- [ ] Nenhum aviso de `deprecated` na versão atual
- [ ] As versões vêm da lista do Boot
- [ ] Um teste compara o JSON de antes e de depois

> [!nao] Só a menor já ajuda
>
> De 4.1 para 4.2, ou de 4.2.0 para 4.2.1, costuma ser trocar um número e rodar os testes. Deixe um robô, como o Dependabot, abrir esse pedido toda semana.

> [!atencao] “Está funcionando, não mexe”
>
> Funciona até o dia da falha grave. Aí você precisa subir três andares **com pressa**, porque a correção só saiu para as versões vivas.
