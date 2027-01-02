> [!definicao]
>
> Este é o **mapa de referência** das contas de uma empresa na AWS: quais existem, em que [OU](/conceitos/unidades-organizacionais-ous-na-aws) ficam, que regras pesam sobre cada uma e quem entra. Comece pelo tamanho mais parecido com o seu e cresça a partir dele.

> [!analogia] A planta da feira
>
> Na entrada da feira há uma **planta**: peixe no fundo, perto da água; flores na sombra; lixo longe da comida. O feirante novo não pergunta onde montar. Mas a planta só serve se alguém **andar** por lá e conferir. Banca fora do lugar se descobre andando, e não olhando o desenho.

```animacao
planta-da-feira-aws
```

## Três tamanhos

**Uma pessoa ou um time pequeno**

```arvore
raiz
├── gestao  # fatura e organização, sem nenhum sistema
├── producao  # a loja
└── testes  # onde se erra
```

**Algumas equipes**

```arvore
raiz
├── gestao
├── Seguranca
│   ├── registros  # CloudTrail e Config, ninguém apaga
│   └── auditoria  # GuardDuty, Security Hub e Access Analyzer delegados
├── Infraestrutura
│   └── rede  # VPCs compartilhadas, DNS, saída única
├── Cargas
│   ├── Producao
│   │   ├── loja-producao
│   │   └── estoque-producao
│   └── Testes
│       ├── loja-testes
│       └── estoque-testes
└── Experimentos
    └── davi  # orçamento curto, sem ligação com a rede
```

Com dezenas de equipes, entram mais quatro OUs:

| OU | Para quê |
| --- | --- |
| **Publicacao** | Contas do pipeline, que publicam nas outras |
| **Ensaio-de-politicas** | Onde toda [SCP](/conceitos/escrever-a-primeira-scp) nova passa primeiro |
| **Suspensas** | Contas a fechar, com tudo negado |
| **Excecoes** | O que não cabe no padrão, com prazo |

## Onde mora cada coisa

| Coisa | Conta |
| --- | --- |
| Organização, fatura, compromissos de desconto | gestão |
| Trilha da organização, fotos do Config | registros |
| Administração delegada de segurança | auditoria |
| Zona de DNS principal, Transit Gateway, VPN | rede |
| Identity Center, depois de delegado | auditoria ou uma só para identidade |
| Banco da loja, filas, funções | loja-producao |
| Imagens de contêiner | publicação, ou produção em empresa pequena |
| Cópias de backup | uma conta **fora** da OU das cargas |
| Usuários de [emergência](/conceitos/conta-de-emergencia-break-glass-na-aws) | gestão ou uma dedicada |

## Que regra pesa onde

| Nível | Regras típicas |
| --- | --- |
| Raiz | Não sair da organização, não desligar registros |
| Seguranca | Ninguém apaga, poucos leem |
| Producao | Só regiões aprovadas, mudança só pelo pipeline |
| Testes | Sem máquinas caras, sem dado de cliente |
| Experimentos | Orçamento por conta, sem rede da empresa |

Se duas OUs têm a mesma linha nessa tabela, uma delas sobra.

## Quem entra

| Grupo | Produção | Testes | Segurança |
| --- | --- | --- | --- |
| Desenvolvimento | Leitura | Administra | Nada |
| Plantão | Mais poder, com prazo | Administra | Leitura |
| Segurança | Leitura de tudo | Leitura | Administra |
| Financeiro | Só custo, na gestão | Nada | Nada |

## Manter o mapa verdadeiro

O mapa em um arquivo, no repositório:

```json mapa.json
{
  "gestao": "raiz",
  "registros": "Seguranca",
  "auditoria": "Seguranca",
  "loja-producao": "Producao",
  "loja-testes": "Testes"
}
```

E um programa que o compara com a [organização](/conceitos/aws-organizations) de verdade:

```py conferir.py
import boto3, json

org = boto3.client("organizations")

def contas(pai, nome):
    for c in org.get_paginator("list_accounts_for_parent").paginate(ParentId=pai).search("Accounts"):
        yield c["Name"], nome
    for o in org.get_paginator("list_organizational_units_for_parent").paginate(ParentId=pai).search("OrganizationalUnits"):
        yield from contas(o["Id"], o["Name"])

mapa = json.load(open("mapa.json"))
real = dict(contas(org.list_roots()["Roots"][0]["Id"], "raiz"))
real = {("gestao" if n == "master" else n): ou for n, ou in real.items()}

for nome in sorted(mapa | real):
    if nome not in mapa:
        print(f"{nome:<15} FORA DO MAPA, está em {real[nome]}")
    elif nome not in real:
        print(f"{nome:<15} NÃO EXISTE, deveria estar em {mapa[nome]}")
    elif mapa[nome] != real[nome]:
        print(f"{nome:<15} LUGAR ERRADO: está em {real[nome]}, deveria estar em {mapa[nome]}")
    else:
        print(f"{nome:<15} ok")
```

```bash
python3 conferir.py
```

```text saída
auditoria       ok
gestao          ok
loja-producao   LUGAR ERRADO: está em Testes, deveria estar em Producao
loja-testes     ok
registros       ok
teste-do-davi   FORA DO MAPA, está em raiz
```

A conta de **produção** estava na OU de testes: sem a trava de mudança e com as regras de orçamento erradas. Nada falharia por isso, e é por isso que precisa de um programa. Rode-o toda semana. No [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), a conta de gestão se chama `master`, daí a troca de nome.

## Regras de bolso

- Um sistema, duas contas: produção e testes.
- O nome diz o que é e onde está: `loja-producao`.
- E-mail de grupo, nunca de pessoa: `aws+loja-producao@…`.
- OU com uma conta só e sem regra própria deve sumir.
- Mudar conta de OU é rápido e **muda as regras na hora**. Confira as SCPs do destino antes.

> [!nao] Limite inicial
>
> Uma organização nova começa com poucas contas permitidas, 10 por padrão. O aumento se pede pelo Service Quotas, e convém pedir antes de precisar.

> [!atencao] O desenho perfeito no primeiro dia
>
> Não crie as doze OUs para três contas. Estrutura vazia confunde tanto quanto estrutura nenhuma. Crie a OU no dia em que surgir a **regra** que a justifica.
