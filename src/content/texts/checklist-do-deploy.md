> [!definicao]
>
> Uma **lista** curta que você percorre toda vez. Ela existe porque, na décima vez, a gente acha que já sabe.

> [!analogia] O piloto e a prancheta
>
> Ele tem dez mil horas de voo e **lê a lista** assim mesmo. Não é falta de memória. É que o erro bobo acontece no dia em que tudo parece normal.

```animacao
piloto-e-a-prancheta-deploys
```

## O projeto

- [ ] `npm ci && npm run build` funciona em uma pasta limpa.
- [ ] O lockfile está no Git.
- [ ] A versão do Node está fixada.
- [ ] Os testes passam.

## A API

- [ ] Lê `process.env.PORT` e ouve em `0.0.0.0`, ou em `127.0.0.1` atrás de um Nginx.
- [ ] Tem `/saude`.
- [ ] Termina os pedidos ao receber `SIGTERM`.
- [ ] CORS com o endereço exato do front.
- [ ] Nada importante em memória ou no disco da plataforma.

## O front

- [ ] O endereço da API está certo **no build**.
- [ ] F5 em uma rota interna funciona.
- [ ] Nenhum segredo com prefixo `VITE_` ou `NEXT_PUBLIC_`.

## Segredos e banco

- [ ] `.env` está no `.gitignore` e no arquivo de exclusão da plataforma.
- [ ] Produção e teste usam bancos diferentes.
- [ ] A migração funciona com o código velho **e** com o novo.
- [ ] Existe backup, e alguém já restaurou um.

## Dois minutos depois

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_total}s\n' https://recados.exemplo.com/
curl -sS -o /dev/null -w '%{http_code}\n' https://recados.exemplo.com/sobre
curl -sS https://api.recados.exemplo.com/saude
```

- [ ] Abri em aba anônima.
- [ ] Abri no celular, fora do Wi-Fi.
- [ ] Fiz a ação principal: criei um recado de verdade.
- [ ] Olhei o log por alguns minutos.

## Se der errado

- [ ] Sei o comando ou o botão de voltar.
- [ ] Sei quem avisar.
- [ ] Combinei um limite: "se em 10 minutos não resolver, volto".

> [!sim] Transforme em robô o que der
>
> Build, testes e `curl` cabem no CI. Sobra para você o que pede olho.

> [!nao] Publicar na sexta às 18h
>
> O código é o mesmo. Quem poderia ajudar é que foi embora.

> [!atencao] Atualize a lista depois de cada susto
>
> O que deu errado hoje vira uma linha amanhã.
