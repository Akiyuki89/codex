> [!definicao]
>
> As **regras** chegam dentro do servidor: cada versão traz analisadores novos e os perfis **Sonar way** revisados. Quem herda dele recebe tudo na hora. Os **plugins** de terceiros não: cada um tem o próprio calendário.

> [!analogia] O livro de receitas médicas
>
> Todo ano a tabela de exames muda: a pressão que era "normal" vira "atenção". **Você** não piorou da noite para o dia. O médico bom avisa: "a tabela mudou, por isso o asterisco". O que não avisa deixa a sala de espera **em pânico**.

```animacao
tabela-que-mudou-sonar
```

## Veja o que mudou no perfil

Cada perfil guarda um registro. Estas são as últimas mudanças em um dos nossos:

```bash
curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/qualityprofiles/changelog" \
  -d language=js --data-urlencode "qualityProfile=Ajustes" -d ps=5 |
  jq -r '.events[] | "\(.action)  \(.ruleKey)  \(.ruleName)"'
```

```text registro do perfil
UPDATED  javascript:S3776  Cognitive Complexity of functions should not be too high
DEACTIVATED  javascript:S1481  Unused local variables and functions should be removed
ACTIVATED  javascript:S6958  Literals should not be used as functions
```

Na tela: abra o perfil e clique em **Changelog**. Depois de atualizar o servidor, filtre pela data.

## Depois de cada atualização

**Meia hora bem gasta**

```fluxo
Abra o registro do perfil de fábrica, das linguagens que você usa
Separe as regras novas que vão aparecer muito
Analise um projeto grande e veja o que surgiu
Desligue no perfil do time o que não servir, com o motivo
Avise os outros times antes da próxima análise deles
```

## Regra que sai

Regras também são aposentadas. Elas ficam marcadas como `DEPRECATED`, com a sugestão de qual usar no lugar. Liste as que ainda estão ligadas:

```text regras em aposentadoria ligadas no perfil de JavaScript
0 regra(s)
```

## Plugins de terceiros

| Passo | Por quê |
| --- | --- |
| Veja a tabela de versões no site do plugin | Ele pode não aceitar o servidor novo |
| Troque o `.jar` junto com a atualização | Dois do mesmo plugin impedem a subida |
| Leia o log da subida | O plugin que falhou aparece ali |
| Se ele não sobe, tire e siga | Um plugin não pode prender o servidor em uma versão antiga |

```ramos
Os problemas dobraram depois de atualizar
São de regras novas -> Esperado: avise, e ajuste o perfil
São de um tipo que não existia -> Veja se algo foi reclassificado, como os hotspots
Aparecem em código novo, reprovando entregas -> Converse: talvez desligar por um mês
Não é nada disso -> Veja se uma pasta entrou na análise
```

> [!nao] Herde, e revise
>
> Quem copia o perfil de fábrica, em vez de herdar, não leva sustos. Também não leva as regras que pegariam o erro do mês que vem. O susto se resolve com um aviso de duas linhas.

> [!atencao] A tabela mudou
>
> O seu sangue é o mesmo; o asterisco é novo. Diga isso ao time antes que ele veja o asterisco sozinho.
