A base define o tamanho, a compatibilidade e quantas falhas de segurança você herda.

| Base | Traz | Boa para |
| --- | --- | --- |
| `node:24` | Debian completo, com compiladores | O estágio de **build** |
| `node:24-bookworm-slim` | Debian enxuto | **Quase tudo** |
| `node:24-alpine` | Alpine, muito pequeno | Quem testou com as próprias dependências |
| `gcr.io/distroless/nodejs24-debian13` | Só o Node, sem shell | Produção mais fechada |
| `scratch` | Nada | Um binário estático, como o de Go |

> [!sim] Comece pelo `slim`
>
> É pequeno, usa a mesma `glibc` da maioria das máquinas e tem `apt` se faltar algo.

## O detalhe do Alpine

O Alpine usa a **musl**, e não a **glibc**, como biblioteca C. Pacotes com código nativo, como o `sharp` ou o `bcrypt`, precisam de uma versão feita para musl. Quando ela não existe, o pacote é compilado na hora, ou quebra.

Em Python isso pesa mais: sem um *wheel* para musl, o `pip` compila, e o build passa de segundos para minutos.

## Sem shell

As imagens **distroless** levam só o runtime. Quem invadir não encontra `sh` nem `curl`. Em compensação, `docker exec -it api sh` também não funciona para você.

## De onde baixar

- **Docker Official Images:** as que não têm barra no nome, como `node` e `postgres`.
- **Verified Publisher:** publicadas pela própria empresa, com selo.
- **Docker Hardened Images:** versões mínimas e reforçadas, mantidas pela Docker.
- **Qualquer outra:** é código de um desconhecido rodando na sua máquina.

> [!atencao] A menor não é sempre a mais segura
>
> Uma imagem mínima sem atualização há um ano perde para uma maior, reconstruída toda semana. **Reconstruir com frequência** vale mais do que economizar 20 MB.
