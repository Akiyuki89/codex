> [!definicao]
>
> A **memória** (RAM) é onde os programas vivem enquanto rodam. A cópia dela, um ***dump***, é um arquivo do tamanho da memória. O **Volatility** é um programa livre que lê esse arquivo e remonta o que havia: processos, conexões, comandos.

> [!analogia] A lousa antes do apagador
>
> Durante a aula, a lousa tem contas, setas, um recado no canto, uma piada quase apagada. No **caderno** ficou só o resultado. Quem fotografa a lousa antes do fim da aula vê como se chegou lá. Tocou o sinal, passaram o apagador, e só resta o caderno.

```animacao
lousa-antes-do-apagador
```

## O que só existe na memória

- Programas que rodam **sem arquivo** no disco, ou cujo arquivo foi apagado.
- Conexões de rede do momento.
- Chaves de discos criptografados que estão abertos.
- Textos ainda não salvos e senhas recém-digitadas.

Uma pequena prova. Este programa guarda uma palavra **só** na memória. Ela não está no disco:

```py guarda.py
import base64
import time

aberto = base64.b64decode("cGFsYXZyYS1zZWNyZXRhLWRvLWxhYm9yYXRvcmlv")
print("pronto", flush=True)
time.sleep(60)
```

E este olha a memória do outro, que é um processo **meu**, e procura um padrão:

```py olha_memoria.py
import re
import subprocess

p = subprocess.Popen(["python3", "guarda.py"], stdout=subprocess.PIPE)
p.stdout.readline()
padrao = re.compile(rb"palavra-secreta-[a-z-]+")

with open(f"/proc/{p.pid}/maps") as mapa, open(f"/proc/{p.pid}/mem", "rb") as mem:
    for linha in mapa:
        faixa, permissao, *resto = linha.split()
        if not permissao.startswith("rw"):
            continue
        ini, fim = (int(x, 16) for x in faixa.split("-"))
        mem.seek(ini)
        for achado in set(padrao.findall(mem.read(fim - ini))):
            print("na memória:", achado.decode())
            break
p.kill()
print("no arquivo:", bool(padrao.search(open("guarda.py", "rb").read())))
```

O resultado:

```text saída
na memória: palavra-secreta-do-laboratorio
no arquivo: False
```

## Copiar

| Sistema | Ferramenta |
| --- | --- |
| Windows | WinPmem, DumpIt |
| Linux | AVML, LiME |
| Máquina virtual | *snapshot* com memória |

Grave em **outro** disco, calcule o hash e anote a hora. Veja a [ordem de volatilidade](/conceitos/ordem-de-volatilidade).

:::perigo
O arquivo contém senhas, conversas e chaves de quem usava a máquina. Guarde criptografado, com acesso para poucas pessoas, e apague quando o caso acabar.
:::

## Volatility em cinco comandos

```bash
pip install volatility3
```

```bash
vol -f memoria.raw windows.info       # que sistema é este?
vol -f memoria.raw windows.pstree     # processos, em árvore
vol -f memoria.raw windows.cmdline    # como cada um foi chamado
vol -f memoria.raw windows.netscan    # conexões
vol -f memoria.raw windows.malware.malfind   # memória com cara de código injetado
```

Os nomes foram conferidos na versão instalada aqui:

```text saída
Volatility 3 Framework 2.28.2
linux.bash.Bash
linux.pslist.PsList
windows.cmdline.CmdLine
windows.info.Info
windows.malware.malfind.Malfind
windows.netscan.NetScan
windows.pslist.PsList
windows.psscan.PsScan
windows.pstree.PsTree
```

Para ler a memória, ele precisa do **mapa** daquela versão do sistema, os *símbolos*. No Windows, baixa sozinho. No Linux, é preciso gerar para o **kernel exato**, com uma ferramenta chamada `dwarf2json`. Faça isso **antes** de precisar, para cada kernel que você usa.

## O truque: duas listas

O sistema mantém os processos em uma corrente: cada um aponta para o próximo. O Gerenciador de Tarefas segue essa corrente. Um programa malicioso avançado pode se **soltar** dela: continua rodando, e some da lista.

- `pslist` segue a corrente, como o sistema.
- `psscan` ignora a corrente e varre a memória inteira atrás de pedaços com **cara** de processo.

O princípio, em miniatura:

```py duas_listas.py
# cada registro na "memória": marca, número, nome, posição do próximo
memoria = {
    0x100: ("Proc", 4, "System", 0x240),
    0x240: ("Proc", 612, "services.exe", 0x5A0),
    0x3C0: ("Proc", 3180, "leitor.exe", 0x5A0),
    0x4F0: ("....", 0, "", None),
    0x5A0: ("Proc", 2204, "explorer.exe", None),
}

lista, pos = set(), 0x100
while pos:
    _, pid, nome, pos = memoria[pos]
    lista.add((pid, nome))

varredura = {(pid, nome) for marca, pid, nome, _ in memoria.values() if marca == "Proc"}

for pid, nome in sorted(varredura):
    print(f"{pid:>5} {nome:<14} {'nas duas' if (pid, nome) in lista else 'SÓ na varredura'}")
```

O resultado:

```text saída
    4 System         nas duas
  612 services.exe   nas duas
 2204 explorer.exe   nas duas
 3180 leitor.exe     SÓ na varredura
```

O `leitor.exe` aponta para o próximo, e **ninguém** aponta para ele. Cuidado com a conclusão: um processo que acabou de **terminar** também aparece só na varredura. Olhe a hora de término.

## O que chama a atenção

| Sinal | Por quê |
| --- | --- |
| pai estranho: o Word abriu um terminal | documentos não precisam disso |
| `svchost.exe` fora de `System32` | nome conhecido no lugar errado |
| processo sem arquivo no disco | foi apagado depois de aberto |
| trecho com escrita **e** execução | lugar comum de código injetado |
| conexão de um programa que não usa rede | calculadora não telefona |

O `malfind` procura a quarta linha, e erra bastante: navegadores e o .NET criam trechos assim de propósito. É pista, e não sentença.

## Treinar

Não se treina com a memória de colegas. O projeto Volatility publica amostras, e plataformas como o [TryHackMe](https://tryhackme.com/) têm salas prontas, com a imagem no ambiente delas.

- [ ] Hash da cópia, antes de analisar
- [ ] `info` para confirmar o sistema e a **hora** da captura
- [ ] Árvore de processos, com pais e filhos
- [ ] Conexões, comparadas com o firewall
- [ ] `pslist` contra `psscan`

> [!nao] A memória está borrada
>
> A cópia leva minutos, com o sistema rodando. O começo e o fim do arquivo são de momentos diferentes. Uma inconsistência pequena é normal.

> [!atencao] Texto simples já ajuda
>
> Antes de qualquer ferramenta, `strings memoria.raw | grep -i dominio-suspeito` mostra se aquele nome passou por ali.
