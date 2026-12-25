> [!sim] Como aproveitar
>
> Tente antes de abrir o artigo. E, quando funcionar, **quebre**: troque uma porta, tire uma variável, veja a mensagem.

## Primeiros passos

- [ ] **1. Servidor no ar.** Suba um Nginx na porta 8080, troque a página por uma sua e apague tudo. *Deu certo se* `docker ps -a` não mostra nada seu.
- [ ] **2. Cinco mortes.** Provoque os códigos 0, 1, 127, 137 e 143. *Deu certo se* você explica cada um. [Códigos de saída](/conceitos/codigos-de-saida)
- [ ] **3. Sua primeira imagem.** Escreva um Dockerfile para uma API pequena. *Deu certo se* ela responde em `/health`.

## Imagens

- [ ] **4. Cache.** Mude uma linha do código e reconstrua. *Deu certo se* o `npm ci` aparece como `CACHED`. [Camadas](/conceitos/camadas-de-imagem)
- [ ] **5. Dieta.** Passe para multi-stage. *Deu certo se* a imagem ficou menor e não tem o TypeScript. [Multi-stage](/conceitos/multi-stage-build)
- [ ] **6. Adeus educado.** Trate o SIGTERM. *Deu certo se* `time docker stop` fica perto de zero. [PID 1](/conceitos/pid-1-e-sinais)

## Rede e dados

- [ ] **7. Duas redes.** Proxy, API e banco, com o banco em uma rede `internal`. *Deu certo se* o proxy **não** resolve o nome do banco. [Isolar redes](/conceitos/isolar-redes-no-docker)
- [ ] **8. Dados que ficam.** Grave no PostgreSQL, apague o container e recrie. *Deu certo se* os dados voltaram. [Volumes](/conceitos/volumes-no-docker)
- [ ] **9. Desastre.** Faça um backup, apague o volume **de propósito** e restaure. *Deu certo se* a contagem de linhas é a mesma. [Backup](/conceitos/backup-de-volumes)

## Operação e segurança

- [ ] **10. Falta de memória.** Dê 100 MB a um programa que não para de crescer. *Deu certo se* `OOMKilled` é `true`. [Memória](/conceitos/limites-de-memoria)
- [ ] **11. Segredo vazado.** Copie um token falso, apague na linha seguinte e recupere da imagem. Depois refaça com `--mount=type=secret`. [Segredos no build](/conceitos/segredos-no-build)
- [ ] **12. Tranque tudo.** Rode com `--read-only`, `--cap-drop ALL` e sem root. *Deu certo se* a API ainda responde. [Endurecer](/conceitos/hardening-de-containers)

> [!atencao] Em um ambiente seu
>
> Faça no seu notebook ou em uma máquina de testes. Os exercícios 9, 10 e 11 derrubam coisas de propósito.

## Limpar no fim

```bash
docker compose down -v
docker ps -a && docker volume ls    # confira o que sobrou antes de apagar
```
