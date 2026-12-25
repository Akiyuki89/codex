O `curl` é o canivete suíço para falar com APIs. O `wget` é focado em baixar arquivos.

## O essencial do curl

```bash
curl http://localhost:3000/health         # corpo da resposta
curl -i http://localhost:3000/health      # com os cabeçalhos
curl -I https://meusite.com               # só os cabeçalhos (método HEAD)
curl -v https://meusite.com               # conexão, TLS e cabeçalhos dos dois lados
curl -L http://meusite.com                # segue redirecionamentos
```

O `-v` abre a "caixa preta" e é o primeiro que você deve usar quando algo falha.

## Enviar dados

```bash
curl -X POST http://localhost:3000/pedidos \
  -H "Authorization: Bearer $TOKEN" \
  --json '{"produto":"livro","quantidade":2}'
```

O `--json` já define os cabeçalhos certos. Em versões anteriores à 7.82, use `-H "Content-Type: application/json" -d '...'`.

> [!atencao] Segredos no histórico
>
> Um token escrito direto no comando fica no histórico do shell e aparece no `ps` para outros usuários. Uma variável evita o histórico, mas o valor ainda aparece no `ps`.

## Em scripts

Por padrão, o `curl` termina com sucesso mesmo quando a resposta é 500. Estas opções mudam isso:

```bash
curl -fsS --max-time 5 --retry 3 http://localhost:3000/health
```

- **`-f`:** falha quando o status é 400 ou maior.
- **`-sS`:** sem barra de progresso, mas ainda mostra os erros.
- **`--max-time`:** não espera para sempre.
- **`--retry`:** tenta de novo em falhas temporárias.

## Onde está a demora?

```bash
curl -s -o /dev/null -w 'dns %{time_namelookup}
conexão %{time_connect}
tls %{time_appconnect}
1º byte %{time_starttransfer}
total %{time_total}\n' https://example.com
```

```text Resultado
dns 0.004239
conexão 0.019902
tls 0.070358
1º byte 0.092177
total 0.092686
```

Os tempos são **acumulados**. Se o salto maior está entre `tls` e `1º byte`, quem demora é a aplicação, e não a rede.

## Baixar arquivos

```bash
wget https://exemplo.com/arquivo.zip       # baixa com o nome original
wget -c https://exemplo.com/arquivo.zip    # continua de onde parou
curl -fLO https://exemplo.com/arquivo.zip  # o mesmo, com curl
```

> [!nao] Usar -k para resolver erro de certificado
>
> O `-k` desliga a verificação do TLS. O comando passa, e você deixa de saber com quem está falando. Corrija o certificado.
