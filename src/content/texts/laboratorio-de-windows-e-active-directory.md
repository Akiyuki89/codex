> [!definicao]
>
> Um laboratório de **Active Directory** é um domínio de mentira: um servidor que guarda contas e regras, o **controlador de domínio**, e ao menos um computador ligado a ele. Serve para ver de perto o que [a base do Active Directory](/conceitos/active-directory-a-base) explica.

> [!analogia] A maquete da cidade
>
> Antes de mudar o trânsito, a prefeitura monta uma **maquete**. Duas ruas, um semáforo, alguns carrinhos. Não tem os prédios todos, e nem precisa: mostra **o que acontece** quando o semáforo muda. Se alguém derruba a maquete, ninguém se machuca. Mas ela só ensina se as peças estão **ligadas** como na cidade real: semáforo sem fio é enfeite.

```animacao
maquete-da-cidade-cy
```

> [!atencao] O que testamos aqui
>
> Não havia Windows no nosso ambiente. A parte de Windows vem da documentação da Microsoft. O que executamos foi um controlador de domínio com **Samba 4.23** em Ubuntu 26.04, dentro de uma rede interna. As saídas mostradas são dele.

## As peças e o tamanho

| Máquina | Papel | Memória para começar |
| --- | --- | --- |
| `dc1` | Windows Server 2025: domínio e DNS | 4 GB |
| `pc1` | Windows 11 Enterprise: o computador da secretaria | 4 GB |
| `coletor` | Opcional: recebe os eventos | 2 GB ou mais |

Com 16 GB no anfitrião, as duas primeiras cabem. Com 8 GB, use uma por vez ou vá de Samba. As versões vêm do [Evaluation Center](https://www.microsoft.com/en-us/evalcenter/):

| Versão | Prazo | Detalhe |
| --- | --- | --- |
| [Windows Server 2025](https://www.microsoft.com/en-us/evalcenter/evaluate-windows-server-2025) | 180 dias | Ativar pela internet nos **10 primeiros dias**, ou ele passa a desligar sozinho |
| [Windows 11 Enterprise](https://www.microsoft.com/en-us/evalcenter/evaluate-windows-11-enterprise) | 90 dias | Só para avaliação |

## A ordem que evita sofrimento

**Do zero ao domínio**

```fluxo
Instale as duas em NAT, atualize e ative
Snapshot de cada uma, desligada
Passe as duas para a rede interna
Endereço fixo no dc1
Crie o domínio no dc1
Aponte o DNS do pc1 para o dc1
Ligue o pc1 ao domínio
Snapshot das duas, no mesmo momento
```

Use um nome de domínio que não exista, como `estudo.example`. Nunca o da sua empresa.

## Quase sempre é o DNS

O computador **acha** o domínio perguntando ao DNS onde ele está. No nosso, com Samba, a pergunta e a resposta foram:

```bash
host -t SRV _ldap._tcp.estudo.example 127.0.0.1
host -t SRV _kerberos._udp.estudo.example 127.0.0.1
```

```text
_ldap._tcp.estudo.example has SRV record 0 100 389 dc1.estudo.example.
_kerberos._udp.estudo.example has SRV record 0 100 88 dc1.estudo.example.
```

Se o cliente pergunta ao roteador de casa, ninguém ali conhece `estudo.example`, e a mensagem é “não foi possível contatar o domínio”. No Windows, a mesma conferência é `Resolve-DnsName _ldap._tcp.estudo.example -Type SRV`.

## Um domínio em um Linux pequeno

O **Samba** fala os mesmos protocolos. Não traz tudo o que o Windows tem, mas mostra contas, grupos, unidades e regras de senha:

```bash
samba-tool ou create "OU=Alunos,DC=estudo,DC=example"
samba-tool user create ana.teste --random-password --userou=OU=Alunos
samba-tool domain passwordsettings show
```

```text
Added ou "OU=Alunos,DC=estudo,DC=example"
User 'ana.teste' added successfully

Password complexity: on
Password history length: 24
Minimum password length: 7
Account lockout threshold (attempts): 0
```

Leia com olhos de defesa. Senha mínima de **7** letras, e bloqueio por tentativas em **0**, que significa **nunca bloquear**. É o que veio de fábrica. Um bom primeiro exercício é decidir o que mudar, mudar e conferir de novo.

## O que estudar primeiro

- [ ] Criar uma pessoa, um grupo e uma pasta que só o grupo lê
- [ ] Aplicar uma regra de grupo e ver o efeito no `pc1`
- [ ] Errar a senha três vezes e achar o evento **4625** no [Visualizador de Eventos](/conceitos/visualizador-de-eventos)
- [ ] Descobrir quem está no grupo de administradores do domínio

> [!nao] Copiar o domínio da empresa para casa
>
> Um backup do controlador tem as contas e os resumos de senha de **todo mundo**. Isso é incidente, e não estudo. Crie pessoas inventadas.

> [!atencao] Volte as duas máquinas juntas
>
> O computador e o domínio combinam uma senha própria, que muda sozinha, por padrão a cada 30 dias. Se você restaura só o `pc1`, ele aparece com a senha velha, e surge o erro de **relação de confiança**. Tire os snapshots no mesmo momento e restaure os dois.
