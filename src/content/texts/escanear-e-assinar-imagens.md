> [!definicao]
>
> Uma **imagem** é o pacote pronto de um contêiner, feito de **camadas** empilhadas. **Escanear** é olhar dentro, atrás de peças com falha, segredos e más configurações. **Assinar** é pôr um selo que prova quem a fez e que ninguém mexeu.

> [!analogia] A caderneta de folhas transparentes
>
> Você escreveu a senha na folha 1. Arrependeu-se e, na folha 2, colou um papel branco por cima. Olhando de frente, sumiu. Mas quem leva a caderneta leva **todas** as folhas, e basta virar uma.

```animacao
folhas-transparentes
```

## A senha que não saiu

```dockerfile Dockerfile
FROM alpine:3
COPY chave.env /tmp/chave.env
RUN cat /tmp/chave.env > /dev/null
RUN rm /tmp/chave.env
CMD ["sh"]
```

Dentro do contêiner, o arquivo não existe:

```text saída
ls: /tmp/chave.env: No such file or directory
```

Agora abrimos a imagem e olhamos camada por camada:

```text saída
camada b33d970c0d6c: chave.env inteiro
```

Está lá, **inteira**, para quem baixar a imagem. O Trivy encontra, se conhecer o formato:

```text saída
CRITICAL  Chave de produção da escola
  arquivo: /tmp/chave.env
  criado por: COPY chave.env /tmp/chave.env # buildkit
```

O certo é nunca copiar. Durante a construção, o Docker empresta o segredo sem gravá-lo:

```dockerfile
RUN --mount=type=secret,id=pagamentos ./configura.sh /run/secrets/pagamentos
```

Mais em [segredos no build](/conceitos/segredos-no-build).

## Menor é melhor

Cada programa dentro da imagem é um possível aviso e uma ferramenta a mais para quem invadir. Contamos os pacotes do sistema em imagens conhecidas:

```text saída
alpine:3             16 pacotes do sistema
python:3-alpine      33 pacotes do sistema
node:22-slim         88 pacotes do sistema
php:8.6-cli         170 pacotes do sistema
```

Construa em uma imagem completa e copie só o resultado para uma enxuta. Isso se chama *multi-stage*. As imagens *distroless* e as “endurecidas” vão além: nem terminal têm.

## A ordem na esteira

**Construir, conferir, assinar**

```fluxo
construir | uma vez, com base travada pelo digest
listar | SBOM: o que há dentro
escanear | segredo reprova; falha alta com correção reprova
enviar | ao registro, e guardar o DIGEST
assinar | o digest, com a identidade da esteira
```

Escanear **antes** de enviar evita que alguém baixe a ruim. E o que se assina é o digest: a etiqueta `1.4` pode apontar para outra coisa amanhã.

```bash
trivy image --scanners vuln,secret --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 portal:candidata
cosign sign --yes registro.escola.example/portal@sha256:…
```

`--ignore-unfixed` esconde o que **ainda** não tem conserto. Guarde essa lista em outro lugar: não reprova, e também não some.

## Depois de publicada

A imagem de março estava limpa em março. Escaneie toda noite o que **está rodando**, e não só o que se constrói. E reconstrua toda semana, mesmo sem mudança: a base já trouxe correções.

## O selo que ninguém olha

Assinar e não conferir é lacrar a caixa e deixar o carteiro entregar qualquer uma. A conferência fica na **entrada** do ambiente, e recusa o que não tem assinatura. É assunto de [Cosign](/conceitos/sigstore-e-cosign) e de [política](/conceitos/politica-como-codigo-com-opa-e-kyverno).

- [ ] Nenhum segredo em `COPY` ou `ARG`
- [ ] Base pequena, travada pelo digest
- [ ] Escaneamento antes do envio, e toda noite no que está no ar
- [ ] Assinatura no digest
- [ ] Entrada recusa imagem sem assinatura

> [!nao] O `.dockerignore` esquecido
>
> `COPY . .` leva o `.env`, a pasta `.git` e o que mais houver. Liste o que **pode** entrar, em vez de lembrar do que não pode.

> [!atencao] Achou um segredo em uma imagem?
>
> Apagar a imagem não basta: alguém pode tê-la baixado. [Troque a chave](/conceitos/trocar-segredos-sem-parar-nada).
