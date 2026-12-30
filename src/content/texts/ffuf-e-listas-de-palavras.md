> [!definicao]
>
> O **ffuf** é uma ferramenta rápida que troca uma palavra em um endereço por cada item de uma lista e anota as respostas. Serve para achar páginas **sem link**. As **listas de palavras**, como as do projeto SecLists, reúnem nomes que aparecem em muitos sistemas.

> [!analogia] O menino que toca todas as campainhas
>
> Ele não sabe quem mora onde. Aperta a 11, a 12, a 13. Quase todas mudas. Na 27, alguém abre. A família da 27 jurava que ninguém sabia daquela campainha, porque ela fica atrás da samambaia.

```animacao
todas-as-campainhas
```

## O que se costuma achar

| Nome | O que é | Por que está lá |
| --- | --- | --- |
| `.git/` | todo o histórico do código | publicaram a pasta inteira |
| `.env` | senhas do sistema | idem |
| `backup.zip`, `site_old/` | cópia antiga | “só por hoje” |
| `admin/`, `teste/` | painel, ensaio | ninguém contou à segurança |
| `phpinfo.php` | detalhes do servidor | alguém depurando |
| `index.php~` | rascunho do editor | o programa criou sozinho |

Nenhum está protegido. Estão só **sem link**, e isso não é proteção.

## Você tem uma vantagem

Quem está de fora precisa adivinhar. Você tem o **disco**. Procurar ali leva um segundo e não perde nada:

```bash
find site \( -name '.*' -o -name '*~' -o -name '*.bak' -o -name '*.sql' -o -name '*.zip' -o -name '*old*' \) \
     ! -path '*/.well-known*' -prune -print
```

```text saída
site/backup-2024.zip
site/index.html~
site/.env
site/site_old
site/.git
```

Ponha isso na esteira: se achar algo na pasta que vai ao ar, a publicação **falha**. Melhor ainda é publicar só o resultado da montagem, e nunca a pasta do projeto.

O `admin/` não apareceu. Ele é legítimo, e o problema dele é outro: quem pode abrir?

## Reconhecer a visita

```py visita.py
from collections import defaultdict

por_ip = defaultdict(list)
for linha in open("acesso.log"):
    hora, ip, caminho, codigo = linha.split()
    por_ip[ip].append((hora, caminho, int(codigo)))

for ip, ps in por_ip.items():
    n404 = [p for p in ps if p[2] == 404]
    diferentes = {p[1] for p in n404}
    if len(diferentes) < 20:
        continue
    print(f"{ip}: {len(diferentes)} endereços inexistentes entre {n404[0][0]} e {n404[-1][0]}")
    for hora, caminho, codigo in ps:
        if codigo != 404:
            print(f"  RESPONDEU {codigo} em {caminho}  <- olhe isto primeiro")
```

O resultado:

```text saída
203.0.113.50: 30 endereços inexistentes entre 30:00 e 30:04
  RESPONDEU 200 em /backup-2024.zip  <- olhe isto primeiro
```

Trinta portas mudas não são um problema. A que **abriu** é. Muita equipe bloqueia o endereço, dá o caso por encerrado e nunca olha a última linha.

Robôs fazem isso o dia inteiro com qualquer site público. Um alerta por visita cansaria todo mundo. Alerte quando houver muitos 404 **e** um acerto fora do comum.

## Fazer a pergunta certa ao servidor

- [ ] Tudo o que começa com ponto responde 404, menos `/.well-known/`.
- [ ] Listagem de pastas desligada.
- [ ] 404 igual para “não existe” e “você não pode”, onde couber.
- [ ] Painel só por VPN ou com MFA, com link ou sem.
- [ ] Limite de pedidos por origem.

E **não** liste no `robots.txt` o que quer esconder. Ele é público, e costuma ser o primeiro lugar que se lê.

## Quando usar a ferramenta

No **seu** ambiente de teste, ela confirma de fora o que você corrigiu por dentro. Limite a velocidade, use uma lista pequena e avise o time. Em sistema dos outros, só com escopo escrito. Programas de recompensa às vezes proíbem varredura automática. Leia as regras.

> [!nao] Defesa primeiro
>
> O ffuf não foi executado, e o registro é inventado. Para praticar o uso, há salas sobre descoberta de conteúdo no TryHackMe.

> [!atencao] Rode o `find` agora
>
> Na pasta que está no ar, e não na do projeto. É comum encontrar um arquivo com o ano de três anos atrás no nome.

## Fontes

- [OWASP WSTG: arquivos antigos e esquecidos](https://owasp.org/www-project-web-security-testing-guide/)
- [ATT&CK T1595.003: varredura por lista](https://attack.mitre.org/techniques/T1595/003/)
