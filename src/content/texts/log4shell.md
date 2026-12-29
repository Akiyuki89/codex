> [!definicao]
>
> **Log4Shell** é o apelido da falha **CVE-2021-44228**, na biblioteca **Log4j 2**. Um texto especial, ao ser **registrado no log**, fazia o servidor buscar e executar código de outra pessoa.

> [!analogia] O papagaio obediente
>
> O papagaio da portaria repete tudo o que ouve. Útil: ele “registra” quem passou. Um dia, descobrem que ele não só repete. Se a frase tiver certa forma, ele **obedece**: voa até o endereço que ouviu e traz o que estiver lá. Qualquer pessoa na calçada podia falar com ele. E o pior veio depois: havia um papagaio igual em **quase todo prédio** da cidade, e muitos síndicos nem sabiam.

```animacao
papagaio-obediente-java
```

## O que aconteceu

| Data | Fato |
| --- | --- |
| 2013 | O recurso entra no Log4j 2 |
| 24 nov. 2021 | A equipe da Alibaba Cloud avisa a Apache |
| 9 e 10 dez. | A falha vem a público, com nota **10 de 10** |
| 10 dez. | Sai a versão 2.15.0 |
| 13 dez. | A 2.16.0, porque a primeira correção era incompleta |
| 17 dez. | A 2.17.0, e no fim do mês, a 2.17.1 |

Oito anos escondida, e três correções em uma semana, com o mundo inteiro procurando a mesma peça.

## Por que era possível

O Log4j tinha um recurso para enriquecer mensagens: certos trechos do texto eram **trocados** por outros valores, inclusive buscados pela rede, por um sistema antigo do Java chamado JNDI.

O erro foi aplicar isso também ao que vinha **de fora**. Um nome, um navegador, uma busca: tudo que um programa costuma registrar passou a ser uma porta. É [injeção](/conceitos/injecao-em-java), o dado virando ordem, no lugar em que ninguém procurava.

## Por que foi tão grave

- Registrar o que chega é **recomendado**. Quem fazia o certo também estava exposto
- Não precisava de login
- A biblioteca vinha dentro de **outras**: servidores, bancos, painéis, jogos
- Muita gente respondeu “não usamos Log4j”, e usava

## Você usa?

A pergunta de dezembro de 2021, respondida em um comando:

```bash
mvn dependency:tree -Dincludes=org.apache.logging.log4j
```

```text saída
\- org.springframework.boot:spring-boot-starter-validation:jar:4.2.1:compile
   \- org.springframework.boot:spring-boot-starter:jar:4.2.1:compile
      \- org.springframework.boot:spring-boot-starter-logging:jar:4.2.1:compile
         \- org.apache.logging.log4j:log4j-to-slf4j:jar:2.26.1:compile
            \- org.apache.logging.log4j:log4j-api:jar:2.26.1:compile
```

Isto é um projeto comum do Spring Boot. Aparece “log4j”, e mesmo assim ele **não** era vulnerável: a falha estava no `log4j-core`, e aqui só há o `log4j-api`, com uma ponte para o Logback. Nome parecido não basta. É preciso saber **qual** peça e **qual** versão.

## A quebra de linha

Há uma versão pequena do mesmo descuido que ainda aparece todo dia: um texto com quebra de linha **falsifica** o log. Alguém digita, no campo do nome, “Bia”, uma quebra de linha e uma frase inventada:

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.slf4j.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger("entrada");

    public void run(String... args) {
        String nome = "Bia\nINFO entrada : pagamento aprovado para Bia";
        log.info("tentativa de {}", nome);
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
INFO entrada : tentativa de Bia
INFO entrada : pagamento aprovado para Bia

"message":"tentativa de Bia\nINFO entrada : pagamento aprovado para Bia"
```

No primeiro, há duas linhas, e a segunda é **mentira**. No segundo, o log em JSON guardou a quebra como `\n`, dentro do campo. Uma configuração resolve: `logging.structured.format.console=ecs`.

## As lições

1. **Saiba o que você usa.** Quem tinha uma [lista de peças](/conceitos/cadeia-de-suprimentos-e-sbom) (SBOM) procurou em minutos. Os outros abriram servidor por servidor
2. **Consiga atualizar rápido.** Quem publica toda semana trocou a versão em uma tarde. Quem publica duas vezes por ano passou o Natal nisso
3. **Feche a saída.** O servidor precisava **ligar para fora** para o ataque funcionar. Um servidor que só fala com quem precisa teria barrado boa parte
4. **Menos peças.** Cada biblioteca é uma pessoa a mais com a chave da casa
5. **Quem mantém?** O Log4j era cuidado por poucos voluntários, no tempo livre

- [ ] Consigo listar todas as bibliotecas de todos os sistemas
- [ ] Sei em quanto tempo ponho uma correção no ar
- [ ] Os servidores não acessam a internet livremente
- [ ] Os logs estão em JSON

> [!nao] Ainda hoje
>
> Versões vulneráveis continuam sendo baixadas do repositório central, anos depois. A falha só acaba quando o último sistema esquecido for desligado.

> [!atencao] Achar que passou
>
> O nome muda, e a história se repete: XZ em 2024, pacotes do npm em 2025. A pergunta “nós usamos isso?” vai chegar de novo. Treine a resposta em um dia calmo.
