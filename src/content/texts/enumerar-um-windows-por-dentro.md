> [!definicao]
>
> **Enumerar um Windows** é levantar, com uma conta já dentro da máquina, quem tem poder, o que inicia sozinho, o que está instalado, quais defesas estão ligadas e o que dá para alcançar dali.

> [!analogia] O corretor visitando o apartamento
>
> Ele não abre gavetas. Olha as portas, conta as janelas, pergunta quem tem chave, testa a luz do corredor e anota que o vizinho de cima divide a varanda. Em quinze minutos sabe **como se entra e como se sai**. O dono, que mora ali há dez anos, nunca tinha reparado na varanda.

```animacao
corretor-no-apartamento
```

## As oito perguntas

| Pergunta | Comando que só lê |
| --- | --- |
| Quem sou, com que poder? | `whoami /all` |
| Quem é administrador aqui? | `Get-LocalGroupMember Administrators` |
| Quais correções entraram? | `Get-HotFix` |
| O que está instalado? | `Get-Package` |
| O que inicia sozinho? | [serviços e tarefas](/conceitos/servicos-e-tarefas-agendadas-no-windows) |
| O que escuta e com quem fala? | `Get-NetTCPConnection` |
| O antivírus e o firewall estão ligados? | `Get-MpComputerStatus`, `Get-NetFirewallProfile` |
| Que pastas da rede eu alcanço? | `Get-SmbMapping`, `Get-SmbShare` |

Em um Windows em português, o grupo se chama **Administradores**. Para um script que funciona nos dois, use o número fixo do grupo, `S-1-5-32-544`.

## O nível de integridade

No `whoami /all` aparece uma linha que pouca gente lê: o **nível de integridade** do processo. Uma pessoa administradora, com o [UAC](/conceitos/uac-defender-e-smartscreen) ligado, trabalha no nível **médio**. Só vira **alto** quando confirma. O navegador roda partes suas no nível **baixo**.

Um processo comum em nível **alto** ou de sistema, sem motivo, é um achado.

## Do comando ao retrato

Guarde as respostas em um arquivo com data, e compare máquinas **iguais**. As estações da secretaria deveriam responder a mesma coisa. Três retratos inventados, já em JSON:

```py compara.py
import json
from collections import Counter

r = json.load(open("retratos.json"))
for campo in next(iter(r.values())):
    comum = Counter(json.dumps(m[campo]) for m in r.values()).most_common(1)[0][0]
    for nome, m in r.items():
        if json.dumps(m[campo]) != comum:
            base = json.loads(comum)
            novo = [x for x in m[campo] if x not in base] if isinstance(base, list) else m[campo]
            print(f"{nome}  {campo:<18} diferente: {novo}")
```

O resultado:

```text saída
SEC-02  admins             diferente: ['ESCOLA\\lia']
SEC-03  defender           diferente: False
SEC-03  inicio             diferente: ['AjudaRemota']
SEC-03  escuta             diferente: [5938]
SEC-02  dias_sem_correcao  diferente: 97
```

Quatro perguntas prontas para segunda-feira:

- por que a Lia é administradora daquela máquina? Alguém resolveu um problema em 2024 e esqueceu;
- por que a mesma máquina não atualiza há 97 dias?
- quem desligou a proteção da `SEC-03`?
- quem instalou uma ferramenta de acesso remoto nela?

As duas últimas, **juntas**, não são uma pergunta de segunda. São um telefonema agora.

## O que uma conta comum descobre

Faça o retrato **sem** ser administrador. Procure, em especial:

- arquivos com senha em pastas compartilhadas: planilhas, scripts, `.config`;
- senhas salvas para entrada automática;
- instalações antigas, com arquivos de resposta deixados no disco;
- a pasta do domínio com scripts de *logon*, que **todo usuário** lê.

O último é o mais comum em escolas. Um script de 2015 com a senha do administrador, escrita, à disposição de qualquer aluno.

## Perceber

Quem está fazendo isso na sua rede deixa rastro, se o registro estiver ligado:

| Registro | Mostra |
| --- | --- |
| 4688, com linha de comando | cada programa aberto |
| 4104 | o texto dos scripts do PowerShell |
| 4798 e 4799 | alguém listou grupos |
| [Sysmon](/conceitos/sysmon) 1 e 3 | processo e conexão |

Regra que rende: `whoami`, `net`, `nltest`, `systeminfo` e `ipconfig` na **mesma** sessão, em poucos minutos, por alguém que não é do suporte.

- [ ] Retrato mensal de cada tipo de máquina.
- [ ] Lista de administradores locais com motivo e data.
- [ ] Registro de linha de comando e de scripts ligado.
- [ ] Busca trimestral por senhas em pastas compartilhadas.

> [!nao] Sem Windows por aqui
>
> Os comandos vêm da documentação e não foram executados. Os três retratos são inventados, e a comparação rodou em Python.

> [!atencao] Comece por uma linha
>
> `Get-LocalGroupMember` em todas as estações. Só isso. A lista de quem é administrador costuma ser o dobro do que a equipe imagina.

## Fontes

- [Microsoft: níveis de integridade](https://learn.microsoft.com/en-us/windows/win32/secauthz/mandatory-integrity-control)
- [Microsoft: auditoria de linha de comando](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/component-updates/command-line-process-auditing)
