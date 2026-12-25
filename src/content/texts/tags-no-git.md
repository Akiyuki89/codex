> [!definicao]
>
> Uma **tag** é um nome fixo para um commit, como `v1.0.0`. O branch anda a cada commit. A tag fica parada.

## Criar

```bash
git tag -a v1.0.0 -m "Versão 1.0.0"            # no commit atual
git tag -a v0.9.0 a1b2c3d -m "Versão 0.9.0"    # em um antigo
```

### Anotada

Guarda autor, data e mensagem, e pode ser assinada. É a certa para versões.

### Leve

Só um apelido, com `git tag nome`. Serve para marcações suas, no seu computador.

---

## Enviar e apagar

```bash
git push origin v1.0.0            # uma tag
git push --follow-tags            # commits e as tags anotadas deles
git tag -d v1.0.0                 # apaga aqui
git push origin --delete v1.0.0   # apaga no remoto
```

O push comum **não** leva as tags.

> [!nao] Mover uma tag já publicada
>
> Quem já baixou a `v1.0.0` continua com a antiga, e duas pessoas passam a ter versões diferentes com o mesmo nome. Saiu errada? Publique a `v1.0.1`.

## O que os números significam

A convenção mais usada é o **versionamento semântico** (SemVer):

- **1 em 1.4.2:** *major*, uma mudança que quebra quem já usa.
- **4 em 1.4.2:** *minor*, uma novidade compatível.
- **2 em 1.4.2:** *patch*, uma correção compatível.

O Git não entende esses números. É um acordo com quem usa o seu projeto.

## Em que versão estou?

```bash
git describe
```

```text
v1.1.0-1-gecbd444
```

Um commit depois da `v1.1.0`, no commit `ecbd444`. Muita ferramenta usa isso para dar nome ao build.
