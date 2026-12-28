> [!definicao]
>
> **Deploy** é **pôr uma versão nova no ar**. No App Platform, ele começa com um push no Git. A versão nova sobe ao lado da antiga, passa por um teste e só então assume.

> [!analogia] A troca de turno
>
> No hospital, o enfermeiro da noite só vai embora depois que o da manhã **chegou**, leu as fichas e disse “pode ir”. Se o da manhã passar mal na porta, o da noite continua. O paciente nem percebe a troca.

```animacao
troca-de-turno-digitalocean
```

## Os jeitos de publicar

| Origem | Como |
| --- | --- |
| Push no GitHub, GitLab ou Bitbucket | `deploy_on_push: true` |
| Imagem no [Container Registry](/conceitos/container-registry-da-digitalocean) | Publica quando chega imagem nova |
| Imagem no Docker Hub ou no GitHub | Só quando você manda |
| Um fluxo seu | [GitHub Actions](/conceitos/github-actions-na-digitalocean) |
| À mão | `doctl apps create-deployment` |

```bash
doctl apps create-deployment ID_DO_APP --wait
doctl apps list-deployments ID_DO_APP
doctl apps logs ID_DO_APP api --type build
doctl apps logs ID_DO_APP api --type deploy
```

## As fases

**Uma publicação**

```fluxo
Build: baixa o código e constrói a imagem
Pre-deploy: roda as tarefas de antes, como a migração
Deploy: sobe os contêineres novos
Teste de saúde: pergunta se estão prontos
Troca: as visitas vão para os novos
Encerramento: os antigos recebem o aviso e saem
```

Se qualquer fase falha, a troca não acontece. A versão antiga segue atendendo.

## Encerrar com educação

Ao sair, o contêiner antigo recebe o sinal `SIGTERM`. O programa deve terminar os pedidos em andamento e fechar. Dá para ajustar o tempo:

```yaml trecho do app spec
termination:
  drain_seconds: 15
  grace_period_seconds: 60
```

## Voltar atrás

No painel, em **Activity**, escolha uma versão que funcionou e clique em **Rollback**. Pela API:

```bash
curl -X POST "https://api.digitalocean.com/v2/apps/$APP_ID/rollback" \
  -H "Authorization: Bearer $DIGITALOCEAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"deployment_id": "ID_DA_VERSAO_BOA"}'
```

| O rollback devolve | O rollback não devolve |
| --- | --- |
| O código | Os dados do banco |
| As variáveis e os tamanhos | Uma coluna que a migração apagou |
| O app spec daquele momento | Arquivos enviados ao Spaces |

São as **dez** últimas versões que deram certo. Depois de voltar, a publicação automática fica presa até você confirmar o rollback ou desfazê-lo.

> [!sim] Mudança de banco em dois passos
>
> Primeiro publique o que **acrescenta** a coluna; na semana seguinte, o que remove a antiga. Assim o rollback sempre encontra um banco que ele entende. Veja [migrações sem parada](/conceitos/migracoes-sem-parada).

> [!nao] Publicar sem teste na branch principal
>
> `deploy_on_push` publica o que chegar. Proteja a branch e exija que os testes passem antes de aceitar o código.

> [!atencao] Mexer na configuração também publica
>
> Trocar uma variável no painel dispara uma publicação, e ela usa o **código mais recente** da branch. Se havia um commit novo ainda não publicado, ele vai junto.
