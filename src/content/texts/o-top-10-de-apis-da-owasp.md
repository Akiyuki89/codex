> [!definicao]
>
> O **OWASP API Security Top 10** é uma lista dos riscos mais importantes em APIs, feita pela comunidade OWASP. Ela existe separada do [Top 10](/conceitos/owasp-top-10) geral porque as APIs falham de um jeito próprio.

> [!analogia] O drive-thru e o salão
>
> No salão, o garçom vê a sua mesa, a sua conta e a sua cara. No drive-thru, é uma voz e um número: *retirada do pedido 58*. Se ninguém perguntar mais nada, o 58 é de quem falar primeiro. A comida é a mesma. Mudou o que o atendente consegue enxergar.

```animacao
drive-thru-e-salao
```

## Por que uma lista só para APIs

Em um site, a tela mostra três botões e a pessoa clica em um. Na API, a tela sumiu. Quem chama escolhe o endereço, o método, o número e os campos. O que era “ninguém vê esse botão” deixa de existir.

## Os dez, em português

| Nº | Risco | A pergunta esquecida |
| --- | --- | --- |
| 1 | objeto de outra pessoa (BOLA) | este registro **é seu**? |
| 2 | autenticação quebrada | é **você** mesmo? |
| 3 | campo que não era seu (BOPLA) | pode ver ou mudar **este campo**? |
| 4 | consumo sem limite | **quanto** você pode pedir? |
| 5 | função que não era sua (BFLA) | pode fazer **esta ação**? |
| 6 | fluxo de negócio abusado | mesmo sendo permitido, **faz sentido**? |
| 7 | SSRF | **para onde** o servidor vai? |
| 8 | configuração insegura | o que ficou **ligado**? |
| 9 | inventário ruim | **quais** APIs nós temos? |
| 10 | confiar demais em outra API | e se **eles** mandarem algo errado? |

As siglas do 1, 3 e 5 confundem. Guarde assim: **objeto**, **propriedade**, **função**. São três níveis da mesma conferência.

## Os três níveis em um exemplo

Uma rota que muda a turma de um aluno:

```py niveis.py
FICHA = {42: {"nome": "Caio", "turma": "7A", "bolsa": 50, "responsavel": "jorge"}}
FUNCAO = {"direcao": {"ler", "editar"}, "responsavel": {"ler", "editar"}, "cantina": {"ler"}}
CAMPOS = {"direcao": {"nome", "turma", "bolsa"}, "responsavel": {"nome"}}

def editar(quem, papel, numero, mudancas):
    if "editar" not in FUNCAO[papel]:
        return "403 função"
    ficha = FICHA.get(numero)
    if not ficha or (papel == "responsavel" and ficha["responsavel"] != quem):
        return "404 objeto"
    fora = set(mudancas) - CAMPOS[papel]
    if fora:
        return f"400 campo: {', '.join(sorted(fora))}"
    return "200"

for quem, papel, m in [("beto", "cantina", {"nome": "Caio R."}), ("rosa", "responsavel", {"nome": "Caio R."}),
                       ("jorge", "responsavel", {"bolsa": 100}), ("jorge", "responsavel", {"nome": "Caio R."})]:
    print(f"{papel:<12} {quem:<6} {str(m):<22} {editar(quem, papel, 42, m)}")
```

O resultado:

```text saída
cantina      beto   {'nome': 'Caio R.'}    403 função
responsavel  rosa   {'nome': 'Caio R.'}    404 objeto
responsavel  jorge  {'bolsa': 100}         400 campo: bolsa
responsavel  jorge  {'nome': 'Caio R.'}    200
```

O Jorge pode editar, e a ficha é do filho dele. Mesmo assim, não pode dar 100% de bolsa a si mesmo. Muitos sistemas acertam os dois primeiros níveis e param ali.

## Os que não parecem segurança

**O 6** trata de uso permitido em excesso: um robô que compra todos os ingressos da festa em dois segundos. Nenhum pedido está errado.

**O 9** é o mais humano. A versão 1 da API continua no ar porque “alguém ainda usa”. Ela não recebeu nenhuma correção dos últimos dois anos.

**O 10** inverte o olhar. Você confere o que vem do usuário, e engole sem mastigar o que vem do parceiro de pagamentos. Valide as duas pontas.

## Por onde começar

**Uma semana de trabalho**

```fluxo
Listar todas as APIs no ar, com dono
Desligar as que ninguém defende
Teste de duas contas em cada objeto
Lista fixa de campos na entrada e na saída
Limite por conta em tudo que custa
```

Essa ordem cobre seis dos dez sem comprar nada.

- [ ] Cada API tem dono, versão e data de fim.
- [ ] Cada rota declara função, objeto e campos.
- [ ] O teste de permissão roda na esteira.
- [ ] Erros e recusas chegam ao registro, com motivo.

## Não é uma prova

A lista serve para **conversar** e priorizar. Não diz que o sistema está seguro. Para requisitos que se possa conferir um a um, use o [ASVS](https://owasp.org/www-project-application-security-verification-standard/), que tem capítulos sobre API e autorização.

Os riscos também mudam de peso. Uma API interna, sem objeto pessoal, sofre mais com o 4 e o 9. Uma API de escola, cheia de fichas de crianças, começa pelo 1 e pelo 3.

> [!nao] Edição
>
> A lista descrita é a de 2023, a mais recente até dezembro de 2026. Os nomes em português são livres; os oficiais estão em inglês.

> [!atencao] Leia com a sua API do lado
>
> Abra a lista de rotas e escreva, ao lado de cada uma, os números que se aplicam. A rota com mais números é a próxima a ser revisada.

## Fontes

- [OWASP API Security Top 10, edição 2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
