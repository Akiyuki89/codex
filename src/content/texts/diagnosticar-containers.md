```fluxo
Estado: está no ar? com que código saiu?
Logs: o que ele disse por último?
Configuração: é a imagem e a variável que eu penso?
Recursos: memória, CPU, disco
Rede: nome, porta, endereço
```

```bash
docker ps -a --filter name=api
docker logs --tail 50 api
docker inspect -f '{{.Config.Image}} {{.State.ExitCode}} {{.State.OOMKilled}}' api
docker stats --no-stream api && docker system df
docker network inspect loja
```

## Do sintoma ao lugar certo

| Sintoma | Comece por |
| --- | --- |
| Sobe e morre | [Container que não sobe](/conceitos/container-que-nao-sobe) |
| `Restarting` sem parar | `docker logs`: quase sempre é configuração |
| `Exited (137)` | [Códigos de saída](/conceitos/codigos-de-saida) |
| Não conecta | [Diagnosticar a rede](/conceitos/diagnosticar-a-rede-do-docker) |
| `permission denied` em arquivo | [Permissões em volumes](/conceitos/permissoes-em-volumes) |
| `no space left on device` | [Limpar espaço](/conceitos/limpar-espaco-no-docker) |
| Roda a versão velha | A tag e o `docker image inspect` |
| Lento | [Performance](/conceitos/performance-de-containers) |

> [!sim] Guarde antes de mexer
>
> ```bash
> docker logs api > api.log 2>&1
> docker inspect api > api.json
> ```
>
> Depois do `rm`, não há mais o que investigar.

> [!nao] Mudar três coisas de uma vez
>
> Voltou a funcionar. Qual das três resolveu? Uma hipótese, uma mudança, um teste.

> [!dominio]
>
> Reiniciar é remédio para o **sintoma**. Se você não achou a causa, ela volta, e de preferência na sexta à noite.
