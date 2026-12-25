Todo programa começa com três fluxos de dados abertos.

- **`0` stdin:** a entrada. Por padrão, o teclado.
- **`1` stdout:** o resultado.
- **`2` stderr:** as mensagens de erro.

Como o erro tem um fluxo só dele, dá para guardar o resultado sem misturar as duas coisas.

## Pipe

O pipe (`|`) aplica a principal filosofia do Unix: programas pequenos, que fazem uma coisa bem feita, ligados uns aos outros. A saída do comando da esquerda vira a entrada do da direita.

```animacao
pipe-entre-comandos
```

```bash
journalctl -u nginx | grep -i error | tail -n 50
```

Os comandos rodam **ao mesmo tempo**, e não um depois do outro. O `grep` já filtra enquanto o primeiro ainda escreve.

> [!sim] Sem cat desnecessário
>
> `cat app.log | grep erro` funciona, mas o `grep` já sabe abrir o arquivo: `grep erro app.log`.

## Redirecionamentos

| Símbolo | O que faz | Exemplo |
| --- | --- | --- |
| `>` | Grava a saída, **apagando** o que havia | `echo "a" > lista.txt` |
| `>>` | Acrescenta no final | `echo "b" >> lista.txt` |
| `<` | Usa o arquivo como entrada | `sort < lista.txt` |
| `2>` | Grava só os erros | `ls /nada 2> erro.log` |
| `2>&1` | Manda o erro para onde vai a saída | `cmd > tudo.log 2>&1` |
| `&>` | Grava saída e erro juntos (Bash e Zsh) | `ping -c 4 google.com &> log.txt` |

> [!atencao] A ordem importa
>
> O shell lê da esquerda para a direita. Em `cmd > tudo.log 2>&1` os dois vão para o arquivo. Em `cmd 2>&1 > tudo.log` o erro continua na tela, porque foi ligado ao destino **antigo** da saída.

O `&>` não existe no `sh` puro. Lá, `cmd &> log` roda o comando em segundo plano e deixa o arquivo vazio. Em scripts portáveis, use `> arquivo 2>&1`.

## Descartar, duplicar e escrever blocos

```bash
# descarta tudo e fica só com o código de saída
curl -s https://api.exemplo.com > /dev/null 2>&1

# mostra na tela e grava no arquivo
npm run build | tee build.log

# escreve um bloco inteiro de texto
cat > .env <<'FIM'
PORT=3000
NODE_ENV=production
FIM
```

As aspas em `'FIM'` impedem o shell de trocar variáveis dentro do bloco.

> [!nao] sudo com redirecionamento
>
> `sudo echo "x" > /etc/arquivo` falha com *Permission denied*. Quem abre o arquivo é o **seu** shell, e não o `sudo`. Use `echo "x" | sudo tee /etc/arquivo`.
