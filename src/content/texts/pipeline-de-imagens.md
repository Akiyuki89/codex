```animacao
esteira-da-imagem
```

| Etapa | Ferramenta | Barra quando |
| --- | --- | --- |
| Conferir o Dockerfile | `docker build --check`, hadolint | Erro de estrutura |
| Testar o código | A do projeto | Teste falhou |
| Construir | Buildx, com cache | Não compila |
| Subir a imagem | `docker run` e um pedido | Não responde |
| Escanear | Trivy | Falha grave, com correção |
| Publicar | `docker push` | Só na `main` ou em tags |
| Assinar | Cosign | — |

## Testar a imagem, e não só o código

```bash
docker run -d --name teste -p 127.0.0.1:3000:3000 minha-api:ci
timeout 30 sh -c 'until curl -fsS localhost:3000/health; do sleep 1; done'
docker logs teste
docker rm -f teste
```

Isso pega o que os testes de unidade não veem: arquivo que faltou copiar, permissão, variável obrigatória.

> [!dominio]
>
> O sucesso do build não garante saúde em runtime.

> [!nao] Publicar em todo pull request
>
> O registry vira depósito, e código sem revisão ganha uma imagem oficial. Se precisar de ambiente de teste, use tags `pr-128` com prazo para sumir.
