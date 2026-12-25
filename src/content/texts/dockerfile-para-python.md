```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM python:3.14-slim AS build
WORKDIR /app
RUN python -m venv /venv
ENV PATH=/venv/bin:$PATH
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

FROM python:3.14-slim
ENV PATH=/venv/bin:$PATH PYTHONUNBUFFERED=1
RUN useradd --create-home app
WORKDIR /app
COPY --from=build /venv /venv
COPY . .
USER app
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

- **`/venv`:** todas as dependências em uma pasta só, fácil de copiar.
- **`PYTHONUNBUFFERED=1`:** sem ele, o `print` fica retido, e o `docker logs` parece vazio.
- **Dois estágios:** se um pacote precisar compilar, instale o `build-essential` só no primeiro.

> [!atencao] O virtualenv não muda de lugar
>
> Ele guarda caminhos absolutos. Copie de `/venv` para `/venv`, com a mesma versão do Python nos dois estágios.

## Django

Troque o final. Os arquivos estáticos são reunidos no build:

```dockerfile
RUN SECRET_KEY=so-para-o-build python manage.py collectstatic --noinput
CMD ["gunicorn", "config.wsgi", "--bind", "0.0.0.0:8000", "--workers", "3"]
```

> [!sim] Com `uv`
>
> O `uv` instala bem mais rápido e segue um lockfile: `RUN uv sync --locked --no-dev`. Pegue o programa da imagem oficial com `COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/`.

> [!nao] `migrate` no `CMD`
>
> Com três réplicas, três migrations começam juntas. Veja [Migrations em containers](/conceitos/migrations-em-containers).
