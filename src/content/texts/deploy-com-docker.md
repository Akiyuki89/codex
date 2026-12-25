## O jeito simples

```yaml
deploy:
  needs: build
  runs-on: ubuntu-latest
  environment: production
  steps:
    - run: |
        ssh deploy@loja-1 "cd /srv/loja \
          && export TAG=${{ needs.build.outputs.versao }} \
          && docker compose pull api \
          && docker compose up -d --wait api"
```

O `--wait` faz o comando falhar se a API não ficar saudável, e o CI fica vermelho.

## Sem queda, com um proxy

```animacao
troca-sem-queda
```

```fluxo
Subir a verde, ao lado da azul
Esperar o healthcheck
Apontar o proxy para a verde
Esperar a azul terminar os pedidos
Desligar a azul
```

```bash
docker compose up -d --wait api-verde
sed -i 's/api-azul/api-verde/' Caddyfile
docker compose exec proxy caddy reload --config /etc/caddy/Caddyfile
sleep 10      # os pedidos em andamento terminam
docker compose stop api-azul
```

Deu problema? Ligue a azul de novo, com `docker compose start api-azul`, e aponte o proxy de volta.

> [!atencao] Quase zero, e não zero
>
> Em um teste com 63 mil pedidos durante a troca, 3 falharam: eram conexões reaproveitadas, que o proxy fechou ao recarregar. O navegador tenta de novo sozinho. Um cliente seu, em código, precisa fazer o mesmo.

> [!atencao] O bind mount de um arquivo e o `sed -i`
>
> O `sed -i` cria um arquivo **novo**, e o container continua vendo o antigo. Monte a **pasta**, e não o arquivo, para o proxy enxergar a mudança.

## Em orquestradores

Eles fazem tudo isso sozinhos: sobem o novo, conferem a saúde, trocam o tráfego e desistem se falhar.

> [!nao] Imagem com `latest` no deploy
>
> "Voltar para a anterior" não quer dizer nada quando todas se chamam `latest`.
