> [!definicao]
>
> Neste artigo, “atacar” quer dizer **auditar o que é seu**: procurar, em dados cifrados, os **sinais** de uso errado, provar que o sistema **recusa** alterações e consertar. Não ensinamos a quebrar mensagens de ninguém.

> [!analogia] O fiscal com o martelinho
>
> O fiscal visita a **ponte** com um **martelinho**. Ele não derruba nada. Bate, encosta o ouvido e escuta: som cheio, está bom. Som **oco**, há um vazio por dentro. Ele marca com giz, anota o lugar e chama a obra. Depois do conserto, **bate de novo** no mesmo ponto.

```animacao
fiscal-com-martelinho-cy
```

## O que se vê sem a chave

| Sinal nos dados | O que sugere | Risco |
| --- | --- | --- |
| Blocos de 16 bytes repetidos | Modo [ECB](/conceitos/aes-e-modos-de-operacao) | Revela o que é igual |
| O mesmo número único, com a mesma chave | Valor fixo, ou contador que voltou | Mensagens podem ser comparadas |
| Nenhum selo guardado | Cifra sem autenticação | Alteração silenciosa |
| Começo legível, como `eyJ` | É só Base64 | Não há segredo |
| Mesmo texto, sempre o mesmo resultado | Falta sorteio | Dá para reconhecer valores |

Nenhum desses sinais exige quebrar nada. Por isso, quem levar uma cópia do banco também os vê.

## O martelinho

O programa lê uma cópia da tabela e aponta os três primeiros:

```py audita_cripto.py (trecho)
def blocos_repetidos(dado: bytes) -> int:
    b = [dado[i:i + 16] for i in range(0, len(dado) - 15, 16)]
    return sum(n - 1 for n in Counter(b).values() if n > 1)


def examina(tabela: list[dict]) -> list[str]:
    achados = []
    usados = Counter((l["chave"], l["unico"]) for l in tabela if l["unico"])
    for l in tabela:
        onde = f"linha {l['id']}"
        if blocos_repetidos(bytes.fromhex(l["dado"])):
            achados.append(f"{onde}: blocos iguais, parece modo ECB")
        if l["unico"] and usados[(l["chave"], l["unico"])] > 1:
            achados.append(f"{onde}: número único repetido com a mesma chave")
        if not l["selo"]:
            achados.append(f"{onde}: sem selo, uma alteração passaria sem aviso")
    return achados
```

Montamos uma tabela fictícia com cinco mensalidades, gravadas por três versões de um sistema:

```text python3 audita_cripto.py antes.json
linha 1: blocos iguais, parece modo ECB
linha 1: sem selo, uma alteração passaria sem aviso
linha 2: número único repetido com a mesma chave
linha 3: número único repetido com a mesma chave
linha 4: sem selo, uma alteração passaria sem aviso
```

Só a linha 5 estava bem. Depois de regravar tudo com GCM e números sorteados, o resultado foi `nenhum sinal conhecido`, com saída 0. Essa saída permite pôr o auditor na [esteira](/conceitos/loja-com-devsecops-ameacas).

“Nenhum sinal **conhecido**” não é “seguro”. O programa não sabe se a chave está no código.

## O teste que falta em quase todo projeto

Quase todos testam que **abre**. Poucos testam que **não abre**:

| Teste | O certo |
| --- | --- |
| Mudar um byte do pacote | Recusa |
| Usar o pacote na linha de outra pessoa | Recusa |
| Cortar o final | Recusa |
| Usar a chave anterior, depois do prazo | Recusa |
| Gravar o mesmo texto duas vezes | Resultados **diferentes** |

Cinco testes, meia hora, e a próxima refatoração não estraga nada em silêncio.

## Erros que falam demais

**Modelo mental.** O sistema responde “preenchimento inválido” em um caso e “dado inválido” em outro. Quem envia muitos pacotes alterados e anota as respostas aprende, aos poucos, sobre o conteúdo. A diferença de **tempo** também conta.

**Como aparece.** Centenas ou milhares de falhas de abertura vindas da mesma origem, com pacotes quase iguais.

**Como corrigir.** Modo autenticado, **uma** resposta para todas as falhas, limite de tentativas e um alerta sobre o volume de recusas.

## Para praticar o outro lado

O treino ofensivo pede alvos feitos para isso, com autorização de quem os criou:

- [CryptoHack](https://cryptohack.org/): desafios de criptografia, do básico à matemática
- [PortSwigger Web Security Academy](https://portswigger.net/web-security/jwt): laboratórios de JWT, com explicação da correção
- TryHackMe e Hack The Box: salas e desafios da categoria *crypto*

Leia antes as [regras do laboratório](/conceitos/regras-do-laboratorio). Ao terminar um desafio, escreva **qual linha de código** teria evitado a falha. É a parte que vira profissão.

- [ ] Auditei uma cópia, fora da produção
- [ ] Os cinco testes negativos existem
- [ ] Falhas de abertura geram métrica e alerta

> [!nao] Levar o banco para casa para auditar
>
> A cópia tem os mesmos dados do original e menos proteção. Rode o auditor onde os dados já estão, ou leve só as colunas de número único, selo e tamanho. Apague a cópia no fim.

> [!atencao] Um sinal não é uma prova
>
> Blocos repetidos podem vir de um arquivo guardado **sem** cifra nenhuma, o que é pior, ou de um formato com cabeçalho fixo. Abra o código e confirme antes de escrever o relatório.
