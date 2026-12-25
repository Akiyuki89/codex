```bash
trivy image minha-api:1.4.0
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 minha-api:1.4.0
trivy config Dockerfile          # erros no Dockerfile
trivy image --scanners secret minha-api:1.4.0
```

- **`--ignore-unfixed`:** deixa de fora o que ainda não tem correção.
- **`--exit-code 1`:** faz o CI falhar.

Outras opções: **Grype**, que faz o mesmo, e **Docker Scout**, que já vem no Docker Desktop e sugere bases melhores com `docker scout recommendations`.

## O que fazer com a lista

```fluxo
Tem correção? Atualize a base e reconstrua
Vem de um pacote que você não usa? Tire o pacote
É usado de um jeito que não atinge você? Anote o motivo e a data
Grave, usado e sem correção? Isole ou troque
```

> [!sim] O remédio mais barato
>
> `docker build --pull --no-cache`. A maior parte das falhas está na **base**, e a imagem nova já veio corrigida.

> [!nao] Zero falhas como meta
>
> Toda imagem com sistema operacional tem alguma. Quem barra o deploy por qualquer uma acaba desligando o scanner em um mês. Barre as **graves com correção**.

## Aceitar com prazo

```yaml .trivyignore.yaml
vulnerabilities:
  - id: CVE-2026-0001
    expired_at: 2027-03-01
    statement: "Só afeta o modo servidor, que não usamos"
```

> [!atencao] Escanear só no build não basta
>
> A imagem não muda, mas a lista de falhas cresce todo dia. Rode também um escaneamento agendado sobre o que está **em produção**.
