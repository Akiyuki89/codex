> [!definicao]
>
> O projeto Git planeja, para a versão **3.0**, trocar alguns padrões de repositórios **novos**. Em dezembro de 2026, ela ainda não tem data confirmada.

## O que muda

| | Hoje | Planejado |
| --- | --- | --- |
| Hash dos objetos | SHA-1 | SHA-256 |
| Onde ficam as refs | Um arquivo para cada | Reftable |
| Primeiro branch | `master` | `main` |

### SHA-256

O SHA-1 já teve colisões criadas de propósito. O Git usa uma versão que detecta esse ataque, mas o caminho é trocar por um hash mais forte. Os códigos passam de 40 para 64 caracteres.

### Reftable

Guarda as referências em um formato único, mais rápido quando há milhares de branches. Também evita o conflito entre `Fix` e `fix` em sistemas que não diferenciam maiúsculas.

---

## Experimentar

```bash
git init --object-format=sha256 --ref-format=reftable teste
cd teste
git rev-parse --show-object-format --show-ref-format
```

```text
sha256
reftable
```

> [!atencao] Não use SHA-256 em projeto de verdade sem conferir
>
> Um repositório SHA-256 não troca commits com um SHA-1, e nem todo serviço aceita. O reftable é só local, então não afeta os outros.

## O que fazer agora

- Defina `init.defaultBranch main` na [configuração](/conceitos/configuracao-inicial-do-git).
- Em scripts, não suponha que um hash tem 40 caracteres.
- Não leia arquivos dentro de `.git/refs`. Use `git rev-parse` e `git for-each-ref`.
