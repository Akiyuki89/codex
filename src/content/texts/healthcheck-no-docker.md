O processo pode estar vivo e travado. O healthcheck **pergunta** de tempos em tempos.

```animacao
healthcheck-estados
```

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health') \
.then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
```

- **`interval`:** de quanto em quanto tempo.
- **`timeout`:** passou disso, conta como falha.
- **`start-period`:** o tempo que a aplicação tem para subir, sem contar falhas.
- **`retries`:** quantas falhas seguidas até virar `unhealthy`.

> [!sim] Use o que a imagem já tem
>
> A imagem `slim` não traz `curl`. O `node` acima resolve sem instalar nada. No Alpine existe o `wget -q --spider`.

## Ver o resultado

```bash
docker ps          # STATUS: Up 2 minutes (healthy)
docker inspect -f '{{json .State.Health}}' api | jq
```

O `inspect` guarda a saída das últimas cinco tentativas. É ali que aparece o motivo.

## O que ele não faz

> [!atencao] `unhealthy` é só uma etiqueta
>
> O Docker sozinho **não reinicia** o container. A etiqueta serve para o Compose esperar na partida, para o Swarm trocar a tarefa e para você ver no `docker ps`.

O Kubernetes **ignora** o `HEALTHCHECK` da imagem. O ECS também: os dois têm a própria configuração.

## Duas perguntas diferentes

- **Liveness:** "está vivo?" Se não, reinicie.
- **Readiness:** "pode receber pedidos?" Se não, tire do balanceador e espere.

> [!nao] Testar o banco no liveness
>
> O banco cai por um minuto. Todas as réplicas dizem que estão mortas, todas reiniciam juntas, e um problema vira dois. Banco é assunto do **readiness**.
