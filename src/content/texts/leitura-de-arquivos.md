Ler um arquivo direto no terminal é mais leve e mais seguro do que abrir um editor só para olhar: não há risco de alterar nada.

## Qual comando usar

- **`cat`:** despeja o texto inteiro na tela. Bom para arquivos curtos.
- **`less`:** abre para navegar. Bom para arquivos grandes.
- **`head`:** mostra as 10 primeiras linhas.
- **`tail`:** mostra as 10 últimas linhas.
- **`more`:** versão antiga do `less`. Você ainda vai encontrá-la por aí.

```bash
cat .env.example
cat -n app.js            # com número de linha
head -n 20 dados.csv
tail -n 50 app.log
sed -n '100,120p' app.js # só as linhas de 100 a 120
```

## O less em seis teclas

O `less` não carrega o arquivo inteiro. Por isso abre um log de vários gigabytes na hora.

- **Espaço e `b`:** avança e volta uma tela.
- **`g` e `G`:** vai ao início e ao fim.
- **`/erro`:** procura para a frente.
- **`n` e `N`:** próxima ocorrência e anterior.
- **`F`:** acompanha o arquivo ao vivo. `Ctrl + C` para.
- **`q`:** sai.

## Acompanhar ao vivo

```bash
tail -f /var/log/nginx/access.log
```

O `f` vem de *follow*: a tela fica presa ao arquivo, e cada linha nova aparece na hora.

> [!atencao] O log parou de repente?
>
> Quando o arquivo é rotacionado, o `tail -f` continua preso ao arquivo antigo. Use `tail -F`, com F maiúsculo, que segue o **nome** e reabre o arquivo novo.

## Comparar e contar

```bash
wc -l dados.csv              # quantas linhas tem
diff -u antes.conf depois.conf   # o que mudou entre os dois
file misterio.bin            # que tipo de arquivo é
```
