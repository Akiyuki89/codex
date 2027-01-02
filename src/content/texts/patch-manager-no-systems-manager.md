> [!definicao]
>
> Todo mês saem correções para o sistema operacional. Sem elas, falhas conhecidas ficam abertas. Instalar todas no dia em que saem pode quebrar o seu programa. O **Patch Manager** aplica uma regra: quais correções, em que máquinas, quando, com que espera.

> [!analogia] A vacina do posto
>
> O posto não vacina a cidade inteira na mesma hora: a fila pararia tudo. Há um **calendário**: primeiro um grupo, observa-se, depois os outros. Há vacinas urgentes, que não esperam. E há uma **carteirinha**, que mostra quem está em dia.

```animacao
calendario-de-vacinas-aws
```

## As peças

**Da regra à carteirinha**

```fluxo
Linha de base | que correções são aceitas, e com quantos dias de espera
Grupo | quais máquinas seguem essa linha, por etiqueta
Janela | o dia e a hora em que pode mexer
Operação | só procurar, ou procurar e instalar
Conformidade | a lista de quem está em dia
```

## A regra, na prática

"Críticas de segurança: na hora. Importantes: depois de 7 dias. As demais: 30." O programa abaixo aplica a mesma lógica a cinco correções:

```py regra.py
from datetime import date
HOJE = date(2027, 1, 20)
ESPERA = {"crítica": 0, "importante": 7, "média": 30}
RECUSADAS = {"kernel-6.1.131"}                     # quebrou o driver em testes

correcoes = [
    ("openssl-3.2.9", "crítica", date(2027, 1, 19)),
    ("nginx-1.28.4", "importante", date(2027, 1, 16)),
    ("python3.13-3.13.9", "importante", date(2027, 1, 5)),
    ("vim-9.1.1100", "média", date(2027, 1, 2)),
    ("kernel-6.1.131", "crítica", date(2027, 1, 10)),
]
for nome, gravidade, saiu in correcoes:
    dias = (HOJE - saiu).days
    if nome in RECUSADAS: r = "RECUSADA por você"
    elif dias >= ESPERA[gravidade]: r = "instala"
    else: r = f"espera mais {ESPERA[gravidade] - dias} dia(s)"
    print(f"{nome:<20}{gravidade:<12} saiu há {dias:>2} dias   {r}")
```

```text nomes e datas de exemplo
openssl-3.2.9       crítica      saiu há  1 dias   instala
nginx-1.28.4        importante   saiu há  4 dias   espera mais 3 dia(s)
python3.13-3.13.9   importante   saiu há 15 dias   instala
vim-9.1.1100        média        saiu há 18 dias   espera mais 12 dia(s)
kernel-6.1.131      crítica      saiu há 10 dias   RECUSADA por você
```

A espera existe porque correções também têm defeito, e alguém costuma descobrir na primeira semana. A exceção são as críticas **já exploradas**: nelas, o risco de esperar é maior.

## Criar a linha de base

```bash
aws ssm create-patch-baseline --name quitanda-linux --operating-system AMAZON_LINUX_2023 \
  --approval-rules '{"PatchRules":[
    {"PatchFilterGroup":{"PatchFilters":[{"Key":"CLASSIFICATION","Values":["Security"]},{"Key":"SEVERITY","Values":["Critical"]}]},"ApproveAfterDays":0},
    {"PatchFilterGroup":{"PatchFilters":[{"Key":"CLASSIFICATION","Values":["Security"]},{"Key":"SEVERITY","Values":["Important"]}]},"ApproveAfterDays":7}]}' \
  --query BaselineId --output text | cut -c1-3
aws ssm describe-patch-baselines --filters Key=OWNER,Values=Self --query 'BaselineIdentities[].[BaselineName,OperatingSystem]' --output text
```

```text em um emulador local
pb-
quitanda-linux	AMAZON_LINUX_2023
```

Para muitas contas, há a **política de correção**, criada pela configuração rápida (*Quick Setup*). Ela vale para a organização inteira, e evita criar linha, grupo e janela conta por conta.

## Uma ordem que não derruba o site

1. **Testes**, na terça, com reinício.
2. **Produção, uma zona**, na quarta de madrugada.
3. **As outras zonas**, na quinta, 10% por vez, parando se duas falharem.

Antes de reiniciar, a máquina sai do balanceador. Depois, volta só se a checagem de saúde passar. Sem isso, "aplicar correções" vira "derrubar o site aos poucos".

## Reiniciar ou não

Correção de kernel só vale **depois** de reiniciar. Com a opção de não reiniciar, a máquina mostra "instalada, esperando reinício", e continua vulnerável. Trate essa situação como pendente, e não como pronta.

## Máquinas que são trocadas

```ramos
Como as suas máquinas vivem?
Servidor antigo, único, com nome próprio -> Patch Manager
Grupo de Auto Scaling -> imagem nova toda semana, e troca gradual das máquinas
Fargate e Lambda -> a AWS cuida do sistema; você cuida da imagem e das bibliotecas
RDS -> escolha a janela de manutenção do próprio banco
```

No segundo caso, corrigir a máquina em uso não adianta: a próxima nasce da imagem velha.

> [!atencao] Conforme não quer dizer seguro
>
> A tela fica verde quando as correções **que a sua regra pede** estão instaladas. Se a regra só cobre o sistema, a biblioteca com falha dentro do seu programa não aparece ali. Para essa parte, use o [Inspector](/conceitos/amazon-inspector).
