> [!definicao]
>
> Na **injeção de comandos**, o programa pede algo ao sistema operacional montando uma **frase** com texto que veio de fora. O interpretador (*shell*) lê sinais como `;` e `|` como ordens. É o **CWE-78**, segundo lugar na lista de 2026.

> [!analogia] A lista de feira com uma linha a mais
>
> “Três tomates, um maço de couve” e, com outra letra, “e deixe a chave com o vizinho”. O menino cumpre a lista inteira. Ninguém lhe disse que só as linhas de comida eram da mãe.

```animacao
linha-a-mais-na-lista
```

## Um nome de arquivo basta

Um aluno enviou um trabalho chamado `prova; final.txt`. O nome é estranho e permitido.

```py linhas.py
import subprocess

def com_frase(nome):
    return subprocess.run(f"wc -l {nome}", shell=True, capture_output=True, text=True)

def com_lista(nome):
    return subprocess.run(["wc", "-l", "--", nome], capture_output=True, text=True)

for nome in ("normal.txt", "prova; final.txt"):
    for f in (com_frase, com_lista):
        r = f(nome)
        print(f"{nome:<18} {f.__name__:<10} saída={r.stdout.strip()!r}")
        for l in r.stderr.strip().splitlines():
            print(f"{'':<18} {'':<10} erro: {l}")
```

O resultado:

```text saída
normal.txt         com_frase  saída='1 normal.txt'
normal.txt         com_lista  saída='1 normal.txt'
prova; final.txt   com_frase  saída=''
                              erro: wc: prova: No such file or directory
                              erro: /bin/sh: 1: final.txt: not found
prova; final.txt   com_lista  saída='3 prova; final.txt'
```

Leia a última mensagem de erro da versão com frase. O shell tentou **executar** `final.txt` como se fosse um programa, porque o `;` encerrou o primeiro comando. Aqui não havia programa com esse nome e deu em nada. O caminho, porém, está aberto.

Na versão com lista não existe frase para interpretar. O nome inteiro chega ao `wc` como **um** argumento.

## Três degraus, do melhor para o aceitável

**1. Não chamar programa nenhum.** Quase tudo tem biblioteca:

| Em vez de chamar | Use |
| --- | --- |
| `wc`, `cat`, `rm`, `mkdir` | funções de arquivo da linguagem |
| `ping`, `nslookup` | biblioteca de rede |
| `convert` | biblioteca de imagem |
| `tar`, `zip` | módulo de compactação, com limites |

**2. Lista de argumentos, sem shell.** O exemplo acima.

**3. Precisa mesmo do shell?** Então nada de fora entra na frase. Passe o valor por variável de ambiente ou pela entrada do programa, e cite sempre com aspas.

| Linguagem | Forma perigosa | Forma segura |
| --- | --- | --- |
| Python | `shell=True`, `os.system` | lista em `subprocess.run` |
| Node | `exec` | `execFile`, `spawn` sem `shell` |
| PHP | `system`, crases | `proc_open` com array |
| Java | `exec("frase")` | `ProcessBuilder` com lista |
| Ruby | crases, `system("frase")` | `system("prog", "arg")` |

## O traço no começo

A lista não resolve tudo. Um arquivo chamado `-r` seria lido como **opção** por muitos programas. Por isso há um `--` no exemplo. Ele avisa: daqui em diante, nada é opção. Nem todo programa o respeita. Exigir que o nome comece com letra ou número fecha o resto.

## Conter o estrago

- [ ] O serviço roda com conta própria e sem poder de administrador.
- [ ] Contêiner sem shell e sem ferramentas, quando possível.
- [ ] Sistema de arquivos só para leitura.
- [ ] Saída de rede limitada ao necessário.

## Reconhecer

O sinal clássico é a **árvore de processos**. Servidor web não abre shell no dia a dia:

```text processos.txt
09:00:01 nginx -> php-fpm
09:00:02 php-fpm -> convert
14:12:44 php-fpm -> sh
14:12:45 sh -> id
```

```bash
awk '($2 ~ /nginx|php-fpm|node|java/) && ($4 ~ /^(sh|bash|dash|python3|perl)$/)' processos.txt
```

```text saída
14:12:44 php-fpm -> sh
```

No Linux, o [auditd](/conceitos/auditd) registra isso; no Windows, o evento 4688 ou o [Sysmon](/conceitos/sysmon) 1. Se o seu programa **chama** shell de propósito, a regra vira ruído. É mais um motivo para parar de chamar.

## Achar no código

- [ ] Buscar `shell=True`, `os.system`, `exec(`, `popen`, crases em PHP e Ruby.
- [ ] Regra de SAST barrando novos casos.
- [ ] Teste automático com nome de arquivo contendo espaço, `;` e traço inicial.

> [!nao] Exemplo inofensivo
>
> O nome de arquivo só tenta chamar um programa que não existe. Para treinar o teste em alvo próprio, há laboratórios na PortSwigger e no TryHackMe.

> [!atencao] Espaço no nome
>
> Antes mesmo do ponto e vírgula, envie `meu trabalho.txt`. Se o sistema se confundir, a frase está sendo montada com colagem, e você já sabe onde olhar.

## Fontes

- [OWASP: defesa contra injeção de comandos](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html)
- [Python: considerações de segurança do subprocess](https://docs.python.org/3/library/subprocess.html#security-considerations)
