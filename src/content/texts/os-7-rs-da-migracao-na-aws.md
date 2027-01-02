> [!definicao]
>
> Os **7 Rs** são sete respostas para a pergunta "o que fazemos com **este** sistema?". Cada um recebe a sua, e a lista serve para que ninguém leve para a AWS o que devia ir para o lixo.

> [!analogia] A mudança de casa
>
> A família vai mudar. Andando pelos cômodos com uma prancheta, ela decide peça por peça. O sofá vai igual. A geladeira velha fica, e compram outra lá. O armário embutido não sai da parede. A caixa de fitas cassete vai para o lixo. E o piano da avó continua com a tia, até alguém saber o que fazer com ele.

```animacao
prancheta-da-mudanca-aws
```

## Os sete

| R | O que é | Na quitanda |
| --- | --- | --- |
| **Retire** | Desligar | O site de Natal de 2019, com três visitas por mês |
| **Retain** | Deixar onde está, por ora | O programa da balança, preso ao caixa da loja |
| **Rehost** | Levar igual, servidor por servidor | O sistema de estoque, num servidor Linux |
| **Relocate** | Levar a plataforma inteira sem mexer | Um conjunto de máquinas VMware |
| **Repurchase** | Trocar por um serviço pronto | O e-mail próprio, por um serviço de e-mail |
| **Replatform** | Trocar algumas peças | O MySQL do servidor, pelo RDS |
| **Refactor** | Redesenhar | Os pedidos, em contêineres com fila |

A ordem é quase a do esforço. Também é quase a do benefício, e daí vem a tentação de começar pelo fim.

## Por que não refatorar durante a mudança

A orientação da própria AWS, para mudanças grandes, é **não** redesenhar no meio. Mudam-se três coisas ao mesmo tempo (o lugar, o código e o jeito de operar), e quando algo falha ninguém sabe qual das três foi.

**Levar primeiro, melhorar depois**

```fluxo
Sistema igual, na AWS | um mês de observação
Troca do banco por RDS | uma mudança só, com volta
Contêiner no lugar do servidor | outra mudança
Redesenho do que dói de verdade | agora com números
```

A exceção: se o sistema **não funciona** sem redesenho (licença que não permite, sistema operacional sem suporte), ele vai por último.

## Escolher, com uma ficha por sistema

O programa aplica as perguntas na ordem certa. A primeira que bate decide:

```csv sistemas.csv
nome,visitas_mes,preso_ao_local,tem_pronto_no_mercado,banco_comum,roda_em_linux,dor
site-natal-2019,3,nao,nao,nao,sim,nenhuma
balanca-do-caixa,900,sim,nao,nao,nao,nenhuma
email-proprio,8000,nao,sim,nao,sim,media
estoque,4000,nao,nao,nao,sim,nenhuma
relatorios,700,nao,nao,sim,sim,media
pedidos,90000,nao,nao,sim,sim,alta
```

```py escolher.py
import csv

def escolhe(s):
    if int(s["visitas_mes"]) < 10:          return "Retire", "quase ninguém usa"
    if s["preso_ao_local"] == "sim":        return "Retain", "depende de um aparelho da loja"
    if s["tem_pronto_no_mercado"] == "sim": return "Repurchase", "há serviço pronto"
    if s["dor"] == "alta":                  return "Replatform, e Refactor depois", "troca o banco agora, redesenha no ar"
    if s["banco_comum"] == "sim":           return "Replatform", "o banco vai para o RDS"
    return "Rehost", "vai como está"

for s in csv.DictReader(open("sistemas.csv")):
    r, porque = escolhe(s)
    print(f"{s['nome']:<17} {r:<30} {porque}")
```

```bash
python3 escolher.py
```

```text saída
site-natal-2019   Retire                         quase ninguém usa
balanca-do-caixa  Retain                         depende de um aparelho da loja
email-proprio     Repurchase                     há serviço pronto
estoque           Rehost                         vai como está
relatorios        Replatform                     o banco vai para o RDS
pedidos           Replatform, e Refactor depois  troca o banco agora, redesenha no ar
```

Adapte as perguntas, e mantenha a ordem: **desligar** vem primeiro. Costuma ser a maior economia do projeto, e não exige migrar nada.

## Com que ferramenta

| R | Serviço |
| --- | --- |
| Rehost | [AWS Transform MGN](/conceitos/replicar-servidores-com-aws-mgn), ou o [modo manual](/conceitos/levar-um-sistema-da-hospedagem-comum-para-a-aws) num servidor só |
| Relocate | Amazon Elastic VMware Service |
| Replatform do banco | [DMS](/conceitos/como-o-dms-funciona) |
| Refactor com ajuda | [AWS Transform](/conceitos/aws-transform-modernizar-com-agentes) |
| Retire | Backup, três meses desligado, e fim |

## O erro de levar igual e esquecer

Rehost é rápido, e sozinho costuma sair **mais caro** que o servidor antigo. Lá a máquina já estava paga e sobrava. Na AWS, a sobra é cobrada por hora. Um servidor de 8 núcleos que usa 6% vira a mesma máquina de 8 núcleos, na fatura de todo mês.

```ramos
Depois do rehost, o que fazer no primeiro trimestre?
Uso de CPU abaixo de 20% o mês todo -> Diminua a máquina
Só é usado em horário comercial -> Desligue à noite
Banco instalado no servidor -> Passe para o RDS
Arquivos no disco -> Passe para o S3
Estável e no tamanho certo -> Compre um Savings Plan
```

> [!nao] Retain tem prazo
>
> "Fica onde está" é uma decisão com data para rever. Sem data, daqui a três anos a empresa paga o data center inteiro por causa de uma balança.

> [!atencao] A lista muda na primeira semana
>
> O sistema "sem uso" tinha um cliente que o chama uma vez por ano, no balanço. Antes de desligar de vez, **pare** o serviço por um ciclo completo do negócio, com o backup testado, e espere alguém reclamar.
