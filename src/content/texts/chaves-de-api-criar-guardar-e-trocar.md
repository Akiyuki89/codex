> [!definicao]
>
> Uma **chave de API** é um texto secreto que identifica **um programa** diante de uma API. Quem tem o texto, tem o acesso. Não há segundo fator nem “esqueci a senha”.

> [!analogia] A pulseira do fornecedor na festa
>
> O pessoal do gelo recebe uma pulseira azul: entra pela lateral, vai até o freezer e volta. Ela tem o nome da empresa e vale só hoje. Se alguém achar uma no chão, sabe a quem devolver. E o segurança, com um clique, faz as azuis pararem de abrir.

```animacao
pulseira-do-fornecedor
```

## Criar

Uma boa chave tem três partes: um **prefixo** que diz de quem é, um miolo sorteado e um **dígito de conferência**:

```py chaves.py
import hashlib
import hmac
import secrets
import zlib

BANCO = {}

def cria(dono, pode, vence):
    miolo = secrets.token_urlsafe(32).replace("-", "a").replace("_", "b")
    corpo = f"escola_teste_{miolo}"
    chave = f"{corpo}{zlib.crc32(corpo.encode()):08x}"
    ident = secrets.token_hex(4)
    BANCO[ident] = {"dono": dono, "pode": pode, "vence": vence, "ativa": True, "final": chave[-4:],
                    "resumo": hashlib.sha256(chave.encode()).hexdigest()}
    return ident, chave

def bem_formada(chave):
    return chave.startswith("escola_teste_") and chave[-8:] == f"{zlib.crc32(chave[:-8].encode()):08x}"

def confere(chave, acao, hoje):
    if not bem_formada(chave):
        return "401 formato"
    r = hashlib.sha256(chave.encode()).hexdigest()
    achada = next((c for c in BANCO.values() if hmac.compare_digest(c["resumo"], r)), None)
    if not achada or not achada["ativa"] or hoje > achada["vence"]:
        return "401"
    return "ok" if acao in achada["pode"] else "403"

ident, chave = cria("totem da cantina", {"cardapio:ler"}, "2027-06-30")
print("a pessoa vê uma vez:", chave[:17] + "..." + "(" + str(len(chave)) + " letras)")
print("o banco guarda:     ", {k: (v if k != "resumo" else v[:8] + "...") for k, v in BANCO[ident].items()})
for acao, dia in (("cardapio:ler", "2027-01-10"), ("saldo:mudar", "2027-01-10"), ("cardapio:ler", "2027-07-01")):
    print(f"{acao:<14}{dia}  {confere(chave, acao, dia)}")
print("letra trocada:", confere(chave[:-1] + ("0" if chave[-1] != "0" else "1"), "cardapio:ler", "2027-01-10"))
```

O resultado:

```text saída
a pessoa vê uma vez: escola_teste_????...(64 letras)
o banco guarda:      {'dono': 'totem da cantina', 'pode': {'cardapio:ler'}, 'vence': '2027-06-30', 'ativa': True, 'final': '....', 'resumo': '........'}
cardapio:ler  2027-01-10  ok
saldo:mudar   2027-01-10  403
cardapio:ler  2027-07-01  401
letra trocada: 401 formato
```

- O **prefixo** deixa uma ferramenta como o [gitleaks](/conceitos/gitleaks) reconhecer a sua chave em um repositório.
- A **conferência** no fim descarta erros de digitação sem ir ao banco, e reduz alarme falso na busca por vazamentos.
- O **resumo** é SHA-256 simples. Aqui pode: a chave tem 32 bytes sorteados, e não é uma senha que alguém inventou.
- O **final** ajuda o dono a reconhecer qual é, sem revelar.

Se a pessoa perder, cria outra. A tela não mostra de novo.

## Dar pouco

| Limite | Exemplo |
| --- | --- |
| ação | só `cardapio:ler` |
| validade | seis meses |
| origem | só o IP do servidor do parceiro |
| ambiente | teste e produção com prefixos diferentes |
| ritmo | cem pedidos por minuto |

Uma chave por **uso**. Se o totem, o site e o relatório dividem uma, trocar vira um projeto, e ninguém sabe quem fez o quê.

## Enviar

No cabeçalho `Authorization`, e nunca no endereço. Endereço fica no registro do proxy, no histórico e no `Referer`. Do lado de quem recebe, configure o registro para **mascarar** esse cabeçalho.

## Trocar sem ninguém notar

O sistema precisa aceitar **duas** chaves ativas por dono. O resto é rotina:

**Troca em cinco passos**

```fluxo
Criar a segunda, com o mesmo poder
Pôr a nova no cofre do cliente
Ver o último uso da antiga parar
Desativar a antiga
Uma semana depois, apagar
```

O terceiro passo exige guardar a data do **último uso**. É também o que revela chaves esquecidas: noventa dias sem uso, desative.

Se ela **vazou**, a ordem se inverte: desative primeiro, e resolva o que parou. Apagar o texto do repositório não resolve, porque a cópia já saiu.

## No navegador e no celular não há segredo

Tudo o que vai para o aparelho da pessoa pode ser [lido](/conceitos/o-que-se-acha-dentro-de-um-apk). Então:

- chave que **identifica** e é limitada por domínio ou aplicativo, como a de um mapa: pode ir, com cota;
- chave que **dá poder**: fica no seu servidor. O aplicativo pede ao servidor, com a sessão da pessoa.

## E quando não usar chave?

Entre máquinas na mesma nuvem, há algo melhor: a [identidade](/conceitos/contas-de-servico-e-identidade-de-maquinas) da própria máquina, com credenciais que vencem em minutos. Chave fixa é para quando isso não existe.

## Perceber

- uso de um país ou rede onde o dono não tem nada;
- chave parada há meses que volta a chamar;
- 403 em série: alguém descobrindo o que ela pode;
- a mesma chave em dois lugares ao mesmo tempo.

- [ ] Lista de chaves com dono, poder, vencimento e último uso.
- [ ] Formato avisado ao programa de busca por segredos do GitHub, se a API for pública.
- [ ] Troca ensaiada ao menos uma vez por ano.

> [!nao] Um cofre de papel
>
> O “banco” é um dicionário. O prefixo é inventado, e a chave do exemplo não abre nada.

> [!atencao] Peça a lista
>
> “Quais chaves nossas existem, e quando cada uma foi usada?” Se a resposta demorar mais de um dia, comece por aí.

## Fontes

- [OWASP: gerência de segredos](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [GitHub: programa de parceiros de busca de segredos](https://docs.github.com/en/code-security/secret-scanning/secret-scanning-partnership-program/secret-scanning-partner-program)
