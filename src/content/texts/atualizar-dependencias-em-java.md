> [!definicao]
>
> **Atualizar dependências** é trocar as bibliotecas por versões mais novas. Serve para receber correções, principalmente as de segurança, sem quebrar o que funciona.

> [!analogia] A despensa da cantina
>
> Uma vez por semana, a Lia olha a despensa. Troca o que está perto de vencer, um pote de cada vez, e **prova** antes de servir. Leva dez minutos. Na cantina ao lado, ninguém olha faz três anos. No dia em que olharem, vai ser a prateleira **inteira** de uma vez, e ninguém vai saber qual pote estragou o molho.

```animacao
despensa-java
```

## O que os números dizem

A maioria das bibliotecas segue o **versionamento semântico**. São três números, como em `3.22.1`:

| Número | Nome | Quando sobe | O que esperar |
| --- | --- | --- | --- |
| **3**.22.1 | *major* | Mudaram algo que quebra quem usa | Leia o guia, reserve tempo |
| 3.**22**.1 | *minor* | Novidade que não quebra | Quase sempre tranquilo |
| 3.22.**1** | *patch* | Correção | Atualize logo |

É uma promessa, e promessas falham. Por isso os testes.

Letras no fim, como `-RC1`, `-M2` ou `-beta`, marcam versões **de ensaio**. Não use em produção.

## Ver o que está velho

Em um projeto com três bibliotecas paradas há algum tempo:

```bash
mvn versions:display-dependency-updates
```

```text saída
com.google.guava:guava ...................... 32.0.0-jre -> 33.8.0-jre
org.apache.commons:commons-lang3 .................... 3.14.0 -> 3.22.0
org.assertj:assertj-core ............................ 3.24.0 -> 3.27.7
```

À esquerda, o que você tem. À direita, o que existe. Rodei em 29 de dezembro de 2026, então no seu computador os números serão outros. Antes de aceitar uma sugestão, olhe o fim dela: se terminar em `-M1` ou `-RC1`, é versão **de ensaio**.

## O passo a passo

1. **Uma família por vez.** Se quebrar, você sabe quem foi
2. **Leia as notas** da versão, na página do projeto. Procure por *breaking changes*
3. **Troque o número** no pom
4. **Rode `mvn verify`** e leia também os avisos: algo marcado como `deprecated` hoje some amanhã
5. **Guarde no Git** com uma mensagem clara. Voltar atrás é desfazer um commit

Para subir várias do mesmo projeto juntas, use um BOM.

## Deixar um robô avisar

O **Dependabot** (do GitHub) e o **Renovate** leem o seu pom e abrem um pedido de mudança a cada versão nova. Os testes rodam no pedido. Se passaram, falta você aprovar.

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: maven
    directory: /
    schedule:
      interval: weekly
```

O robô troca números. Ele não lê as notas nem entende o seu sistema.

## Falhas de segurança

Uma biblioteca pode ter uma falha conhecida e publicada, com um código do tipo `CVE-2021-44228`. Esse foi o caso do Log4j, em dezembro de 2021, que deixou milhares de sistemas correndo para atualizar. Quem tinha as versões em dia trocou um número. Quem estava cinco anos atrasado teve de atualizar tudo sob pressão.

Ferramentas como o Dependabot, o OWASP Dependency-Check e o OSV-Scanner comparam a sua lista com as falhas conhecidas. Coloque uma delas no servidor de integração.

- [ ] Existe um dia combinado para olhar
- [ ] Os testes rodam a cada atualização
- [ ] Alguém recebe o aviso de falha de segurança
- [ ] Nada em produção usa versão de ensaio

> [!nao] Esperar uns dias também é cuidado
>
> Versão nova que não corrige segurança pode esperar uma semana. Se veio com defeito ou foi adulterada, alguém costuma descobrir nesse tempo. Correção de falha grave não espera.

> [!atencao] Se está funcionando, não mexe
>
> Vale para o fogão, não para bibliotecas. O risco cresce parado: as falhas vão sendo descobertas, e a distância até a versão atual aumenta.
