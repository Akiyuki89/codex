> [!definicao]
>
> O site caiu. É você ou é a AWS? O **AWS Health** responde e vai além: avisa que um servidor **seu** será reiniciado na quinta, que a versão do seu banco perde suporte em maio, que um disco tem defeito. O painel é grátis, e a maioria das pessoas só lembra dele no dia ruim.

> [!analogia] O bilhete da companhia de luz
>
> Apagou a luz. Antes de mexer nos fios, você olha a rua: **apagou em tudo**, então não é em casa. Isso é a página pública. Melhor ainda é o bilhete embaixo da porta: "quinta, das 9h às 12h, desligaremos **este** prédio". Com o bilhete lido na segunda, o açougueiro aluga um gerador. Lido na sexta, ele joga a carne fora.

```animacao
bilhete-da-luz-aws
```

## Duas telas

| | Página pública | Painel da sua conta |
|---|---|---|
| Endereço | `health.aws.amazon.com/health/status` | o mesmo site, com login |
| Mostra | problemas grandes, por região | o que toca os **seus** recursos |
| Manutenção marcada | não | sim |
| Lista de afetados | não | sim, com o número de cada um |

## Os três tipos

| Categoria | É | Exemplo |
|---|---|---|
| `issue` | problema acontecendo | erros na API do balanceador em São Paulo |
| `scheduledChange` | mudança com data | a instância `i-0abc` será desligada no dia 20 |
| `accountNotification` | aviso para a conta | um certificado vai vencer; uma chave apareceu em público |

Dentro das mudanças com data há um grupo valioso, o de **ciclo de vida**: versão do Kubernetes que sai do suporte, banco que precisa subir de versão, linguagem da Lambda que será aposentada. Chegam meses antes, e o painel mostra quais recursos já foram resolvidos.

## Receber sem ter de olhar

O aviso padrão vai para o e-mail do root, que costuma ser a caixa que ninguém abre. Dois caminhos:

**Sem código.** No **AWS User Notifications**, escolha os canais: e-mails, chat e o aplicativo de celular da AWS. Os avisos do Health já chegam nele por padrão.

**Com regra.** O EventBridge recebe os avisos como eventos, e você decide o que fazer com cada um. Este padrão separa o que precisa de gente:

```json regra.json
{
  "source": ["aws.health"],
  "detail-type": ["AWS Health Event"],
  "detail": {
    "eventTypeCategory": ["issue", "scheduledChange"],
    "service": ["EC2", "RDS", "ECS", "LAMBDA", "ELASTICLOADBALANCING"]
  }
}
```

```bash testar.sh
for aviso in desligamento certificado; do
  echo "$aviso: $(aws events test-event-pattern --event-pattern file://regra.json \
    --event file://$aviso.json --query Result)"
done
```

```text dois avisos de exemplo contra a regra, no emulador
desligamento: true
certificado: false
```

O primeiro passa e vai para o plantão. O segundo fica de fora, e uma segunda regra pode mandá-lo para a lista de tarefas. Testar a regra antes importa: uma letra errada no padrão não dá erro, só silêncio.

```bash
aws events put-rule --name avisos-da-aws --event-pattern file://regra.json
aws events put-targets --rule avisos-da-aws \
  --targets Id=plantao,Arn=arn:aws:sns:sa-east-1:123456789012:plantao
```

O tópico precisa de uma política que deixe `events.amazonaws.com` publicar. Sem ela, a regra casa, e nada chega.

## E se a própria região estiver mal?

A regra que mora em São Paulo depende de São Paulo. A AWS manda uma **cópia** de cada aviso para uma região reserva, que para nós é o Oregon (`us-west-2`). Crie a mesma regra lá e jogue fora os repetidos pelo campo `communicationId`.

## Em várias contas

Com uma organização, a visão consolidada junta os avisos de todas as contas em uma só, que pode ser a de segurança ou a de operação. Ligue no painel, em *Organizational view*. Ler os avisos por programa, pela API do Health, exige um [plano de suporte](/conceitos/planos-de-suporte-na-aws) a partir do Business Support+. Por regra do EventBridge, não.

## "É a AWS ou sou eu?"

```ramos
O site caiu
Publicamos algo na última hora -> Somos nós. Volte a versão
Só uma função ou uma rota falha -> Quase certo que somos nós
Vários serviços sem relação falham, em uma zona só -> Pode ser a AWS. Olhe o painel e tire a zona de uso
O painel está verde, mas os erros são 5xx da própria AWS -> Pode ser cedo demais. Abra um chamado e siga o plano
```

Nos primeiros minutos de uma falha grande, o painel ainda está verde. Quem avisa antes é o **seu** [alarme](/conceitos/alarmes-do-cloudwatch). O painel serve para confirmar e para parar de procurar defeito onde não tem.

> [!atencao] A instância que vai ser desligada
>
> O aviso de *retirement* diz que a máquina física por baixo do seu servidor será aposentada. Se o disco é EBS, **parar e ligar** a instância já a muda de máquina, no horário que você escolher. Reiniciar não resolve: ela continua na mesma. Quem ignora o aviso descobre a data junto com os clientes.
