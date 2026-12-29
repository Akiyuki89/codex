> [!definicao]
>
> **Python** virou a língua comum das ferramentas de defesa: é fácil de ler, já vem no Linux e tem biblioteca para quase tudo. O essencial não é decorar comandos. É escrever programas que **dizem a verdade** quando algo dá errado.

> [!analogia] Um estojo para cada matéria
>
> A Bia leva um **estojo** para cada matéria. No de Geometria, há compasso e régua. No de Artes, tinta. Se a tinta vaza, a régua não suja. E, na etiqueta, está escrito **o que deve ter dentro**, com a marca. Quando uma colega devolve um lápis parecido, mas de outra marca, ela percebe.

```animacao
estojo-da-materia-cy
```

## Um ambiente por ferramenta

No Ubuntu 26.04, instalar direto no sistema é recusado:

```text pip install requests
error: externally-managed-environment

× This environment is externally managed
```

É proteção: o próprio sistema usa esse Python. Crie um **ambiente virtual**:

```bash
python3 -m venv .venv
.venv/bin/pip install requests
.venv/bin/pip freeze > requirements.txt
```

Você pediu **um** pacote, e vieram **cinco**: `requests`, `certifi`, `charset-normalizer`, `idna` e `urllib3`. Todos são código de outras pessoas, rodando com as suas permissões.

## Travar e conferir

Versão travada não basta, se alguém trocar o arquivo. Guarde também o **resumo**:

```text requirements.txt
idna==3.22 --hash=sha256:31a31af1332d71003834bba75d6ace36b5c68932a27e803d745d3fb0e78988e4
```

Instale com `pip install --require-hashes -r requirements.txt`. Trocamos quatro letras do resumo, e a instalação parou:

```text
ERROR: THESE PACKAGES DO NOT MATCH THE HASHES FROM THE REQUIREMENTS FILE. […]
        Expected sha256 00001af1332d71003834…
             Got        31a31af1332d71003834…
```

Para saber se uma versão tem falha conhecida, use o `pip-audit`. Na `idna` 3.6, ele apontou duas. Na 3.22, `No known vulnerabilities found`.

## Uma ferramenta inteira, pequena

```py guarda.py
#!/usr/bin/env python3
"""guarda.py PASTA: acha arquivos com cara de segredo que outros podem ler."""
import stat
import sys
from pathlib import Path

SUSPEITOS = {".env", ".pem", ".key"}


def examina(pasta: Path) -> tuple[list[str], list[str]]:
    achados, erros = [], []
    for arq in sorted(pasta.rglob("*")):
        try:
            modo = arq.lstat().st_mode
        except OSError as e:
            erros.append(f"{arq}: {e.strerror}")
            continue
        if stat.S_ISREG(modo) and arq.suffix in SUSPEITOS and modo & 0o044:
            achados.append(f"{arq} {stat.filemode(modo)}")
    return achados, erros


def main() -> int:
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_dir():
        print("uso: guarda.py PASTA", file=sys.stderr)
        return 2
    achados, erros = examina(Path(sys.argv[1]))
    for a in achados:
        print("ACHADO", a)
    for e in erros:
        print("NÃO LI", e, file=sys.stderr)
    print(f"{len(achados)} achados, {len(erros)} erros")
    return 1 if achados or erros else 0


if __name__ == "__main__":
    sys.exit(main())
```

Rodando em uma pasta de teste, ela responde:

```text
ACHADO portal/conf/producao.env -rw-r--r--
1 achados, 0 erros
```

Repare em três escolhas:

- **Os erros são contados.** Se três arquivos não puderam ser lidos, a ferramenta não diz “limpo”.
- **A função devolve dados, e o `main` imprime.** Assim dá para testar.
- **O código de saída** avisa quem chamou.

## Chamar outros programas

```py
import subprocess

nome = "notas da lia.txt"
r = subprocess.run(["wc", "-l", "--", nome], capture_output=True, text=True, timeout=5, check=True)
print(r.stdout.strip())   # 2 notas da lia.txt
```

Com uma **lista**, o nome chega inteiro. Com `shell=True` e texto colado, o mesmo nome quebrou: `wc: notas: No such file or directory`. É a porta da [injeção de comandos](/conceitos/ler-codigo-procurando-falhas). O `check=True` transforma falha em exceção, e o `timeout` não deixa a ferramenta esperar para sempre.

## Três pegadinhas

| Parece bom | O que acontece | Use |
| --- | --- | --- |
| `except Exception: pass` | O erro some, e o relatório mente | Capture o erro que você espera, e registre |
| `random` para gerar token | Com a mesma semente, saíram os **mesmos** números | `secrets.token_urlsafe(32)` |
| `assert valor > 0` | Com `python3 -O`, sumiu: `sacou -5` | `if` com `raise ValueError` |

- [ ] Ambiente virtual próprio, fora do Git
- [ ] Versões e resumos travados
- [ ] Tempo máximo em tudo o que espera
- [ ] Segredos vêm do ambiente, e não do código

> [!nao] Carregar dados com pickle
>
> `pickle.loads` pode **executar código** enquanto lê. Para dados de fora, use JSON. No YAML, `yaml.safe_load`.

> [!atencao] O nome do pacote também engana
>
> Existem pacotes com nomes quase iguais aos famosos, esperando um erro de digitação. Copie o nome da documentação oficial e olhe a página do projeto antes de instalar.
