> [!definicao]
>
> **Fechar os caminhos no Windows** é aplicar um conjunto de configurações que tira do invasor as ferramentas mais usadas: poder local, macros, scripts, senhas repetidas e comunicação livre entre estações.

> [!analogia] O jardim de infância na semana antes das aulas
>
> Tampam-se as quinas, some o produto de limpeza, o portão ganha trinco alto. Ninguém espera a criança se machucar para saber onde. Há uma lista, feita de muitos anos de outras escolas. E a primeira manhã sempre ensina uma coisa que faltava na lista.

```animacao
jardim-antes-das-aulas
```

## Por ordem de retorno

| # | Medida | Esforço |
| --- | --- | --- |
| 1 | atualizar o Windows **e** o navegador, em dias | baixo |
| 2 | ninguém trabalha como administrador | médio |
| 3 | senha local única por máquina, com LAPS | baixo |
| 4 | macros vindas da internet bloqueadas | baixo |
| 5 | estação não conversa com estação | baixo |
| 6 | regras de redução de superfície (ASR) | médio |
| 7 | Credential Guard e proteção da LSA | baixo |
| 8 | linha de base da Microsoft por GPO ou Intune | médio |
| 9 | registro de scripts e processos, fora da máquina | médio |
| 10 | controle de programas (App Control) | alto |

A **5** quase nunca é feita, e custa uma regra. A estação da secretaria não tem por que aceitar conexão da estação do laboratório. O firewall do Windows bloqueia a entrada das portas 445, 3389 e 5985, menos a partir da máquina de administração. A [movimentação lateral](/conceitos/movimentacao-lateral-o-conceito) mais comum acaba ali.

## A linha de base

Não invente a lista. A Microsoft publica *security baselines* para cada versão, e o CIS tem a sua. Importe em um grupo de **teste**, compare com o que existe e anote cada exceção com motivo.

## ASR: regras contra hábitos ruins

As regras de redução de superfície do Defender barram **comportamentos**, e não arquivos. Algumas das que mais ajudam:

- programa do Office criando outro processo;
- programa do Office criando um executável;
- script baixado que tenta executar algo;
- leitura de credenciais do LSASS;
- programa sem assinatura rodando de um pen drive.

Cada uma tem três modos: desligada, **auditar** e bloquear. A semana de auditoria mostra o que quebraria. Um resumo do registro (evento 1122, de auditoria), inventado:

```py asr.py
import csv
from collections import defaultdict

g = defaultdict(set)
for l in csv.DictReader(open("asr.csv")):
    g[l["regra"], l["origem"], l["alvo"]].add(l["maquina"])
RUIM = ("powershell.exe", "cmd.exe", ".js", ".vbs")
for (regra, o, a), ms in sorted(g.items(), key=lambda x: -len(x[1])):
    acao = "INVESTIGAR" if a.endswith(RUIM) else "conversar: é uso da escola?"
    print(f"{regra:<21}{o} -> {a:<20}{len(ms)} máquina(s)  {acao}")
```

O resultado:

```text saída
office-cria-processo EXCEL.EXE -> relatorio-notas.exe 2 máquina(s)  conversar: é uso da escola?
usb-sem-assinatura   explorer.exe -> projeto.exe         2 máquina(s)  conversar: é uso da escola?
office-cria-processo WINWORD.EXE -> powershell.exe      1 máquina(s)  INVESTIGAR
script-baixado       wscript.exe -> atualiza.js         1 máquina(s)  INVESTIGAR
```

- A planilha de notas que chama um programa é uso legítimo. Vira **exceção**, só para aquele arquivo, enquanto alguém refaz a planilha.
- O Word abrindo o PowerShell na `LAB-07`, e um script baixado na mesma máquina, não é “teste de regra”. Você ligou a auditoria e achou um incidente.

## Controle de programas

A trava mais forte inverte a lógica: **só roda o que está na lista**. O App Control for Business, antigo WDAC, faz isso no núcleo do sistema, e o AppLocker é uma versão mais simples.

Comece onde o uso é previsível: totem da cantina, caixa, computador da portaria. Depois os servidores. Estação de quem programa fica por último, ou nunca.

## Implantar

**Por ondas**

```fluxo
Um grupo de 5 máquinas, modo de auditoria
Uma semana lendo o registro
Exceções pequenas, com dono e data
Bloquear nesse grupo
Repetir com 20, 100, todas
```

Combine com o suporte **antes**: que mensagem a pessoa verá, e para quem liga. Uma trava sem telefone vira um atalho inventado.

## Medir

O que foi configurado e o que está valendo divergem com o tempo. Máquina que ficou desligada, GPO que não aplicou, alguém que “desligou só para testar”.

- [ ] Relatório mensal: porcentagem de máquinas com cada medida **ativa**.
- [ ] Lista de administradores locais tendendo a zero.
- [ ] Exceções com data de validade.
- [ ] Alerta quando a proteção for desligada (Defender, evento 5001).
- [ ] Uma máquina escolhida ao acaso, conferida à mão.

Proteção contra violação (*tamper protection*) ligada impede que um administrador local apague tudo com um comando.

> [!nao] Sem execução
>
> As medidas vêm da documentação da Microsoft. O registro do ASR é inventado, e a análise rodou em Python. Confira os nomes na sua versão do Windows.

> [!atencao] A de maior retorno
>
> Se só puder fazer uma este mês, faça a 2. Um programa malicioso na conta de quem **não** é administrador perde metade das opções antes de começar.

## Fontes

- [Microsoft: regras ASR](https://learn.microsoft.com/en-us/defender-endpoint/attack-surface-reduction-rules-reference)
- [Microsoft: linhas de base de segurança](https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines)
- [Microsoft: App Control for Business](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/appcontrol)
