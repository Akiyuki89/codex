Suponha que alguém invadiu a sua API. A pergunta que importa é: **até onde essa pessoa chega?**

```animacao
camadas-de-defesa
```

## Os quatro lugares

- **Imagem:** falhas conhecidas, senha esquecida, base de origem duvidosa.
- **Execução:** rodar como root, `--privileged`, rede aberta.
- **Daemon:** `docker.sock` montado, porta 2375 exposta.
- **Registry:** credencial vazada, tag trocada por outra imagem.

## Por onde começar

| Ordem | Faça | Veja |
| --- | --- | --- |
| 1 | `USER` sem privilégios | [Container sem root](/conceitos/container-sem-root) |
| 2 | Não montar o `docker.sock` | [O docker.sock](/conceitos/docker-sock) |
| 3 | Publicar só o proxy | [Publicar portas](/conceitos/publicar-portas) |
| 4 | Senhas fora da imagem | [Secrets](/conceitos/secrets-no-docker) |
| 5 | Tirar permissões que sobram | [Endurecer o container](/conceitos/hardening-de-containers) |
| 6 | Procurar falhas no CI | [Escanear imagens](/conceitos/escanear-imagens) |

> [!nao] `--privileged` para fazer funcionar
>
> Ele desliga quase todas as proteções e entrega os dispositivos da máquina. É, na prática, root no servidor. Descubra **qual** permissão falta e dê só ela.

> [!atencao] Código de desconhecidos
>
> Se você executa programas enviados por usuários, um container comum não basta. Use uma máquina virtual, ou um isolamento a mais, como o gVisor.
