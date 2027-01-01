> [!definicao]
>
> Mudar de edição é pagar por recursos que a **Community Build** não tem. Vale quando um limite dela **custa mais caro** do que a licença. Não vale quando o problema é ninguém olhar para o resultado.

> [!analogia] Trocar de carro
>
> A família cresceu, e cinco pessoas não cabem mais: **troque**. O carro vive sujo e sem revisão: o novo **também vai** ficar sujo. Antes de ir à concessionária, escreva em um papel **o que não cabe**. Se o papel ficar em branco, lave o carro.

```animacao
familia-e-carro-sonar
```

## Os sinais

```ramos
O que está doendo?
O problema só aparece depois do merge -> Developer, ou Cloud
Precisa achar injeção que atravessa arquivos -> Developer, ou uma ferramenta de segurança própria
A análise espera 40 minutos na fila todo dia -> Enterprise, ou mais de um servidor
A diretoria quer PDF de 200 projetos -> Enterprise
Ninguém abre o SonarQube -> Nenhuma edição resolve isso
```

## Conte as linhas antes

As pagas são cobradas por **linhas de código**, somando todos os projetos. Seu servidor sabe o total:

```bash
curl -s -u "$SONAR_TOKEN:" -G "$SONAR/api/components/search_projects" \
  --data-urlencode "ps=500" --data-urlencode "f=analysisDate" |
  jq -r '.components[].key' |
while read p; do
  curl -s -u "$SONAR_TOKEN:" "$SONAR/api/measures/component?component=$p&metricKeys=ncloc" |
    jq -r '.component | "\(.measures[0].value // 0) \(.key)"'
done | sort -rn | awk '{ t += $1; print } END { print t, "no total" }'
```

Olhe os maiores da lista. É comum um projeto com código gerado valer por vinte. Exclua o que não é seu **antes** de pedir o preço, e a faixa muda.

## Três caminhos

| | Developer, no seu servidor | SonarQube Cloud | Ficar na gratuita |
| --- | --- | --- | --- |
| Pull request | Sim | Sim | Não |
| Quem cuida do servidor | Você | A Sonar | Você |
| O relatório sai da empresa | Não | Sim | Não |
| Custo além da licença | Máquina, backup, atualização | Quase nenhum | Máquina, backup, atualização |
| Volta atrás | Possível, com cuidado | Recomeçar em outro lugar | Não se aplica |

## Quanto custa não mudar

Faça a conta com os números do seu time. Um exemplo inventado:

| Conta | Valor |
| --- | --- |
| Problemas achados **depois** do merge, por mês | 40 |
| Tempo a mais em cada um: voltar, entender, refazer, revisar | 20 minutos |
| Total por mês | cerca de 13 horas |

Se 13 horas do time custam menos do que a licença, fique. Se custam mais, a conversa com a chefia já tem um argumento.

## Antes de pagar, tente de graça

**O que costuma bastar**

```fluxo
Ligue a extensão do editor em modo conectado
Analise a branch principal a cada merge
Bloqueie a PRÓXIMA entrega enquanto o portão estiver vermelho
Use um linter no pull request, com as regras mais importantes
```

> [!nao] Preço se pergunta na fonte
>
> Valores e faixas mudam, e este artigo não cita nenhum de propósito. Peça um teste da edição paga antes de fechar, e use o seu projeto de verdade no teste.

> [!atencao] O papel em branco
>
> Escreva o que não cabe no carro atual. Se for "a família", troque. Se for "a vontade de lavar", lave.
