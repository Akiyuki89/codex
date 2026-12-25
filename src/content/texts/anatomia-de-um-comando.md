Quase todo comando segue o mesmo formato.

```bash
ls -lah /var/log
```

- **Comando:** `ls`, o programa que vai rodar.
- **Opções:** `-lah`, que mudam o comportamento. São três juntas: `-l`, `-a` e `-h`.
- **Argumento:** `/var/log`, em que o comando vai agir.

As opções curtas têm um hífen e podem ser juntadas. As longas têm dois e são mais fáceis de ler, como `--human-readable`. Em scripts, prefira as longas.

## Como pedir ajuda

```bash
man ls           # manual completo; q para sair
ls --help        # resumo rápido
type cd          # diz de onde vem o comando
apropos copy     # procura comandos por assunto
```

No `man`, digite `/palavra` para procurar e `n` para ir à próxima ocorrência.

## Código de saída — como o comando conta se deu certo

Todo comando devolve um número de 0 a 255 ao terminar. **Zero é sucesso**, e qualquer outro valor indica falha.

```bash
ls /pasta-que-nao-existe
echo $?    # 2
```

- **`0`:** sucesso.
- **`1` e `2`:** erro. O significado depende do programa.
- **`126`:** o arquivo existe, mas não tem permissão de execução.
- **`127`:** comando não encontrado.
- **`130`:** interrompido com `Ctrl + C`.
- **`137`:** morto por SIGKILL, comum quando falta memória.
- **`143`:** encerrado por SIGTERM.

Acima de 128, a conta costuma ser 128 mais o número do sinal: 128 + 9 = 137.

## Encadeando comandos

```bash
npm test && npm run build    # só continua se o anterior deu certo
ping -c1 api || echo "fora"  # só roda se o anterior falhou
date; uptime                 # roda os dois, aconteça o que acontecer
```

## Atalhos que economizam tempo

- **`Tab`:** completa nomes de comandos e arquivos.
- **`Ctrl + R`:** procura no histórico.
- **`Ctrl + C`:** interrompe o programa.
- **`Ctrl + Z`:** suspende o programa.
- **`Ctrl + D`:** avisa que a entrada acabou. No prompt vazio, sai do shell.
- **`Ctrl + L`:** limpa a tela.
- **`Ctrl + A` e `E`:** vai ao início e ao fim da linha.
- **`Ctrl + W`:** apaga a palavra anterior.
- **`!!`:** repete o último comando. O clássico é `sudo !!`.

> [!nao] Colar um comando sem entender
>
> Antes de colar algo da internet, veja o que cada opção faz. Desconfie de `rm -rf`, `dd`, `mkfs` e de qualquer coisa que termine em `| sudo sh`.
