> [!definicao]
>
> Um **incidente de segurança** é um acesso que não deveria existir. A resposta tem quatro etapas: **conter**, **preservar**, **investigar** e **recuperar**.

> [!analogia] O vazamento no apartamento
>
> Primeiro, **feche o registro**. Não comece trocando o piso. Depois, tire **fotos** para o seguro. Só então descubra **de onde** veio, e conserte o cano, e não só a mancha. E olhe se não há **outro** cano no mesmo estado.

```animacao
fechar-o-registro-gcp
```

## O caso mais comum: vazou uma chave

Uma chave de conta de serviço foi parar em um repositório público. Robôs a encontram em **minutos**.

**1. Conter**

```bash
C=loja-antiga@loja-prod.iam.gserviceaccount.com

# desativa a chave: dá para reverter, e o rastro fica
gcloud iam service-accounts keys disable 8f2c1d... --iam-account=$C

# token já emitido vive até 1 hora: tire também o acesso
gcloud iam service-accounts disable $C
```

> [!atencao] A chave desligada ainda pode valer por uma hora
>
> Um **token** tirado antes continua bom até vencer. Por isso, desative a **conta**, e não só a chave. Vai parar algo legítimo? Provavelmente. Compare com o que o invasor está fazendo.

**2. Preservar**

```bash
gcloud compute snapshots create prova-web-1 \
  --source-disk=web-1 --source-disk-zone=southamerica-east1-a \
  --labels=incidente=2026-12-26
```

Depois, isole a VM com uma regra de firewall que barra tudo, em vez de apagar. A memória some ao desligar: decida antes se precisa dela.

**3. Investigar**

```bash
# tudo o que aquela conta fez
gcloud logging read '
  logName:"cloudaudit.googleapis.com"
  protoPayload.authenticationInfo.principalEmail="loja-antiga@loja-prod.iam.gserviceaccount.com"
' --freshness=30d --order=asc --format=json > tudo.json
```

As perguntas: **quando** foi o primeiro uso estranho? De qual **IP**? O que **leu**? O que **criou**?

**4. Recuperar**

O invasor costuma deixar uma porta para voltar. Procure:

- [ ] Contas de serviço e chaves novas
- [ ] Papéis dados a e-mails de fora
- [ ] VMs em regiões que você não usa, quase sempre com GPU, para mineração
- [ ] Gatilhos, funções e agendamentos novos
- [ ] Regras de firewall abertas

## O roteiro, pronto antes

| Item | Já decidido? |
| --- | --- |
| Quem comanda, e quem fala com os clientes | |
| Onde se conversa, se o e-mail estiver comprometido | |
| A conta de emergência, com a senha em um cofre físico | |
| Contato do suporte do Google e do jurídico | |
| Prazo para comunicar: a LGPD exige avisar a autoridade | |

> [!sim] Ensaie com um susto combinado
>
> Uma vez por semestre, alguém anuncia: "a chave do estoque vazou, são 10h02". O time segue o roteiro. O que faltar, e sempre falta, vira tarefa.

> [!nao] Culpar a pessoa
>
> Quem tem medo esconde, e o próximo incidente é descoberto três semanas depois. Escreva o que o **sistema** permitiu: por que existia uma chave? Por que nada avisou?

> [!dominio]
>
> E o acesso **do próprio Google**? O *Access Transparency* registra quando um funcionário deles toca nos seus dados, e o *Access Approval* exige a sua autorização antes. Para setores regulados, o **Assured Workloads** cria uma pasta em que região, chave e equipe de suporte já seguem a norma escolhida, e avisa quando algo sai dela.
