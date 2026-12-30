> [!definicao]
>
> **Auditoria** é poder responder, depois, **quem** fez **o quê** e **quando**, com um registro em que se confia. Serve para achar um engano, para investigar um acesso estranho e para cumprir regras.

> [!analogia] O caderno da portaria
>
> Hora, nome, apartamento, assinatura. Ninguém lê o caderno todo dia. Ele serve para o dia em que **alguma coisa sumiu**. E só presta se todo mundo assina e se **ninguém arranca páginas**.

```animacao
caderno-da-portaria
```

## O histórico do dashboard

Este vem ligado, e é gratuito. Cada salvamento cria uma **versão**:

```text saída
3  sol  limite de volta para 12
2  beto  (sem mensagem)
1  sol  Initial save
```

No dashboard, **Settings**, **Versions**. Marque duas e clique em **Compare**: aparece a diferença, campo por campo. **Restore** volta à antiga e cria uma versão **nova**, então nada se perde.

A linha sem mensagem é a que dói. Ao salvar, há um campo para dizer **por quê**. Combine de preencher.

O Grafana guarda as últimas **20** versões de cada dashboard. O número muda em `versions_to_keep`.

## O log do servidor

Com `router_logging`, cada pedido vira uma linha:

```ini
[server]
router_logging = true
```

O Beto apagou o dashboard. Filtrando o log por `DELETE`:

```text saída
uname=beto  method=DELETE  path=/api/dashboards/uid/fornos  status=200
```

Estão ali o **quem** (`uname`), o **quê** e o resultado. O endereço IP também vem na linha. E as tentativas de entrar com senha errada:

```text saída
uname=  method=GET  path=/api/user  status=401  errorMessageID=password-auth.failed
uname=  method=POST  path=/login  status=401  errorMessageID=password-auth.failed
```

O `uname` veio **vazio**: ninguém entrou, então o log não diz qual conta tentaram. Para saber, olhe o registro do [provedor de login](/conceitos/login-unico-no-grafana), que costuma guardar isso.

## Leve o registro para longe

Um log na mesma máquina pode ser apagado por quem a invadiu. Mande para o [Loki](/conceitos/grafana-loki), com outro dono. Aí dá para criar alertas:

```logql
sum(count_over_time({servico="grafana"} |= "status=401" [5m])) > 20
```

Vinte recusas em cinco minutos: alguém esqueceu a senha, um token venceu, ou alguém está tentando adivinhar. As três valem uma olhada.

## O que a edição gratuita não tem

O **audit log** de verdade, com cada ação em formato próprio, inclusive mudanças de permissão, é da **Enterprise** e do Cloud. O `router_logging` chega perto: diz que alguém chamou o endereço, e não **o que mudou**.

Um caminho que cobre boa parte disso de graça é o [Git](/conceitos/dashboards-como-codigo-no-grafana). Se dashboards, alertas e fontes só mudam por *pull request*, o histórico tem autor, motivo, revisão e diferença.

## Quem perguntou o quê

O Prometheus não sabe quem é quem. O `query_log_file` guarda **o texto** das consultas. Já o Grafana, com `send_user_header = true` na seção `[dataproxy]`, envia o login da pessoa em um cabeçalho. Um proxy na frente do banco pode registrar os dois juntos.

Nos bancos SQL, um usuário só para o Grafana já separa o que veio dele.

## O mínimo que presta

- [ ] Contas **pessoais**. Com um `admin` dividido por cinco, o log diz só “admin”
- [ ] Robôs com [conta própria](/conceitos/contas-de-servico-no-grafana)
- [ ] Logs do Grafana fora da máquina dele, por 90 dias ou mais
- [ ] Relógios certos em todos
- [ ] Alguém que **olhe**, uma vez por mês: admins novos, tokens novos, logins recusados

## Cuidado com o próprio log

Ele tem nome e endereço IP: são [dados pessoais](/conceitos/dados-pessoais-em-metricas-e-logs). Defina prazo e quem pode ler.

> [!nao] Auditoria não é vigilância
>
> O registro serve para entender o que houve com o **sistema**. Usado para contar cliques de colegas, ele faz as pessoas dividirem contas, e aí não serve para mais nada.

> [!atencao] Ensaie a pergunta
>
> Peça a alguém que mude um painel sem avisar, e tente descobrir quem foi, só com os registros. Dez minutos, e você sabe o que falta.
