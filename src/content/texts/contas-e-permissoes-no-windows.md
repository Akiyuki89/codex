> [!definicao]
>
> No Windows, cada conta tem um código único, o **SID**. Quando você entra, o sistema monta um **token**, uma espécie de crachá com o seu SID, os seus grupos e os seus poderes. Cada programa que você abre leva uma cópia. E cada arquivo tem uma **ACL**, a lista de quem pode o quê.

> [!analogia] A pulseira do parque
>
> Na entrada do parque, você mostra o ingresso **uma vez** e ganha uma pulseira. Dali em diante, ninguém pergunta o seu nome: cada brinquedo olha a pulseira e a sua própria lista. “Azul entra, amarela não.” Se trocarem as regras de manhã, a sua pulseira de ontem continua igual até você **voltar à entrada**. No Windows é parecido: entrou em um grupo novo, precisa sair da conta e entrar de novo.

```animacao
pulseira-do-parque-cy
```

## As contas que existem

| Conta | Poder | Uso certo |
| --- | --- | --- |
| Padrão | Os próprios arquivos | O dia a dia de **todos** |
| Administrador | A máquina inteira | Só para instalar e configurar |
| `SYSTEM` | Ainda mais que o administrador | Partes do próprio Windows |
| `LocalService` e `NetworkService` | Pouco | Serviços comuns |
| Convidado | Quase nada | Desligada |

Veja quem é administrador na sua máquina. Costuma haver surpresa:

```text PowerShell
Get-LocalGroupMember -Group (Get-LocalGroup -SID S-1-5-32-544)
Get-LocalUser | Select-Object Name, Enabled, LastLogon, PasswordRequired
```

Usamos o código `S-1-5-32-544`, que é o grupo de administradores em qualquer idioma. O **nome** muda: em inglês é *Administrators*, em português é *Administradores*.

## Ler a lista de um arquivo

O sistema de arquivos do Windows, o **NTFS**, guarda uma lista por arquivo e por pasta. O `icacls` mostra:

```text
icacls C:\Loja
C:\Loja  OFICINA\Caixa:(OI)(CI)(RX)
         BUILTIN\Administrators:(OI)(CI)(F)
         NT AUTHORITY\SYSTEM:(OI)(CI)(F)
```

| Letras | Significam |
| --- | --- |
| `F` | Controle total |
| `M` | Alterar: ler, escrever e apagar |
| `RX` | Ler e executar |
| `(OI)(CI)` | Vale também para os arquivos e pastas de dentro |

O exemplo segue o formato da ferramenta e não veio de uma máquina real. A ideia é a mesma do Linux: o acesso vai para o **grupo** Caixa, e não para cada pessoa.

## Como o Windows decide

```fluxo
O programa mostra o token dele
O Windows percorre a lista do arquivo, na ordem
Achou uma negação que serve? Nega e para
Juntou todas as permissões pedidas? Deixa
Chegou ao fim sem juntar tudo? Nega
```

As negações escritas direto no arquivo vêm antes na lista. Por isso, na mesma pasta, **negar vence permitir**. Use a negação raramente: ela dá nós difíceis de desatar.

## O que conferir

- [ ] As pessoas usam conta padrão, e o administrador é outra conta, com outra senha
- [ ] O grupo de administradores tem só quem precisa
- [ ] Nenhuma pasta de programa pode ser alterada por `Users` ou `Everyone`
- [ ] Contas de quem saiu estão **desativadas**
- [ ] A senha do administrador local é diferente em cada máquina, com o [LAPS](/conceitos/active-directory-a-base)

O terceiro item é o mais esquecido. Se uma pessoa comum pode trocar um arquivo que o `SYSTEM` executa, ela pode virar `SYSTEM`. Programas antigos instalados direto em `C:\` costumam ter esse defeito.

## O que vigiar

No [Visualizador de eventos](/conceitos/visualizador-de-eventos), quatro números contam mudanças em contas: **4720** (conta criada), **4724** (senha redefinida por outra pessoa), **4732** (alguém entrou em um grupo local) e **4672** (entrada com poderes especiais).

> [!nao] Dar permissão a Everyone para testar
>
> Quer dizer “todo mundo”, inclusive o programa que chegou por engano. O teste passa, e a permissão fica. Dê ao grupo certo, e teste com uma conta padrão.

> [!atencao] A pasta compartilhada tem duas listas
>
> Um compartilhamento de rede tem a lista **dele** e a lista do NTFS. Vale o que as **duas** permitem. É por isso que alguém “tem permissão” e não consegue abrir: a outra lista diz não.
