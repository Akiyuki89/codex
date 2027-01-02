> [!definicao]
>
> Chegou um alerta: uma máquina sua fala com um endereço de mineração. **Responder** é seguir uma ordem: confirmar, **conter**, guardar a prova, descobrir até onde foi, limpar e voltar. Este artigo percorre o caso de uma **instância EC2**. O de chave vazada tem [artigo próprio](/conceitos/a-chave-vazou-o-que-fazer-na-primeira-hora-na-aws).

> [!analogia] Fogo na frigideira
>
> Pegou fogo na frigideira. Ninguém procura a **causa** antes de desligar o gás. Também não se joga **água**, que espalha. Tampa, gás, e só então janela. Depois, com calma: foi o óleo? O fogão? Quem treinou uma vez faz as três coisas em dez segundos. Quem nunca treinou corre para a pia.

```animacao
fogo-na-frigideira-aws
```

## O caminho

**Seis passos, nesta ordem**

```fluxo
Confirmar | É real? Que máquina, que dono?
Conter | Cortar a rede e as credenciais dela
Guardar | Cópia dos discos e dos registros
Delimitar | O que mais foi tocado?
Limpar | Trocar a máquina por uma nova
Aprender | O que teria evitado?
```

## Cinco minutos: é real?

Quatro perguntas, e nenhuma precisa de ferramenta cara:

1. De quem é a máquina? A etiqueta `dono` responde.
2. Ela **deveria** falar com aquele endereço?
3. Há teste de segurança marcado para hoje?
4. Mudou algo nas últimas horas?

Na dúvida, trate como real. Isolar uma máquina inocente custa alguns minutos. O contrário custa a semana.

## Conter e guardar

Antes do incidente, existe na VPC um grupo de segurança chamado `quarentena`, **sem nenhuma regra**: nada entra, nada sai. O roteiro faz quatro coisas:

```bash isolar.sh
#!/bin/bash
# uso: isolar.sh ID_DA_INSTANCIA NUMERO_DO_CASO
set -euo pipefail
i=$1 caso=$2
anota() { echo "$(date -u +%H:%MZ)  $*" | tee -a caso-$caso.txt; }

vpc=$(aws ec2 describe-instances --instance-ids $i --query 'Reservations[0].Instances[0].VpcId' --output text)
antes=$(aws ec2 describe-instances --instance-ids $i --query 'Reservations[0].Instances[0].SecurityGroups[].GroupName' --output text)
q=$(aws ec2 describe-security-groups --filters Name=group-name,Values=quarentena Name=vpc-id,Values=$vpc --query 'SecurityGroups[0].GroupId' --output text)

aws ec2 create-tags --resources $i --tags Key=caso,Value=$caso Key=grupos-antes,Value="$antes"
aws ec2 modify-instance-attribute --instance-id $i --disable-api-termination
anota "marcada, e protegida contra exclusão. Grupos de antes: $antes"

aws ec2 modify-instance-attribute --instance-id $i --groups $q
anota "rede cortada: grupo quarentena"

for v in $(aws ec2 describe-instances --instance-ids $i --query 'Reservations[0].Instances[0].BlockDeviceMappings[].Ebs.VolumeId' --output text); do
  aws ec2 create-snapshot --volume-id $v --description "caso $caso" --tag-specifications "ResourceType=snapshot,Tags=[{Key=caso,Value=$caso}]" > /dev/null
  anota "disco copiado"
done
```

```bash
bash isolar.sh $(cat .id) 7
aws ec2 describe-instances --instance-ids $(cat .id) \
  --query 'Reservations[0].Instances[0].[State.Name, SecurityGroups[0].GroupName]' --output text
```

```text saída
06:42Z  marcada, e protegida contra exclusão. Grupos de antes: busca-do-site
06:42Z  rede cortada: grupo quarentena
06:42Z  disco copiado
running	quarentena
```

Ela continua `running`, sem falar com ninguém. O roteiro guardou os grupos antigos, porque alguém vai precisar deles se for alarme falso. Ele roda aqui no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), e é esse o jeito de ensaiar.

## Três detalhes que derrubam o plano

- **Conexões abertas** podem sobreviver à troca do grupo, por causa do [rastreamento de conexão](/conceitos/security-groups-e-network-acls-na-aws). Se o tráfego não parar, negue também na *network ACL* da sub-rede.
- **A credencial da máquina** pode já ter sido copiada. Corte as sessões antigas do papel com uma política que nega tudo que foi emitido antes de agora (`aws:TokenIssueTime`).
- **Auto Scaling** vê a máquina como doente e a **apaga**, com a prova dentro. Tire-a do grupo antes, com `detach-instances`.

## Não desligue

Desligar perde a **memória**: processos, conexões, chaves abertas. Se alguém da equipe sabe coletá-la, colete antes de qualquer outra coisa. Se ninguém sabe, o disco e os registros já respondem a maioria das perguntas. Não aprenda a coletar memória no meio do incidente.

## Até onde foi

```ramos
O que a máquina alcançava?
O papel dela -> Tudo que esse papel fez, no CloudTrail, desde a primeira anomalia
Outras máquinas -> Fluxos de rede saindo dela para dentro
Segredos -> Cada GetSecretValue e cada leitura de bucket
Coisas novas -> Usuários, chaves, papéis, regras e funções criados no período
```

O quarto item é o que traz o invasor de volta. Procure também em **regiões que você não usa**.

O [Detective](/conceitos/amazon-detective-e-security-lake) acelera essa parte. Sem ele, são quatro consultas no Athena, que convém ter prontas.

## Limpar é trocar

Não se "limpa" uma máquina invadida. Sobe-se **outra**, a partir de uma imagem confiável, com a falha corrigida, e **troca-se todo segredo** que a velha alcançava. A velha fica em quarentena até o caso fechar.

Se a falha de entrada não foi achada, a máquina nova será invadida do mesmo jeito.

## Quem avisar

| Quando | Quem |
| --- | --- |
| Na hora | Responsável técnico e dono do sistema |
| Dado pessoal envolvido | Jurídico e encarregado de dados. A LGPD tem prazo para comunicar |
| Cobrança estranha ou conta bloqueada | Suporte da AWS |
| Sem equipe própria | AWS Security Incident Response, gratuito até 10.000 achados por mês |

Uma pessoa **conduz**, outra **anota**. Quem está com a mão no teclado não escreve e-mail para o diretor.

## O roteiro é por tipo

| Alerta | Primeira ação |
| --- | --- |
| Chave de acesso exposta | Desativar a chave, e não apagar |
| Instância falando com endereço mau | Quarentena, como acima |
| Bucket ficou público | Ligar o bloqueio público, e depois ver quem leu |
| Login de root | Ligar para quem tem a chave. Não foi ele? É o pior caso |
| Registro desligado | Religar **já** e tratar como invasão |

Cinco páginas curtas, no mesmo lugar que o alerta aponta. O link vai dentro do aviso.

> [!nao] Ensaie com sono
>
> O primeiro ensaio costuma travar em algo bobo: a pessoa de plantão não tem permissão para trocar o grupo de segurança. Descubra isso em uma terça à tarde.

> [!atencao] Não avise o invasor cedo demais
>
> Apagar só a primeira chave encontrada, com mais três ativas, mostra que ele foi visto e dá tempo de agir. Quando possível, corte **tudo** de uma vez.
