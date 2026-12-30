> [!definicao]
>
> **Buscas avançadas** usam operadores que restringem o resultado: só um site, só um tipo de arquivo, só um título. Feitas sobre o **seu** domínio, mostram o que o mundo já consegue achar.

> [!analogia] A caixa de achados e perdidos
>
> Fica na secretaria, aberta. Tem guarda-chuva, casaco e, no fundo, um caderno com o nome e o telefone da mãe de alguém. Ninguém roubou nada. Só que qualquer pessoa que passa pode mexer. Esvaziar a caixa toda sexta resolve mais do que trancar a secretaria.

```animacao
achados-e-perdidos
```

## Os quatro

| Operador | Faz |
| --- | --- |
| `site:escola.example` | só neste domínio, com subdomínios |
| `filetype:xlsx` | só este tipo de arquivo |
| `intitle:"index of"` | título da página, útil para pastas listadas |
| `"texto exato"` | a frase, como está |

Combine sempre com `site:` do **seu** domínio. Buscar arquivos esquecidos dos outros e abri-los pode virar problema, mesmo que o buscador os mostre.

```text
site:escola.example filetype:pdf
site:escola.example filetype:xlsx
site:escola.example intitle:"index of"
site:escola.example "CPF"
site:docs.google.com "Escola Exemplo"
```

A última olha **fora** de casa. Documentos compartilhados como “qualquer pessoa com o link” costumam conter o nome da escola no título.

## Antes que o buscador ache

De dentro, você enxerga tudo. Um programa percorre a pasta publicada e procura o que não deveria estar lá:

```py cpf.py
import re
from pathlib import Path

def valido(cpf):
    d = [int(x) for x in re.sub(r"\D", "", cpf)]
    if len(set(d)) == 1:
        return False
    for n in (9, 10):
        s = sum(a * b for a, b in zip(d, range(n + 1, 1, -1))) * 10 % 11 % 10
        if s != d[n]:
            return False
    return True

for p in sorted(Path("site").rglob("*")):
    if p.is_file():
        achou = re.findall(r"\b\d{3}\.\d{3}\.\d{3}-\d{2}\b", p.read_text(errors="ignore"))
        bons = [c for c in achou if valido(c)]
        if achou:
            print(f"{p}: {len(bons)} CPF válido(s)" + (f", {len(achou) - len(bons)} só parecido(s)" if len(bons) < len(achou) else ""))
```

O resultado:

```text saída
site/atas/nota.txt: 0 CPF válido(s), 1 só parecido(s)
site/docs/lista-7a.csv: 2 CPF válido(s)
```

A conta do dígito verificador separa um CPF de um número de pedido parecido. Rode na esteira, **antes** de publicar. Os números usados são de teste, conhecidos, sem dono.

## Achei. Em que ordem?

1. **Tire do ar**, ou exija login. Primeiro isso.
2. Veja nos registros **quem baixou**, e desde quando.
3. Peça a remoção do resultado no painel do buscador (*Search Console*). A remoção rápida é temporária; o que resolve é a página responder 404 ou 410.
4. Há dado pessoal? Fale com a encarregada: pode ser um [incidente a comunicar](/conceitos/comunicar-a-anpd).
5. Procure a **causa**: quem publica, por qual caminho, e quem confere?

Começar pelo terceiro passo é o erro típico. O link some da busca, e o arquivo continua lá.

## robots.txt não protege

```text
User-agent: *
Disallow: /atas-sigilosas/
```

Isso pede aos buscadores educados que não leiam. E **conta a todos** que existe uma pasta de atas sigilosas. Para algo não aparecer na busca, use `X-Robots-Tag: noindex`. Para ninguém ler, exija login. São coisas diferentes.

## A caixa de sexta

- [ ] As cinco buscas acima, uma vez por mês.
- [ ] Alerta automático do buscador para o nome da escola com “planilha” ou “lista”.
- [ ] Documentos compartilhados por link: revisar e dar validade.
- [ ] Listagem de pastas desligada.
- [ ] Páginas antigas arquivadas: você não apaga, mas precisa **saber** o que elas mostram.

> [!nao] CPFs de teste
>
> Os três números são exemplos conhecidos de validação. As buscas estão descritas para uso no próprio domínio, e nenhuma foi feita aqui.

> [!atencao] Comece por planilhas
>
> `site:` do seu domínio com `filetype:xlsx`. É a busca de dez segundos com maior chance de estragar a sua tarde, e de evitar um problema bem maior.

## Fontes

- [Google: operadores de busca](https://developers.google.com/search/docs/monitor-debug/search-operators)
- [Google: remover conteúdo](https://developers.google.com/search/docs/crawling-indexing/remove-information)
