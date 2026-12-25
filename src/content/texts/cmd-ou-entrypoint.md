Os dois dizem o que roda quando o container inicia. A diferença aparece quando alguém escreve algo **depois** do nome da imagem.

| No Dockerfile | `docker run img` | `docker run img ls` |
| --- | --- | --- |
| `CMD ["node", "app.js"]` | `node app.js` | `ls` |
| `ENTRYPOINT ["node", "app.js"]` | `node app.js` | `node app.js ls` |
| `ENTRYPOINT ["node"]` e `CMD ["app.js"]` | `node app.js` | `node ls` |

- **`CMD`:** o padrão, que se troca fácil.
- **`ENTRYPOINT`:** o programa fixo. O resto vira argumento.

> [!sim] Na dúvida, só `CMD`
>
> Para uma API ou um worker, basta. Quem precisar abre um shell com `docker run -it img sh`, sem truque.

> [!sim] `ENTRYPOINT` para ferramentas
>
> Quando a imagem **é** um comando:
>
> ```dockerfile
> ENTRYPOINT ["curl"]
> CMD ["--help"]
> ```
>
> `docker run --rm meu-curl -I https://exemplo.com` parece um programa instalado.

## Com colchetes ou sem

```dockerfile
CMD ["node", "server.js"]    # forma exec: roda o node direto
CMD node server.js           # forma shell: roda /bin/sh -c "node server.js"
```

Na forma **shell**, quem recebe os sinais é o `sh`, e não a sua aplicação. Use a **exec**.

> [!atencao] Sem shell, sem `$VARIAVEL`
>
> Na forma exec, `CMD ["echo", "$HOME"]` imprime `$HOME`, literalmente. Quem troca a variável é o shell. Se precisar dele, use um script de entrada.

## Script de entrada

Para preparar algo antes de iniciar:

```bash entrypoint.sh
#!/bin/sh
set -e
echo "iniciando em modo ${NODE_ENV:-development}"
exec "$@"
```

```dockerfile
COPY --chmod=755 entrypoint.sh /usr/local/bin/
ENTRYPOINT ["entrypoint.sh"]
CMD ["node", "server.js"]
```

O `exec "$@"` troca o script pelo comando do `CMD`. Sem o `exec`, o script fica no meio e os sinais não passam.

> [!sim] Trocar o entrypoint na hora
>
> Para investigar uma imagem que não sobe: `docker run --rm -it --entrypoint sh minha-api`.
