> [!definicao]
>
> Uma **cola** para publicar Nest com o Mau. Valores de dezembro de 2026.

## Do zero ao ar

```bash
cd api
npm run build
npx nest deploy
```

Nest 11 ou anterior: `npm install -g @nestjs/mau` e `mau deploy`.

## Comandos

| Comando | Faz |
| --- | --- |
| `mau deploy` | Publica |
| `mau deploy pagamentos` | Publica um projeto do monorepo |
| `mau deploy --dockerfile Dockerfile` | Publica com o seu Dockerfile |
| `mau deploy --wait-for-service-stability` | Espera ficar de pé |
| `mau deploy --no-cache` | Constrói do zero |
| `mau ssh` | Abre um terminal no contêiner |
| `mau access-logs -f acessos.json` | Gera o relatório de acessos |

## Variáveis do comando

| Nome | Para quê |
| --- | --- |
| `MAU_KEY` | Chave de API |
| `MAU_SECRET` | Segredo de API |
| `GIT_HASH` | Marca a versão com o commit |

## Conferir antes

- `app.listen(process.env.PORT ?? 3000, '0.0.0.0')`.
- `WEB_URL` no CORS.
- `.dockerignore` com `.env`.
- Rota `/saude`.
- Nada guardado em memória.

## Preços

| Plano | Mês | Anual, por mês |
| --- | --- | --- |
| Developer | US$ 12 | US$ 7 |
| Professional | US$ 19 | US$ 8 |
| Business | US$ 35 | US$ 11 |

Mais a conta da AWS.

> [!atencao] Ao sair
>
> Baixe o banco, apague os recursos no painel, confira a AWS e só então cancele a assinatura.
