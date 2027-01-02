> [!definicao]
>
> Com os serviços no ar, sobram três trabalhos que não acabam: **crescer** quando chega gente, **resistir** quando algo cai e **enxergar** o que está acontecendo.

> [!analogia] O caixa do supermercado
>
> O gerente olha a fila. Se cada caixa tem gente demais, ele chama mais um, e o funcionário leva uns minutos para **chegar e abrir**. Por isso ele não espera todos lotarem. E, quando a fila acaba, não manda todo mundo embora na hora: espera um pouco, porque a fila volta.

```animacao
caixa-do-supermercado-aws
```

## A conta da escala

O HPA compara o uso com o alvo e faz uma regra de três:

`cópias novas = cópias × uso ÷ alvo`, arredondado para cima.

Com 3 cópias a 100% e alvo de 60%: `3 × 100 ÷ 60 = 5`. Aqui está uma sexta à noite, minuto a minuto:

```text simulação da conta, com alvo de 60%
minuto  pedidos/s  uso médio  réplicas
     0        150       56 %    3
     1        150       56 %    3
     2        420      100 %    3 → 5
     3        900      100 %    5 → 9
     4        900      100 %    9 → 15
     5        900       67 %   15 → 17
     6        300       20 %   17
     7        300       20 %   17
     8        300       20 %   17
     9        300       20 %   17
    10        300       20 %   17
    11        300       20 %   17 → 6
    12        150       28 %    6
```

Leia duas coisas nela:

- entre os minutos 2 e 4, as cópias estão a **100%**. A conta só enxerga até 100, e precisa de três rodadas para chegar lá. Nesses minutos, os clientes esperam;
- a carga cai no minuto 6, e as cópias só diminuem no 11. São os 300 segundos de espera, que evitam um sobe e desce.

Simulação é aritmética. No cluster, some o tempo de a máquina nova ligar e de a imagem descer.

## Encurtar a espera

```ramos
Como é o seu pico?
O pico tem hora -> suba o mínimo antes, por agenda
A cópia demora a ficar pronta -> imagem menor, menos trabalho ao ligar
A máquina demora a nascer -> deixe uns pods vazios, de prioridade baixa, guardando lugar
CPU não conta a história -> escale por pedidos em andamento, ou pelo tamanho da fila
```

O alvo de 60% é a folga. Com 90%, economiza-se máquina, e qualquer subida vira lentidão.

## Aguentar a troca de máquinas

```yaml carta/templates/protecao.yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: {{ .Values.nome }}
spec:
  maxUnavailable: 1
  selector: { matchLabels: { app: {{ .Values.nome }} } }
```

O Auto Mode troca as máquinas com frequência, para corrigir falhas de segurança. Esse objeto diz: "tire **uma** cópia por vez". Sem ele, duas cópias na mesma máquina cairiam juntas. Com `minimo: 2` no molde, sempre sobra alguém.

## Quem pode falar com quem

```yaml a regra do estoque, depois de montada
kind: NetworkPolicy
metadata:
  name: estoque
spec:
  podSelector: { matchLabels: { app: estoque } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: pedidos } } }]
      ports: [{ port: 8080 }]
```

Só os pods do espaço `pedidos` entram no estoque, e só na porta dele. Se um serviço for invadido, ele não passeia pelos outros onze.

No Auto Mode, essas regras só valem depois de **ligadas** no cluster, com um ConfigMap chamado `amazon-vpc-cni`. Antes disso, o Kubernetes aceita o objeto, e nada é bloqueado. Por isso, teste: de um pod que não está na lista, tente a chamada e veja o tempo esgotar.

## O que vigiar

| Alarme | Diz respeito a | Acorda alguém? |
|---|---|---|
| Erros acima de 1% por 5 minutos | cliente | sim |
| Demora acima do combinado | cliente | sim |
| Fila do estoque crescendo por 15 minutos | cliente, em breve | sim |
| Pod reiniciando sem parar | serviço | só se os de cima tocarem |
| CPU alta | nada, por si só | não |

CPU alta com clientes felizes é dinheiro bem gasto.

## Às 3 da manhã

| O que você vê | O que costuma ser | Primeiro passo |
|---|---|---|
| `OOMKilled` | passou do limite de memória | subir o limite no Git; depois, procurar o vazamento |
| `Pending` por minutos | não há máquina que caiba | ver os eventos: limite da conta, ou pedido grande demais |
| `CrashLoopBackOff` depois de publicar | versão ruim, ou falta uma variável | `git revert` |
| `ImagePullBackOff` | a etiqueta não existe no ECR | conferir se a imagem subiu |
| Erros em uma zona só | problema na zona | mudança de zona (*zonal shift*) |

```bash os três comandos que resolvem a maioria
kubectl -n pedidos get events --sort-by=.lastTimestamp | tail -20
kubectl -n pedidos logs deploy/pedidos --previous --tail=50
kubectl -n pedidos describe pod -l app=pedidos | grep -A5 'Last State'
```

O `--previous` mostra o registro da cópia que **morreu**. Sem ele, você lê a nova, que ainda não fez nada.

## Atualizar a versão

A 1.37 tem suporte padrão até dezembro de 2027. A rotina, a cada quatro meses:

1. ler o que foi removido na versão nova;
2. atualizar o cluster de teste e deixar uma semana;
3. atualizar o de produção: primeiro o plano de controle, e o Auto Mode troca as máquinas depois;
4. conferir os painéis.

Marque no calendário do time. O passo a passo está em [atualizar o cluster sem parar](/conceitos/atualizar-o-cluster-sem-parar-no-eks).

## Desmontar

Apague primeiro as aplicações no Argo CD, e espere. São elas que removem os balanceadores e os discos. Quem destrói o cluster antes deixa balanceadores órfãos, cobrando. Depois, desligue a proteção contra apagar e rode `terraform destroy`.

## O que foi testado

A conta da escala é uma simulação. A regra de rede saiu do Helm, e não foi aplicada em um cluster.

O próximo projeto atende muitas empresas no mesmo sistema: [o SaaS](/conceitos/saas-na-aws-o-caso).

> [!atencao] Ensaie a perda do cluster
>
> Uma vez por semestre, crie um cluster novo em teste, aponte o Argo CD para ele e cronometre. Se em uma hora os doze serviços estão de pé, a pior noite do ano já tem roteiro.
