Saiu uma falha grave em uma biblioteca. A pergunta da diretoria é: **"nós usamos isso?"**

- **SBOM:** a lista de tudo que há na imagem, com versões. São os **ingredientes**.
- **Provenance:** de qual commit, com qual Dockerfile e em qual builder ela foi feita. É a **nota fiscal**.

```ramos
api:1.4.0
SBOM: openssl 3.5, express 5.1, zod 4…
Provenance: commit 9f2c1ab, build no GitHub Actions
Assinatura: prova quem publicou
```

## Gerar

```bash
docker buildx build \
  --sbom=true --provenance=mode=max \
  -t ghcr.io/minha-org/api:1.4.0 --push .
```

Os dois vão para o registry junto com a imagem.

## Ler

```bash
IMG=ghcr.io/minha-org/api:1.4.0
docker buildx imagetools inspect $IMG --format '{{json .SBOM}}'
docker buildx imagetools inspect $IMG --format '{{json .Provenance}}'
```

Para uma imagem que não tem SBOM, o Trivy gera um:

```bash
trivy image --format cyclonedx -o sbom.json minha-api:1.4.0
```

**SPDX** e **CycloneDX** são os dois formatos mais usados. As ferramentas leem ambos.

> [!atencao] `mode=max` conta mais do que você imagina
>
> Ele registra os argumentos de build. Se alguém passou uma senha por `ARG`, ela vai publicada no provenance.

> [!dominio]
>
> SBOM e provenance **declaram**. Quem **prova** é a [assinatura](/conceitos/assinar-imagens).
