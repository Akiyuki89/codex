> [!definicao]
>
> **Escalar privilégios** é passar de uma conta comum para uma com poder total. No Windows, o caminho clássico não quebra nada: usa um **serviço** poderoso cujas peças podem ser **alteradas** por quem não deveria.

> [!analogia] O carrinho de som do carnaval
>
> O carrinho toca para a cidade inteira, com autorização da prefeitura. O volume e a chave ficam trancados. O pen drive, não: está ali, do lado de fora, para “facilitar”. Um rapaz trocou o pen drive. A cidade inteira ouviu, com autorização da prefeitura.

```animacao
carrinho-de-som
```

## As cinco versões

| Falha | O que está aberto | Conserto |
| --- | --- | --- |
| programa gravável | o `.exe` do serviço | permissão da pasta |
| pasta gravável | dá para pôr uma DLL ao lado | idem |
| configuração alterável | qualquer um muda **o que** o serviço executa | permissão do serviço |
| chave do registro aberta | o mesmo, por outro caminho | permissão da chave |
| caminho sem aspas | o Windows tenta outro arquivo antes | aspas |

Há ainda uma sexta, de política: `AlwaysInstallElevated`, que faz **todo** instalador rodar com poder total. Se estiver ligada nas duas partes do registro, qualquer pessoa é administradora com um arquivo. Não existe motivo para ela.

## Ler as permissões

O `icacls` mostra quem pode o quê. As letras que importam para grupos comuns (`Users`, `Everyone`, `Authenticated Users`):

- `(F)`: controle total;
- `(M)`: modificar;
- `(W)`: gravar;
- `(RX)`: ler e executar. É o normal.

Um relatório juntando serviço, conta, caminho e permissão. Os dados são inventados, no formato que um script do PowerShell exportaria:

```py servicos.py
import csv
import re

PODER = {"LocalSystem": "poder total"}
COMUNS = ("BUILTIN\\Users", "Everyone", "Authenticated Users")
for l in csv.DictReader(open("servicos.csv"), delimiter=";", quoting=csv.QUOTE_NONE):
    notas = []
    quem, direito = re.match(r"(.+):\((\w+)\)", l["permissao"]).groups()
    if quem in COMUNS and direito in ("F", "M", "W"):
        notas.append(f"{quem.split(chr(92))[-1]} altera o programa")
    exe = re.match(r'("?)(.*?\.exe)', l["caminho"])
    if not exe[1] and " " in exe[2]:
        notas.append("caminho com espaço e sem aspas")
    if notas:
        nivel = PODER.get(l["conta"], "conta " + l["conta"])
        print(f"{l['nome']:<16}{nivel:<24}{'; '.join(notas)}")
```

O resultado:

```text saída
CantinaPDV      poder total             Users altera o programa
Agenda Escolar  poder total             caminho com espaço e sem aspas
CopiaNoturna    conta ESCOLA\svc-copia  Everyone altera o programa
```

Três de cinco. Repare em **quem** são: o caixa da cantina, a agenda e um script de cópia. O Windows cuida bem dos próprios serviços. O problema costuma vir com o programa do fornecedor, instalado em `C:\` para “evitar problema de permissão”.

O `CopiaNoturna` merece atenção extra. A conta não é a do sistema, mas é do **domínio**, e quem controlar o serviço age como ela na rede inteira.

## Consertar

**A pasta.** Programas moram em `C:\Program Files`, que já vem com a permissão certa. Se o fornecedor exige outra pasta, tire a escrita dos usuários ali e abra só na subpasta de dados.

**O caminho.** Aspas no `ImagePath` do serviço. Peça ao fornecedor que corrija no instalador, senão a próxima atualização desfaz.

**A conta.** `LocalSystem` é exagero para quase tudo. As opções, da melhor para a pior:

1. conta virtual, `NT SERVICE\NomeDoServico`;
2. `LocalService` ou `NetworkService`;
3. conta gerenciada de grupo (**gMSA**), quando precisa da rede: a senha é trocada sozinha pelo domínio;
4. conta comum com senha escrita em algum lugar. Evite.

**A política.** `AlwaysInstallElevated` desligada, e conferida por GPO.

**O pedido ao fornecedor**

```fluxo
Mostrar o relatório, com a linha dele
Pedir pasta padrão, aspas e conta com menos poder
Combinar prazo por escrito
Enquanto isso, corrigir a permissão e vigiar
```

## DLL no lugar errado

Um programa procura suas bibliotecas em uma **ordem** de pastas, e a dele vem no começo. Se a pasta é gravável, alguém deixa ali um arquivo com o nome certo. É a mesma ideia do [PATH](/conceitos/escalar-privilegios-no-linux-cron-path-e-capabilities) no Linux, e o conserto é o mesmo: pasta fechada. O **Sysmon 7** mostra uma DLL sem assinatura carregada por um serviço.

## Perceber

| Sinal | Onde |
| --- | --- |
| serviço criado | 7045, e 4697 |
| configuração de serviço alterada | 4657 na chave, ou Sysmon 13 |
| `.exe` novo em pasta de serviço | Sysmon 11 |
| processo filho de `services.exe` fora das pastas normais | 4688 ou Sysmon 1 |
| programa comum que de repente roda como SYSTEM | 4688, campo da conta |

- [ ] Relatório de serviços por mês, só com terceiros.
- [ ] Nenhuma pasta de serviço gravável por usuários.
- [ ] Contas de serviço com pouco poder.
- [ ] Política de instalação conferida.
- [ ] Teste depois de cada atualização do fornecedor.

Para praticar o lado ofensivo, há salas de escalada em Windows no TryHackMe e no Hack The Box.

> [!nao] Relatório de papel
>
> Os serviços e permissões são inventados, e o exame rodou em Python, fora do Windows. O artigo não mostra como trocar o programa.

> [!atencao] Olhe a raiz do disco
>
> Abra `C:\` em uma máquina qualquer. Toda pasta que não veio com o Windows é candidata. `C:\Sistema`, `C:\PDV`, `C:\Temp2`. Comece por elas.

## Fontes

- [Microsoft: contas de serviço](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-service-accounts)
- [ATT&CK: sequestro do fluxo de execução](https://attack.mitre.org/techniques/T1574/)
