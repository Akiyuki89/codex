Leve o [projeto full stack](/conceitos/projeto-full-stack-com-docker) até um servidor de verdade.

```fluxo
Commit na main
CI: testar, construir, escanear, assinar
Registry: imagem com digest
Homologação: o mesmo digest
Produção: troca sem queda
Painel e alertas
```

## O que precisa estar pronto

### Imagem

- [ ] Multi-stage, base fixada, sem root.
- [ ] Nenhum segredo nas camadas.
- [ ] Para em menos de 2 segundos com o `docker stop`.

### Execução

- [ ] Limites de memória, CPU e processos.
- [ ] Healthcheck, restart e rotação de log.
- [ ] Só o proxy publica portas, e o banco fica em rede `internal`.

### Entrega

- [ ] Um build, promovido pelo digest.
- [ ] Migration separada, antes do deploy.
- [ ] Volta de versão em um comando.

### Operação

- [ ] Backup diário, fora do servidor.
- [ ] Painel com erros, p95, memória e reinícios.
- [ ] Um `RUNBOOK.md` que outra pessoa entenda.

---

## A prova final

Faça de propósito, e anote o tempo de cada um:

1. **Mate a API** com `docker kill`. Ela volta sozinha?
2. **Publique uma versão quebrada.** O deploy percebe e para?
3. **Volte a versão.** Quantos segundos?
4. **Apague o banco** e restaure do backup. Quanto se perdeu?
5. **Entregue o runbook a alguém** e não ajude.

> [!dominio]
>
> Não está pronto quando funciona. Está pronto quando **outra pessoa** consegue consertar.

## O que você já consegue explicar

- **Imagem e container:** artefato e processo.
- **`RUN` e `CMD`:** no build e na partida.
- **`EXPOSE` e `-p`:** bilhete e porta aberta.
- **Volume e bind mount:** do Docker e seu.
- **`USER` e rootless:** o processo sem root e o daemon sem root.
- **Rodando e saudável:** existe e responde.
- **Tag e digest:** apelido e identidade.
- **Compose e orquestrador:** uma máquina e muitas.

> [!sim] E agora?
>
> Se um servidor basta, você já tem tudo. Se não basta mais, o próximo passo é [Pods e Deployments](/conceitos/pods-e-deployments), no Kubernetes.
