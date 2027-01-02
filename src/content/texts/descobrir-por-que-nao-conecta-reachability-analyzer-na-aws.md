> [!definicao]
>
> O **Reachability Analyzer** pega um ponto de partida, um destino e uma porta, lê todas as configurações do meio e responde: "chega" ou "não chega, por causa desta regra aqui".

> [!analogia] Seguir a planta com o dedo
>
> Antes de mandar o carregador com uma geladeira nas costas, a Jandira abre a planta do mercado e segue o caminho com o dedo: esta porta tem um metro, este corredor vira à direita, aqui há uma grade. A grade aparece na planta. Ninguém precisou carregar nada até lá para descobrir.

```animacao
planta-com-o-dedo-aws
```

## Primeiro, os testes de graça

Dentro do servidor de origem, um passo de cada vez, do nome até o programa:

```bash
getent hosts banco.quitanda.internal           # 1. o nome vira um endereço 10.20.x.x?
nc -zv -w 3 banco.quitanda.internal 5432       # 2. a porta responde?
ss -ltn | grep 5432                            # 3. no destino: alguém escuta?
ip route get 10.20.8.20                        # 4. por onde a máquina manda?
```

```ramos
O que o passo 2 respondeu?
Connected ou succeeded -> A rede está certa. Olhe usuário, senha e TLS
Connection refused -> A rede está certa. O programa não escuta nessa porta
timed out -> Algo barrou no meio. Siga para a análise
Name or service not known -> É DNS, e não filtro
```

Um aviso que poupa horas: `ping` **não prova nada** na AWS. Ele usa outro protocolo, o ICMP, que os security groups barram por padrão e que balanceadores e endpoints nem respondem.

## Pedir a análise

São dois comandos: descreva o caminho, mande analisar. O emulador não tem esta ferramenta, então os comandos abaixo são para a sua conta, e a descrição vem da documentação.

```bash
CAMINHO=$(aws ec2 create-network-insights-path --protocol tcp --destination-port 5432 \
  --source eni-0aaa1111 --destination eni-0bbb2222 \
  --query NetworkInsightsPath.NetworkInsightsPathId --output text)

ANALISE=$(aws ec2 start-network-insights-analysis --network-insights-path-id $CAMINHO \
  --query NetworkInsightsAnalysis.NetworkInsightsAnalysisId --output text)

aws ec2 describe-network-insights-analyses --network-insights-analysis-ids $ANALISE \
  --query 'NetworkInsightsAnalyses[0].{Chega:NetworkPathFound,Motivos:Explanations[].ExplanationCode}'
```

Origem e destino podem ser servidor, placa de rede, Internet Gateway, Transit Gateway, VPN, endpoint ou peering. Para o [RDS](/conceitos/criar-um-banco-gerenciado-no-rds), use a placa dele, que se acha filtrando por `RDSNetworkInterface`. Um endereço IP só vale como destino.

## As respostas, traduzidas

| Código | O que está errado | Conserto |
| --- | --- | --- |
| `ENI_SG_RULES_MISMATCH` | Nenhuma regra do security group aceita isto | Acrescente a regra citando o grupo de origem |
| `SUBNET_ACL_RESTRICTION` | A network ACL barra | Libere a porta, ou as portas altas da volta |
| `NO_ROUTE_TO_DESTINATION` | A tabela não tem linha que sirva | Rota para NAT, peering ou gateway |
| `BAD_STATE_ROUTE` | A linha existe, mas o alvo sumiu | Linha em `blackhole`: aponte para o novo |
| `IGW_PUBLIC_IP_ASSOCIATION_FOR_EGRESS` | Há rota para o portão, e o servidor não tem endereço público | NAT, ou endereço público |
| `NGW_REQUIRES_SOURCE_IN_VPC` | Tentou usar o NAT de outra rede pelo peering | NAT próprio |
| `ENI_SOURCE_DEST_CHECK_RESTRICTION` | O servidor repassa tráfego dos outros | Desligue a [conferência de origem e destino](/conceitos/interfaces-de-rede-eni-na-aws) |
| `DISCONNECTED_VPCS` | As duas redes não se ligam | Peering ou Transit Gateway |

Quando há caminho, a resposta traz cada salto, com a regra que permitiu. Serve também para provar a um auditor **por onde** se chega ao banco.

## Como ele pensa

Ele não testa. Monta um modelo matemático das regras e procura uma prova de que algum pacote consegue ir. Por isso acha problemas antes de existir tráfego, e por isso tem pontos cegos:

- Só enxerga a configuração da AWS. O firewall **dentro** do servidor (`iptables`, `ufw`) e o programa parado são invisíveis.
- Não olha a saúde dos alvos de um balanceador.
- Trabalha com IPv4, dentro da mesma região.
- Guarda o resultado por 120 dias.

## O caminho inverso: quem consegue chegar aqui?

O irmão dele, o **Network Access Analyzer**, responde a outra pergunta: "existe **algum** caminho da internet até os bancos?". Você descreve o que não deveria existir, e ele lista o que achou. Cobra US$ 0,002 por placa de rede analisada, em São Paulo.

**Um teste de rede no CI**

```fluxo
Alguém muda o Terraform da rede
A mudança vai para o ambiente de teste
Uma análise confere: o programa alcança o banco? | tem de dizer sim
Outra confere: a internet alcança o banco? | tem de dizer não
Só então vai para produção
```

## Quanto custa

US$ 0,10 por análise, em janeiro de 2027. Cem no mês dão US$ 10. Guardar os caminhos descritos não custa.

> [!nao] Nas configurações de duas contas
>
> Com o [AWS Organizations](/conceitos/aws-organizations), a análise atravessa contas. Sem isso, ela para na fronteira e responde `NO_POSSIBLE_DESTINATION`.

> [!atencao] "Chega" não quer dizer "funciona"
>
> A ferramenta garante que a configuração deixa passar. Se ela diz que sim e a conexão falha, pare de mexer na rede: o problema está no servidor, no programa ou na senha.
