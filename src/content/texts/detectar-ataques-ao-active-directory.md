> [!definicao]
>
> **Detectar ataques ao AD** é observar, nos controladores, os poucos eventos que distinguem administração normal de abuso. A maioria das técnicas usa funções **legítimas**. O que as denuncia é quem, de onde, quantas vezes e em que ordem.

> [!analogia] A banca de jornal na esquina
>
> O jornaleiro não é polícia. Mas sabe quem mora na rua, a que horas passa o carteiro e qual carro nunca esteve ali. Um dia, o mesmo rapaz perguntou o horário do banco, depois mediu a calçada, depois comprou luvas. Cada coisa, sozinha, nada. As três, o jornaleiro telefonou.

```animacao
jornaleiro-atento
```

## Ligar a auditoria

A configuração de fábrica registra pouco. Na **auditoria avançada**, por GPO, nos controladores:

| Categoria | Traz |
| --- | --- |
| serviço de autenticação do Kerberos | 4768, 4771 |
| operações de ingresso do Kerberos | 4769 |
| validação de credenciais | 4776 |
| gerenciamento de grupos e contas | 4728, 4732, 4738, 4741, 4756 |
| acesso e alterações do serviço de diretório | 4662, 5136 |
| criação de processo, com linha de comando | 4688 |

O 4662 e o 5136 ainda pedem uma permissão de auditoria **no objeto**. É o passo que se esquece.

Aumente o tamanho do registro local e envie para [um lugar só](/conceitos/coletar-e-centralizar-logs). Em um domínio, metade da história está em cada controlador.

## Os oito alertas

| # | Alerta | Ruído |
| --- | --- | --- |
| 1 | conta-isca tocada | quase nenhum |
| 2 | replicação por quem não é controlador | quase nenhum |
| 3 | entrada em grupo poderoso | baixo |
| 4 | delegação, AdminSDHolder ou GPO da raiz alterados | baixo |
| 5 | certificado pedido em nome de outra conta | baixo |
| 6 | conta de camada 0 em máquina comum | médio |
| 7 | muitas contas erradas da mesma origem | médio |
| 8 | muitos ingressos de serviço para a mesma conta | médio |

Comece de cima. Os quatro primeiros cabem em uma tarde e quase nunca acordam alguém à toa.

## Um dia de registros

```py alertas.py
import json
from collections import defaultdict

ev = [json.loads(l) for l in open("dc.jsonl")]
DCS, ISCAS, FORTES = {"DC-01$", "DC-02$"}, {"svc-copia-antigo"}, {"Domain Admins", "Enterprise Admins"}
al, erros, pedidos = [], defaultdict(set), defaultdict(set)
for e in ev:
    j = (e["origem"], e["hora"][:2])
    if e.get("servico") in ISCAS:
        al.append((e["hora"], 1, e["origem"], f"{e['conta']} pediu ingresso da ISCA"))
    if e.get("direito") == "replicacao" and e["conta"] not in DCS:
        al.append((e["hora"], 2, e["origem"], f"{e['conta']} replicou o diretório"))
    if e.get("grupo") in FORTES:
        al.append((e["hora"], 3, e["origem"], f"{e['conta']} pôs {e['alvo']} em {e['grupo']}"))
    if e["id"] == 4771:
        erros[j].add(e["conta"])
        if len(erros[j]) == 8:
            al.append((e["hora"], 7, e["origem"], "8 contas diferentes com senha errada"))
    if e["id"] == 4769:
        pedidos[j + (e["conta"],)].add(e["servico"])
        if len(pedidos[j + (e["conta"],)]) == 5:
            al.append((e["hora"], 8, e["origem"], f"{e['conta']} pediu 5 serviços diferentes"))
print(len(ev), "eventos,", len(al), "alertas")
for h, n, o, t in sorted(al):
    print(f"{h}  alerta {n}  {o:<9}{t}")
```

O resultado:

```text saída
336 eventos, 5 alertas
13:06  alerta 7  LAB-07   8 contas diferentes com senha errada
13:21  alerta 8  LAB-07   beto pediu 5 serviços diferentes
13:22  alerta 1  LAB-07   beto pediu ingresso da ISCA
16:02  alerta 3  PONTO-01 svc-ponto pôs beto em Domain Admins
16:10  alerta 2  LAB-07   beto replicou o diretório
```

Mais de trezentos eventos viraram cinco linhas. Lidas em ordem, contam o caminho inteiro: senha tentada às 13h, ingressos às 13h20, poder às 16h02, domínio às 16h10.

Entre a isca e o grupo passaram **mais de duas horas e meia**. É o tempo que a equipe teve. Um alerta que alguém só vê na segunda-feira não teria mudado nada.

E um evento **não** virou alerta: às 15h41, a conta de serviço do ponto entrou a partir da `LAB-07`. É o alerta 6, que este programa não tem. Escreva você.

## Juntar

O mesmo endereço apareceu em quatro alertas. Um painel que soma pontos por **origem** e por **conta** sobe a `LAB-07` para o topo antes das 14h. É mais útil que cinco avisos soltos.

## Ferramentas prontas

O *Microsoft Defender for Identity* observa os controladores e já traz muitas dessas detecções. É pago, por licença. Com um [SIEM](/conceitos/siem) e as regras abertas do projeto Sigma, você chega perto, com mais trabalho.

## Testar

**Um alerta de verdade**

```fluxo
Escolher um alerta e marcar hora com a equipe
Provocar de forma inofensiva: pôr uma conta de teste no grupo
Contar os minutos até alguém ligar
Desfazer e anotar
```

- [ ] Auditoria conferida em **cada** controlador, com `auditpol /get /category:*`.
- [ ] Alertas 1 a 4 no ar.
- [ ] Alerta quando um controlador **para** de enviar registros.
- [ ] Alerta para 1102: registro apagado.
- [ ] Um teste por mês.

> [!nao] Um dia inventado
>
> Os registros foram gerados por um programa. Nada foi atacado, e os limites (8 contas, 5 serviços) servem a esta escola de mentira. Ajuste aos seus.

> [!atencao] A isca primeiro
>
> Se só couber uma coisa nesta semana, crie a conta-isca e o alerta dela. É grátis, leva meia hora e quase não erra.

## Fontes

- [Microsoft: eventos a monitorar no AD](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor)
- [Microsoft: recomendações de auditoria](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/audit-policy-recommendations)
- [ASD: detectar e mitigar comprometimentos do AD](https://www.cyber.gov.au/publication/detecting-and-mitigating-active-directory-compromises)
