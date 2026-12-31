> [!definicao]
>
> **Auditar** é conseguir responder, meses depois, “quem mudou isto, quando e por quê?”. Com Terraform, a resposta está em três lugares que se completam.

> [!analogia] O filme, a ata e o ponto
>
> Sumiu dinheiro do caixa. A **ata** diz o que foi combinado. O **ponto** diz quem estava lá. A **câmera** mostra a mão. Um só deixa dúvida; os três contam a história.

```animacao
ata-ponto-camera-terraform
```

## Os três registros

| Registro | Responde |
| --- | --- |
| **Git** | O que mudou, quem pediu, quem aprovou, por quê |
| **CI** | Quando aplicou, com qual plano, se deu certo |
| **Nuvem** (CloudTrail, Cloud Audit Logs, Activity Log) | Quem fez a chamada, de qual endereço |

## Ligar os pontos

Dê um nome à sessão do robô, com o número da execução:

```yaml exemplo
- uses: aws-actions/configure-aws-credentials@v6
  with:
    role-to-assume: arn:aws:iam::123456789012:role/terraform-producao
    role-session-name: github-${{ github.run_id }}
    aws-region: sa-east-1
```

Agora o registro da AWS mostra `terraform-producao/github-18273645`. Com esse número, você abre a execução no GitHub. Da execução, chega ao commit. Do commit, ao pull request, com a conversa toda.

**Do estrago à conversa**

```fluxo
CloudTrail: terraform-producao/github-18273645
Execução 18273645 no GitHub Actions
Commit a1b2c3d
Pull request 87, com o motivo e a aprovação
```

## Quando não foi o robô

Procure quem mexeu em uma regra de rede:

```bash
aws cloudtrail lookup-events \
  --lookup-attributes AttributeKey=EventName,AttributeValue=AuthorizeSecurityGroupIngress \
  --query 'Events[].[EventTime, Username]' --output text
```

Um nome de pessoa ali, e não o do robô, é uma mudança por fora do processo. Foi de propósito? Então o código precisa [ser atualizado](/conceitos/detectar-e-corrigir-drift).

## Um alarme útil

Avise quando alguém que **não é** o robô mudar algo na conta de produção. No EventBridge, a regra observa chamadas de escrita e ignora o papel do Terraform. Um aviso por semana é saudável; vinte mostram que o processo não está funcionando.

## Guardar por quanto tempo

- O histórico do CloudTrail no painel mostra 90 dias. Para mais, mande para um bucket.
- Guarde em uma **conta separada**, onde nem o administrador da produção apaga.
- O log do CI expira. Confira a retenção antes de precisar dele.

> [!nao] Uma chave compartilhada chamada “admin”
>
> O registro existe e não serve: todas as mudanças foram feitas por “admin”. Cada pessoa e cada robô com a sua identidade.

> [!atencao] Não testei o CloudTrail
>
> O emulador que uso não registra chamadas. O comando e os campos vêm da documentação da AWS.
