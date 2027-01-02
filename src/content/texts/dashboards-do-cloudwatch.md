> [!definicao]
>
> Um **dashboard** (painel) do CloudWatch é uma página com gráficos, números e textos lado a lado. Serve para duas horas do dia: de manhã, para ver se a noite foi boa, e no meio de um problema, para achar onde olhar.

> [!analogia] O placar do ginásio
>
> No ginásio do bairro, o placar mostra quatro coisas: pontos, tempo, período e faltas. Da última fileira se entende o jogo. O técnico tem uma prancheta cheia de números, e ela **não vai para o placar**. Se fosse, ninguém saberia quem está ganhando.

```animacao
placar-do-ginasio-aws
```

## O que pôr na tela

**De cima para baixo**

```fluxo
Está tudo bem? | os alarmes, em uma linha de quadrados verdes
O cliente sente? | pedidos, erros e p99 do tempo
Qual serviço? | os mesmos três números, por serviço
Por quê? | CPU, memória, fila, conexões do banco
```

Quem chega no meio da noite lê a primeira linha. Se está verde, volta a dormir. Se não está, desce um degrau.

## O painel é um arquivo

A tela tem 24 colunas. Cada peça (*widget*) diz onde fica e o que mostra:

```json loja.json
{
  "widgets": [
    { "type": "text", "x": 0, "y": 0, "width": 24, "height": 2,
      "properties": { "markdown": "# Loja\nAlgo vermelho? Abra o [passo a passo](https://wiki.quitanda.example/loja)." } },
    { "type": "metric", "x": 0, "y": 2, "width": 12, "height": 6,
      "properties": {
        "title": "Pedidos e erros por minuto",
        "region": "sa-east-1", "period": 60, "stat": "Sum",
        "metrics": [
          ["AWS/ApplicationELB", "RequestCount", "LoadBalancer", "app/loja/50dc6c495c0c9188"],
          [".", "HTTPCode_Target_5XX_Count", ".", ".", { "color": "#d62728", "yAxis": "right" }]
        ] } },
    { "type": "metric", "x": 12, "y": 2, "width": 12, "height": 6,
      "properties": {
        "title": "Tempo de resposta (p99), em segundos",
        "region": "sa-east-1", "period": 60, "stat": "p99",
        "metrics": [["AWS/ApplicationELB", "TargetResponseTime", "LoadBalancer", "app/loja/50dc6c495c0c9188"]],
        "annotations": { "horizontal": [{ "label": "limite combinado", "value": 1 }] } } }
  ]
}
```

O ponto `"."` quer dizer "igual à linha de cima". A `annotation` desenha o risco do limite: sem ele, ninguém sabe se 0,8 é bom ou ruim.

```bash publicar.sh
aws cloudwatch put-dashboard --dashboard-name loja --dashboard-body file://loja.json
aws cloudwatch list-dashboards --query 'DashboardEntries[].DashboardName' --output text
```

```text saída, do emulador
{
    "DashboardValidationMessages": []
}
loja
```

A lista vazia de mensagens é a resposta boa. Se uma vírgula sumir, a resposta é esta:

```text JSON com uma vírgula a menos

aws: [ERROR]: An error occurred (InvalidParameterInput) when calling the PutDashboard operation: Body is invalid JSON
```

Um nome de métrica errado **não** dá erro: o gráfico só aparece vazio. No console, o botão *View/edit source* mostra o JSON de um painel feito com o mouse. Monte lá, copie para o repositório e publique por código.

## Conta feita no gráfico

"300 erros" não diz nada sem saber de quantos pedidos. A **matemática de métricas** divide um pelo outro:

```json um widget com a taxa de erro
{
  "metrics": [
    [{ "expression": "100 * erros / pedidos", "label": "% de erro" }],
    ["AWS/ApplicationELB", "HTTPCode_Target_5XX_Count", "LoadBalancer", "app/loja/50dc6c495c0c9188", { "id": "erros", "visible": false }],
    [".", "RequestCount", ".", ".", { "id": "pedidos", "visible": false }]
  ],
  "stat": "Sum", "period": 60, "region": "sa-east-1"
}
```

As duas métricas originais ficam escondidas, e só a porcentagem aparece. A mesma expressão serve em um [alarme](/conceitos/alarmes-do-cloudwatch).

## Os que já vêm prontos

Antes de montar o seu, abra **Automatic dashboards**. Há um painel pronto para cada serviço que você usa: Lambda, RDS, S3. São grátis e cobrem bem o começo. O [Application Signals](/conceitos/application-signals-no-cloudwatch) monta outro, por serviço seu.

## Quanto custa

| | Preço |
|---|---|
| 3 painéis, com até 50 métricas cada | grátis |
| Cada painel além disso | US$ 3 por mês, cobrado por hora |
| Gráfico que roda consulta de log | os gigabytes lidos, **a cada atualização** |
| Painel compartilhado por link | as leituras de métrica de quem abre |

A terceira linha surpreende. Um painel aberto na TV do escritório, com uma consulta de log atualizada por minuto, lê o mesmo grupo mais de mil vezes por dia. Para a TV, use métricas.

## Painel ou alarme?

```ramos
Alguém precisa agir?
Sim, agora -> Alarme, que toca o telefone
Sim, nesta semana -> Alarme que abre uma tarefa
Não, mas ajuda a entender -> Painel
Ninguém olha há três meses -> Apague
```

Nenhum problema deveria depender de alguém estar olhando a tela.

> [!atencao] Link público
>
> O painel pode ser compartilhado por um link que **qualquer pessoa** abre, sem conta na AWS. Gráfico de vendas, nome de servidor e volume de clientes ficam à vista de quem receber o endereço. Prefira a opção com e-mail e senha ou o login da empresa, e revise a lista de compartilhados de tempos em tempos.
