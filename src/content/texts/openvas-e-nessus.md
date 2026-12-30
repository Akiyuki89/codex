> [!definicao]
>
> Um **escâner de vulnerabilidades** visita as máquinas, descobre programas e versões e compara com um catálogo de falhas conhecidas. **OpenVAS**, da Greenbone, tem edição livre. **Nessus**, da Tenable, é comercial, com uma versão gratuita limitada para estudo.

> [!analogia] O check-up anual
>
> O exame de sangue vem com quarenta números. O médico olha três e marca um retorno. Quem lê sozinho, na internet, sai achando que tem tudo. E o exame feito só pela aparência, da porta do consultório, não vê o colesterol.

```animacao
check-up-anual
```

## Por fora ou por dentro

| | Sem credencial | Com credencial |
| --- | --- | --- |
| Como olha | pela rede, de fora | entra e lê a lista de programas |
| Enxerga | serviços expostos | tudo o que está instalado |
| Engana-se | muito, pela versão do cartaz | pouco |
| Serve para | ver como um estranho | manter em dia |

O engano da primeira coluna tem uma causa comum: distribuições como o Debian **corrigem sem trocar o número** da versão. Por fora, parece velho. Por dentro, o pacote diz que está corrigido.

A credencial do escâner é poderosa. Crie uma conta só para ele, com o mínimo, que só entre a partir da máquina dele, e vigie o uso em qualquer outra hora ou lugar.

## De mil linhas a uma lista

O relatório cru repete a mesma causa em cada máquina. Este é um pedaço:

```text relatorio.csv
maquina,item,gravidade,correcao,exposta
portal-01,OpenSSL desatualizado,alta,atualizar openssl,sim
portal-01,curl desatualizado,media,atualizar pacotes,sim
arquivos,OpenSSL desatualizado,alta,atualizar openssl,nao
arquivos,SMB sem assinatura,media,exigir assinatura SMB,nao
sala-01,Leitor de PDF antigo,alta,atualizar leitor de pdf,nao
sala-02,Leitor de PDF antigo,alta,atualizar leitor de pdf,nao
sala-03,Leitor de PDF antigo,alta,atualizar leitor de pdf,nao
sala-04,Leitor de PDF antigo,alta,atualizar leitor de pdf,nao
impressora,Certificado autoassinado,baixa,aceitar com registro,nao
```

```text inventario.txt
portal-01
arquivos
sala-01
sala-02
sala-03
sala-04
sala-05
impressora
cameras
```

```py lista.py
import csv
from collections import defaultdict

PESO = {"alta": 3, "media": 2, "baixa": 1}
g = defaultdict(lambda: {"m": set(), "p": 0, "exp": False})
vistas = set()
for l in csv.DictReader(open("relatorio.csv")):
    x = g[l["correcao"]]
    x["m"].add(l["maquina"])
    x["p"] = max(x["p"], PESO[l["gravidade"]])
    x["exp"] |= l["exposta"] == "sim"
    vistas.add(l["maquina"])

for acao, x in sorted(g.items(), key=lambda i: (-i[1]["exp"], -i[1]["p"], -len(i[1]["m"]))):
    print(f"{'EXPOSTA ' if x['exp'] else '        '}{acao:<26} {len(x['m'])} máquina(s)")

faltou = [m for m in open("inventario.txt").read().split() if m not in vistas]
print("\nno inventário e fora do relatório:", ", ".join(faltou))
```

O resultado:

```text saída
EXPOSTA atualizar openssl          2 máquina(s)
EXPOSTA atualizar pacotes          1 máquina(s)
        atualizar leitor de pdf    4 máquina(s)
        exigir assinatura SMB      1 máquina(s)
        aceitar com registro       1 máquina(s)

no inventário e fora do relatório: sala-05, cameras
```

Nove linhas viraram cinco **ações**. A equipe não corrige “linhas”: atualiza o leitor de PDF uma vez, na ferramenta que distribui programas.

E o rodapé pergunta o que o relatório não diz. A `sala-05` está limpa ou estava **desligada**? As câmeras foram excluídas de propósito?

## Falso positivo

Antes de discutir com a ferramenta, confira:

1. O que ela viu? Todo achado traz a evidência.
2. A versão do **pacote** já tem a correção?
3. A função vulnerável está ligada?

Se for engano, registre a exceção com motivo e **data de validade**. Exceção eterna vira esconderijo.

## Um ciclo que cabe na escola

- [ ] **Semanal**, automático, com credencial, de madrugada.
- [ ] Relatório vai para a lista de tarefas agrupado por **ação**.
- [ ] Prazos por exposição: 3, 15 e 30 dias.
- [ ] Nova varredura **confirma** o fechamento. Ninguém fecha à mão.
- [ ] Um número por mês para a direção: quantos dias, em média, até corrigir.

Quantidade de falhas sobe e desce conforme o que foi publicado no mundo. O **tempo até corrigir** depende de vocês.

## Cuidados

- Desligue verificações marcadas como inseguras. Algumas derrubam serviços.
- [Equipamento industrial](/conceitos/scada-e-clp-quando-o-ataque-mexe-no-mundo), câmera e impressora: teste em um antes.
- O relatório é um **mapa** das suas fraquezas. Acesso restrito, cifrado, nunca por e-mail aberto.
- Avise quem cuida dos alarmes. O escâner deve ser o único autorizado a fazer aquele barulho.

> [!nao] Relatório inventado
>
> As linhas são de exemplo. O OpenVAS e o Nessus não foram instalados aqui. As diferenças entre os dois modos vêm da documentação.

> [!atencao] Peça a lista do que não foi visto
>
> Na próxima apresentação, comece por ela. “Verificamos 7 de 9” muda a leitura de todo o resto.

## Fontes

- [Greenbone: documentação da edição livre](https://greenbone.github.io/docs/latest/)
- [Tenable: varredura com credencial](https://docs.tenable.com/nessus/Content/NessusCredentialedChecks.htm)
