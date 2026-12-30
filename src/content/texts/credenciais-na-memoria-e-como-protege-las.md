> [!definicao]
>
> O **LSASS** é o processo do Windows que confere senhas e guarda, na memória, **provas de identidade** de quem está usando a máquina. Com elas, você abre a pasta da rede sem digitar de novo. Quem consegue lê-las pode **se passar** por aquela pessoa.

> [!analogia] O porta-luvas do carro da empresa
>
> O carro é de todos. Para facilitar, cada motorista deixa o próprio cartão de pedágio no porta-luvas e pega na volta. Um dia o diretor pegou o carro, e deixou o dele. O carro foi arrombado na mesma tarde. Ninguém roubaria aquele carro velho pelo carro.

```animacao
porta-luvas-da-empresa
```

## O que muda tudo: quem passou por ali

A memória de uma estação guarda as provas de quem **entrou** nela. Se só a Lia usa a máquina, o prejuízo é a conta da Lia. Se a Eva, que administra o domínio, entrou ontem para instalar uma impressora, a prova dela pode estar lá.

Por isso a pergunta mais útil não é “temos antivírus?”. É: **onde as contas poderosas entram?** Um exame simples:

```py camadas.py
import csv

NIVEL = {"estacao": 0, "comum": 0, "servidor": 1, "dominio": 2}
for l in csv.DictReader(open("entradas.csv")):
    dif = NIVEL[l["camada_conta"]] - NIVEL[l["camada"]]
    if dif > 0:
        print(f"{'GRAVE ' if dif == 2 else 'atenção'} {l['conta']:<8} ({l['camada_conta']}) entrou em {l['maquina']} ({l['camada']})")
```

O resultado:

```text saída
GRAVE  eva-adm  (dominio) entrou em SEC-02 (estacao)
atenção eva-adm  (dominio) entrou em SRV-ARQ (servidor)
atenção leo-srv  (servidor) entrou em LAB-07 (estacao)
```

Cada linha é um cartão deixado no porta-luvas. O módulo de Active Directory transforma essa conta em regra.

## As proteções, por força

**1. Credential Guard.** Move os segredos para um espaço isolado por virtualização. Nem o administrador da máquina lê. Vem ligado por padrão no Windows 11 a partir do 22H2, em aparelhos que atendem aos requisitos, e no Windows Server 2025 ligado ao domínio, exceto nos controladores.

**2. Proteção da LSA.** Só programas assinados de um certo jeito conversam com o LSASS. Ligada por padrão desde o Windows 11 24H2.

**3. Grupo Protected Users.** Para as contas que estão nele, o Windows não guarda as provas mais frágeis, e o tempo do ingresso é curto. Coloque as contas **administrativas de pessoas**. Contas de serviço não funcionam ali.

**4. Área remota sem deixar rastro.** O *Remote Credential Guard* e o *Restricted Admin* permitem administrar uma máquina sem enviar a prova para ela.

**5. O antigo, desligado.** O WDigest guardava a senha **em texto**. Está desligado há anos, e um invasor pode religar. Vigie a chave `UseLogonCredential`.

Confira o que está **valendo**, e não o que foi configurado:

```text PowerShell
Get-CimInstance -Namespace root\Microsoft\Windows\DeviceGuard -ClassName Win32_DeviceGuard |
  Select-Object SecurityServicesConfigured, SecurityServicesRunning
```

O número `1` na segunda lista indica o Credential Guard **rodando**.

## O que elas não cobrem

- senha digitada em uma página falsa;
- quem digita enquanto há um registrador de teclas;
- **cookies e tokens do navegador**, que hoje valem tanto quanto. O [infostealer](/conceitos/spyware-keylogger-e-infostealer) nem encosta no LSASS;
- o uso da sessão **aberta**, na própria máquina.

Por isso, [passkey](/conceitos/passkeys-por-dentro) e menos administradores rendem mais que qualquer trava de memória.

## Perceber

O **Sysmon 10** registra um processo abrindo outro. Quase ninguém precisa abrir o LSASS para **ler** a memória:

```yaml
title: Processo desconhecido lendo a memória do LSASS
logsource: { product: windows, category: process_access }
detection:
  alvo: { TargetImage|endswith: '\lsass.exe' }
  leitura: { GrantedAccess|contains: ['0x1010', '0x1410', '0x1438', '0x1fffff'] }
  conhecidos: { SourceImage|startswith: ['C:\Program Files\', 'C:\Windows\System32\'] }
  condition: alvo and leitura and not conhecidos
level: high
```

O antivírus e o EDR abrem o LSASS o tempo todo. Aprenda os seus antes de ligar o alerta. E a exceção por pasta é um começo: prefira a exceção por **assinatura**.

Outros sinais: arquivo de despejo de memória com cerca de 100 MB criado em pasta temporária, a chave do WDigest alterada, e o serviço de proteção parado.

## Se aconteceu

**A máquina foi lida**

```fluxo
Isolar a máquina, sem desligar
Listar quem entrou nela desde o começo do incidente
Trocar a senha de todos, e encerrar as sessões
Se havia conta do domínio, seguir o plano de domínio invadido
Reinstalar a máquina
```

O segundo passo só é possível com registro de entradas (4624) guardado fora dela.

- [ ] Credential Guard e proteção da LSA **conferidos** em execução.
- [ ] Contas administrativas em Protected Users.
- [ ] Nenhuma conta de domínio em estação.
- [ ] Alerta do Sysmon 10 testado.

> [!nao] Documentação e uma planilha
>
> Não há Windows no laboratório. As proteções vêm da Microsoft, e as entradas do exemplo são inventadas. O artigo não cita ferramentas de extração nem mostra seu uso.

> [!atencao] Reinicie depois de administrar
>
> Entrou com conta poderosa em uma estação por emergência? Saia de verdade, sem só fechar a janela, e reinicie a máquina. É rústico e funciona.

## Fontes

- [Microsoft: Credential Guard](https://learn.microsoft.com/en-us/windows/security/identity-protection/credential-guard/)
- [Microsoft: proteção da LSA](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/configuring-additional-lsa-protection)
- [Microsoft: Protected Users](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/protected-users-security-group)
