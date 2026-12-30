> [!definicao]
>
> O **Windows LAPS** é o recurso do próprio Windows que cria uma senha **sorteada e diferente** para o administrador local de cada máquina, troca de tempos em tempos e guarda no Active Directory ou no Entra ID.

> [!analogia] O chalé com fechadura de código
>
> Na pousada, cada chalé tem o seu código. Saiu o hóspede, o código muda sozinho. A recepcionista consulta quando precisa, e fica anotado **quem consultou**. Antes, uma chave mestra abria todos, e havia oito cópias dela. Ninguém sabia onde estavam três.

```animacao
chale-com-codigo
```

## Ligar

O recurso está no Windows desde as atualizações de abril de 2023. O caminho com domínio local:

**Do zero à primeira senha**

```fluxo
Atualizar controladores e estações
Estender o esquema, uma única vez
Dar às máquinas o direito de gravar a própria senha
Ligar por GPO em dez máquinas
Conferir, e seguir para todas
```

```text PowerShell
Update-LapsADSchema
Set-LapsADComputerSelfPermission -Identity "OU=Estacoes,DC=escola,DC=example"
Find-LapsADExtendedRights -Identity "OU=Estacoes,DC=escola,DC=example"
Get-LapsADPassword SEC-02 -AsPlainText
```

O terceiro comando é o mais importante, e o mais esquecido. Ele mostra **quem consegue ler** as senhas.

Sem domínio local, o mesmo recurso guarda no **Entra ID**, por política do Intune. Quem tem o LAPS **antigo**, instalado à parte, deve migrar: ele está obsoleto.

## Escolhas que importam

| Opção | Sugestão |
| --- | --- |
| tamanho | 20 ou mais, ou frase de palavras |
| troca | 30 dias |
| senha **cifrada** no AD | ligada. Exige domínio no nível de 2016 |
| depois de usada | trocar e encerrar a sessão em poucas horas |
| histórico | guardar as anteriores, para máquina restaurada de cópia |
| senha de recuperação dos controladores | incluir também |

A opção “depois de usada” dá o maior ganho de rotina. O suporte leu, usou, foi embora, e a senha morre sozinha.

A partir do Windows 11 24H2 e do Server 2025, o recurso também cria e cuida da conta local, com nome sorteado se você quiser.

## Quem lê manda

Uma máquina, uma senha. E uma **lista** com todas. Se “todos da TI e os terceiros” leem a lista, você trocou trinta chaves iguais por um chaveiro na parede.

```py leitores.py
import csv
from collections import Counter

CERTO = {"Estacoes": {"Suporte"}, "Servidores": {"Equipe de servidores"}, "Controladores": {"Domain Admins"}}
for l in csv.DictReader(open("leitores.csv")):
    if l["quem"] not in CERTO[l["ou"]]:
        print(f"retirar: {l['quem']} ({l['membros']} contas) lê as senhas de {l['ou']}")
sem = Counter(l["quem"] for l in csv.DictReader(open("leituras.csv")) if not l["chamado"])
for q, n in sem.items():
    print(f"perguntar: {q} leu {n} senhas sem chamado aberto")
```

O resultado:

```text saída
retirar: Todos da equipe (61 contas) lê as senhas de Estacoes
retirar: Suporte (4 contas) lê as senhas de Servidores
perguntar: beto leu 3 senhas sem chamado aberto
```

O “Todos da equipe” veio de uma permissão antiga da OU, herdada. E alguém da cantina já estava usando.

## Perceber

- leitura da senha: evento **4662** no controlador, com a auditoria do atributo ligada. No Entra, aparece no registro de auditoria;
- muitas leituras por uma conta, em pouco tempo;
- leitura **sem** chamado, como acima;
- máquina que parou de trocar a senha: agente quebrado, ou alguém mexeu.

## O dia sem domínio

As senhas estão no AD. Se o AD cair, como abrir as máquinas? Exporte periodicamente, cifrado, para o mesmo cofre das [cópias fora do domínio](/conceitos/recuperar-um-dominio-invadido). E trate esse arquivo como a chave de tudo, porque é.

- [ ] Ligado em estações **e** servidores.
- [ ] Senha cifrada.
- [ ] Lista de leitores revisada, com `Find-LapsADExtendedRights`.
- [ ] Troca depois do uso.
- [ ] Cobertura medida: quantas máquinas têm senha com menos de 30 dias?
- [ ] Conta local negada [pela rede](/conceitos/pass-the-hash-e-pass-the-ticket).

## E no Linux?

O LAPS cuida do Windows. No Linux, o equivalente é não haver senha de root, usar `sudo` com contas de pessoa e chaves por pessoa. Quando uma senha local é inevitável, um cofre faz o papel.

> [!nao] Sem Windows
>
> Os comandos vêm da documentação e não foram executados. Os leitores e as leituras são inventados.

> [!atencao] Dez máquinas nesta semana
>
> É um dos melhores retornos por hora do curso inteiro. Não espere o projeto de camadas: comece por aqui.

## Fontes

- [Microsoft: o que é o Windows LAPS](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview)
- [Microsoft: começar com o AD](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-scenarios-windows-server-active-directory)
