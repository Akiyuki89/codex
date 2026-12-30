> [!definicao]
>
> Em um ataque à **cadeia de suprimentos**, o invasor entra por algo que você **recebe de confiança**: uma biblioteca, uma atualização, uma ferramenta da esteira, um fornecedor com acesso. No Top 10 da OWASP de 2025, é o **A03**.

> [!analogia] O fermento da padaria
>
> As padarias do bairro compram fermento do mesmo lugar. Um lote vem estragado. Em um dia, o pão de todas elas sai errado, e nenhuma fez nada diferente da véspera. A cozinha estava limpa e trancada. O problema chegou pela porta da frente, com nota fiscal.

```animacao
fermento-da-padaria
```

## Quatro pontos

| Onde | Como | Caso lembrado |
| --- | --- | --- |
| **A peça** | conta do autor tomada; versão maliciosa publicada | pacotes do npm em 2025 e 2026 |
| **O nome** | pacote com nome quase igual | [typosquatting](/conceitos/pacotes-falsos-typosquatting-e-confusao-de-dependencia) |
| **A fábrica** | a esteira que monta o programa é invadida | SolarWinds, 2020 |
| **O fornecedor** | acesso remoto de quem presta serviço | casos de empresas de suporte |

E há a paciência: no **XZ**, em 2024, alguém passou cerca de dois anos ajudando um projeto até ganhar confiança para publicar. Foi descoberto por uma pessoa que estranhou meio segundo de demora.

## Por que é difícil de ver

A atualização vem do endereço certo, às vezes assinada com a chave certa. O antivírus conhece o fornecedor. O seu código não mudou. Tudo o que você aprendeu a conferir está em ordem.

Por isso a defesa se apoia em **quatro perguntas**:

1. O que eu uso?
2. Quando isso mudou, e quem pediu?
3. O que chegou é o que foi publicado?
4. Se uma peça for ruim, até onde ela alcança?

## Um porteiro para novidades

A maioria dos pacotes maliciosos é descoberta em horas ou dias. Quem não instala no primeiro dia escapa de muita coisa sem esforço. O programa abaixo compara a trava de versões anterior com a nova:

```json antes.json
{"rotas": {"versao": "4.1.0", "sha256": "aa11"}, "datas": {"versao": "2.0.3", "sha256": "bb22"}}
```

```json depois.json
{"rotas": {"versao": "4.1.1", "sha256": "cc33", "publicado": "2026-12-28", "scripts": true},
 "datas": {"versao": "2.0.3", "sha256": "dd44", "publicado": "2025-03-01", "scripts": false},
 "cores-uteis": {"versao": "0.0.1", "sha256": "ee55", "publicado": "2026-12-27", "scripts": false},
 "tabelas": {"versao": "7.2.0", "sha256": "ff66", "publicado": "2026-11-02", "scripts": false}}
```

```py porteiro.py
import json
from datetime import date

HOJE, ESPERA = date(2026, 12, 30), 7
antes, depois = (json.load(open(a)) for a in ("antes.json", "depois.json"))

for nome, d in depois.items():
    a, motivos = antes.get(nome), []
    if a and a["versao"] == d["versao"] and a["sha256"] != d["sha256"]:
        motivos.append("MESMA versão com conteúdo diferente")
    if a is None or a["versao"] != d["versao"]:
        idade = (HOJE - date.fromisoformat(d["publicado"])).days
        if idade < ESPERA:
            motivos.append(f"publicado há {idade} dias (espera {ESPERA})")
        if d["scripts"]:
            motivos.append("roda script ao instalar")
        if a is None:
            motivos.append("peça nova: quem pediu?")
    print(f"{nome:<12} {d['versao']:<7} {'; '.join(motivos) or 'ok'}")
```

O resultado:

```text saída
rotas        4.1.1   publicado há 2 dias (espera 7); roda script ao instalar
datas        2.0.3   MESMA versão com conteúdo diferente
cores-uteis  0.0.1   publicado há 3 dias (espera 7); peça nova: quem pediu?
tabelas      7.2.0   peça nova: quem pediu?
```

`datas` é o caso mais grave, e o mais fácil de deixar passar. A versão é a mesma, e o **conteúdo** mudou. Nenhum motivo honesto explica isso. Sem o resumo na trava, ninguém veria.

Gerenciadores atuais já trazem a espera pronta, como opção de idade mínima. A correção de segurança urgente é a exceção: passa na frente, com alguém olhando.

## Diminuir o alcance

- [ ] Instalação reproduzível, só pela trava (`npm ci`, `pip --require-hashes`).
- [ ] Scripts de instalação desligados, com lista de exceções.
- [ ] Esteira sem segredos na etapa que instala peças.
- [ ] Saída de rede da esteira limitada a endereços conhecidos.
- [ ] Ações e imagens fixadas por resumo, e não por etiqueta.
- [ ] Fornecedor com acesso por prazo, MFA e registro.
- [ ] Menos peças. Vinte linhas suas podem valer mais do que uma biblioteca.

## Quando a notícia cita uma peça sua

O relógio corre. Quem tem [SBOM](/conceitos/sbom-na-pratica), a lista de ingredientes, responde em minutos:

1. **Temos?** Em que sistemas e versões, incluindo dependência de dependência?
2. **Rodou?** Em máquinas de desenvolvimento e na esteira também.
3. **O que ela alcançava?** Liste os segredos ao alcance e **troque todos**.
4. **Trave** a versão boa e limpe os caches.
5. **Procure** os [indicadores](/conceitos/indicadores-ip-dominio-e-hash) publicados nos registros.
6. **Avise** quem depende de você.

O passo 3 é o que mais se esquece. Remover o pacote não devolve a chave que ele já levou.

## Reconhecer

- processo de instalação falando com endereço inédito;
- trava alterada sem pedido de mudança;
- ferramenta de sempre lendo arquivos de credenciais;
- versão no registro público que não existe no repositório do projeto.

> [!nao] Pacotes inventados
>
> Nomes, versões e resumos do exemplo são fictícios. Os casos citados são públicos e aparecem com fontes nos artigos ligados.

> [!atencao] Cronometre a pergunta 1
>
> Sorteie uma biblioteca e pergunte: “em quais sistemas ela está?” Se levar mais de dez minutos, a lista de ingredientes é o próximo projeto.

## Fontes

- [OWASP A03:2025](https://owasp.org/Top10/2025/)
- [ATT&CK T1195](https://attack.mitre.org/techniques/T1195/)
- [CISA: segurança da cadeia de suprimentos](https://www.cisa.gov/topics/information-communications-technology-supply-chain-security)
