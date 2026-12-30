> [!definicao]
>
> **Enumerar o domínio** é ler o diretório com uma conta comum para saber quais pessoas, máquinas, grupos e permissões existem. A leitura é permitida de propósito: sem ela, ninguém acharia um colega na agenda.

> [!analogia] O mural do elevador
>
> O mural é para todos: dedetização, reunião, telefone do síndico. Aí alguém escreveu: *Dona Célia viaja dia 10, chave com o 32*. O problema não é o elevador ter mural. O mural é útil. O problema é o que penduraram nele, e que ninguém tira nada dali desde março.

```animacao
mural-do-elevador
```

## O que uma conta comum lê

- nomes, cargos, telefones, **descrições**;
- quem está em cada grupo, inclusive nos poderosos;
- quais contas têm serviço associado (**SPN**);
- a política de senhas: tamanho, tentativas até o bloqueio;
- a versão do Windows de cada máquina;
- quando cada pessoa entrou pela última vez.

Não dá para esconder tudo sem quebrar programas. A defesa é **limpar** o conteúdo e **perceber** a leitura em massa.

## A sua própria leitura

Exporte com o módulo oficial do PowerShell, usando uma conta comum. É o que um estranho veria:

```text PowerShell
Get-ADUser -Filter * -Properties Description, PasswordLastSet, LastLogonDate, ServicePrincipalName, UserAccountControl |
  Select-Object SamAccountName, Description, PasswordLastSet, LastLogonDate, UserAccountControl |
  Export-Csv contas.csv
```

O campo `UserAccountControl` guarda várias opções em um número só. Cada opção é uma parcela da soma:

```py contas.py
import csv
import re
from datetime import date

BITS = {32: "pode ter senha vazia", 65536: "senha nunca vence", 524288: "delegação sem limite", 4194304: "sem prova inicial no Kerberos"}
HOJE = date(2026, 12, 30)
for l in csv.DictReader(open("contas.csv")):
    n = [t for b, t in BITS.items() if int(l["uac"]) & b]
    if re.search(r"senha|password|pwd", l["descricao"], re.I):
        n.insert(0, "SENHA NA DESCRIÇÃO")
    anos = (HOJE - date.fromisoformat(l["senha_de"])).days // 365
    if anos >= 5:
        n.append(f"senha de {anos} anos")
    if (HOJE - date.fromisoformat(l["ultima_entrada"])).days > 180:
        n.append("parada: desativar")
    if n:
        print(f"{l['conta']:<12}{'; '.join(n)}")
```

O resultado:

```text saída
svc-ponto   SENHA NA DESCRIÇÃO; senha nunca vence; senha de 12 anos
svc-legado  senha nunca vence; sem prova inicial no Kerberos; senha de 13 anos
estagio2    senha de 7 anos; parada: desativar
kiosk       pode ter senha vazia; senha nunca vence
srv-antigo  delegação sem limite; senha de 8 anos
```

Cinco contas para tratar, de sete. A primeira é a pior: a senha está escrita no lugar mais lido do domínio. A `eva-adm` ficou fora da lista porque tem a opção certa, “não pode ser delegada”, assunto de [outro artigo](/conceitos/delegacao-perigosa).

## Dois ajustes que valem o dia

**A cota de computadores.** Por padrão, **qualquer pessoa** pode colocar até dez computadores no domínio. É uma herança de outra época e serve de degrau para vários ataques. Coloque `ms-DS-MachineAccountQuota` em **zero** e delegue a tarefa ao suporte.

**Grupo antigo.** O *Pre-Windows 2000 Compatible Access* abre leitura ampla. Confira se há “todos” ou “anônimo” dentro.

## A isca

Crie uma conta que **ninguém** usa, com nome plausível: `svc-backup-antigo`. Senha sorteada e longa, sem permissão alguma, sem aparecer em nenhum documento. Ligue a auditoria de leitura nela.

- alguém **leu** os detalhes: evento 4662;
- alguém **pediu ingresso** para ela: 4769;
- alguém **tentou entrar**: 4771 ou 4776.

Ferramentas de auditoria e o próprio suporte também leem tudo. Combine: rodou o inventário, avise. Fora disso, o alerta quase não tem ruído. A ideia é a mesma dos [honeypots](/conceitos/honeypots).

## Perceber a leitura em massa

Uma estação que lê o diretório inteiro em um minuto não está procurando um telefone. O sinal aparece:

- nos controladores, com o registro de consultas LDAP caras (evento **1644**, que precisa ser ligado);
- no EDR da estação, com a consulta feita por um programa estranho;
- no [NetFlow](/conceitos/netflow-a-conta-de-telefone-da-rede): volume grande do controlador para **uma** estação.

- [ ] Descrições limpas, com busca mensal.
- [ ] Contas paradas há seis meses desativadas.
- [ ] Senha “nunca vence” só com motivo escrito.
- [ ] Cota de computadores em zero.
- [ ] Uma isca, com alerta testado.

Para praticar em um domínio feito para isso, há salas de Active Directory no TryHackMe e no Hack The Box.

> [!nao] Contas inventadas
>
> A exportação foi escrita à mão, com uma senha falsa. O exame rodou em Python, e o comando do PowerShell não foi executado aqui.

> [!atencao] Leia com olhos de visita
>
> Entre com a conta de uma pessoa nova, no primeiro dia dela, e veja o que alcança. É desconfortável, e nenhuma apresentação convence tanto.

## Fontes

- [Microsoft: valores do UserAccountControl](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/useraccountcontrol-manipulate-account-properties)
- [ATT&CK: descoberta de contas do domínio](https://attack.mitre.org/techniques/T1087/002/)
