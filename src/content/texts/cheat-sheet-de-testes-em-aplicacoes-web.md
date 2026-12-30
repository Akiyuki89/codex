> [!definicao]
>
> Esta **cola** é um roteiro de verificação para quem constrói ou mantém uma aplicação web. Ela diz **o que deveria acontecer**. Quando não acontece, aponta o conserto. Os códigos `WSTG` são do guia de testes da OWASP.

> [!analogia] A vistoria da creche antes da matrícula
>
> Você não tenta derrubar a grade. Confere se ela existe, se o portão fecha sozinho, se a tomada tem tampa, e pergunta quem busca a criança. Sai com uma lista curta e o nome de quem vai arrumar.

```animacao
vistoria-da-creche
```

:::perigo
Só na sua aplicação, com autorização, e de preferência fora da produção. Este roteiro não traz textos de ataque. Para praticar o outro lado, use a Web Security Academy da PortSwigger, que oferece alvos próprios.
:::

## 1. Mapa

- [ ] Existe uma lista de rotas, com quem pode usar cada uma?
- [ ] Há páginas de teste, versões antigas da API ou painéis esquecidos?
- [ ] Arquivos como `.env`, `.git` e cópias `.bak` respondem **404**?

## 2. Quem é você (WSTG-ATHN)

| Conferir | Resposta boa | Conserto |
| --- | --- | --- |
| usuário inexistente e senha errada | **mesma** mensagem, mesmo tempo | mensagem única |
| muitas tentativas | fica lento ou pede mais prova, e avisa | limite por conta e por origem |
| recuperar senha | link único, curto, de uso único | [porta dos fundos](/conceitos/recuperacao-de-conta-a-porta-dos-fundos) |
| segundo fator | passkey disponível | [passkeys](/conceitos/passkeys-por-dentro) |

## 3. O que você pode (WSTG-ATHZ)

A parada mais importante, porque ferramenta nenhuma conhece a sua regra. Use **duas contas de teste**, Ana e Bia:

- [ ] Ana pede o boletim de Bia pelo endereço direto. Resposta: **403 ou 404**.
- [ ] Ana, que é aluna, chama uma rota de professor. **403**.
- [ ] Sem entrar, chame a mesma rota. **401**.
- [ ] Esconder o botão **não conta**. O teste é no servidor.

Isto se automatiza bem. Uma tabela do que cada um pode, e um programa que confere tudo:

```py acessos.py
import urllib.error
import urllib.request

ESPERADO = {                #  ninguém  ana  bia  prof
    "/boletim/1":            [401, 200, 403, 200],
    "/boletim/2":            [401, 403, 200, 200],
    "/turmas":               [401, 403, 403, 200],
    "/exportar":             [401, 403, 403, 200],
}

def pede(rota, quem):
    # o cabeçalho de teste só existe neste servidor de laboratório
    r = urllib.request.Request("http://127.0.0.1:8099" + rota, headers={"X-Teste-Usuario": quem} if quem else {})
    try:
        return urllib.request.urlopen(r).status
    except urllib.error.HTTPError as e:
        return e.code

falhas = 0
for rota, codigos in ESPERADO.items():
    for quem, certo in zip([None, "ana", "bia", "prof"], codigos):
        veio = pede(rota, quem)
        if veio != certo:
            falhas += 1
            print(f"FALHA  {rota:<12} como {quem or 'ninguém':<8} esperava {certo}, veio {veio}")
print(f"{sum(map(len, ESPERADO.values()))} combinações, {falhas} falhas")
```

O resultado:

```text saída
FALHA  /exportar    como ana      esperava 403, veio 200
FALHA  /exportar    como bia      esperava 403, veio 200
16 combinações, 2 falhas
```

A rota `/exportar` foi criada na semana passada e ninguém lembrou da regra. Olhando a tela, tudo parecia certo, porque o botão só aparece para professores.

## 4. Sessão (WSTG-SESS)

- [ ] O cookie tem `Secure`, `HttpOnly` e `SameSite`.
- [ ] O identificador **muda** depois de entrar.
- [ ] Sair encerra a sessão **no servidor**: repetir o pedido antigo dá 401.
- [ ] Mudanças importantes exigem um token contra pedido forjado (CSRF) ou `SameSite` adequado.

## 5. O que entra (WSTG-INPV)

Não procure texto mágico. Procure o **padrão** no código:

| Se o código | Risco | Conserto |
| --- | --- | --- |
| monta SQL juntando textos | injeção no banco | consulta com parâmetros |
| põe texto do usuário no HTML sem codificar | XSS | deixar o modelo codificar, e CSP |
| monta caminho de arquivo com o que veio | leitura de outros arquivos | lista de nomes permitidos |
| chama o sistema com texto montado | execução de comando | biblioteca, ou lista de argumentos |
| busca um endereço informado pelo usuário | SSRF | lista de destinos permitidos |

Um teste inocente ajuda: cadastre alguém chamado `Ana <b>Teste</b> D'Ávila`. Se o nome aparecer em **negrito**, falta codificar a saída. Se o apóstrofo causar erro 500, olhe a consulta.

## 6. Arquivos (WSTG-BUSL)

- [ ] Limite de tamanho e lista de tipos, conferidos pelo **conteúdo**.
- [ ] Nome novo, escolhido pelo servidor.
- [ ] Guardados fora da pasta do site, sem execução.

## 7. O que sai

- [ ] Erro mostra um código e nenhuma pilha de chamadas.
- [ ] A API devolve só os campos que a tela usa.
- [ ] Versão do servidor não aparece.
- [ ] [Cabeçalhos](/conceitos/cheat-sheet-de-cabecalhos-e-configuracoes-seguras) presentes.

## 8. Regra do negócio

Só gente testa. Pergunte: e se a quantidade for negativa? E se eu pular a etapa 2? E se dois cliques chegarem juntos? E se o preço vier do navegador?

## 9. Peças e registro

- [ ] Dependências sem falha conhecida grave.
- [ ] Entrar, falhar, mudar permissão e exportar dados deixam registro.
- [ ] O registro **não** guarda senha, token nem documento.

## Anotar um achado

```text achado.txt
O quê       aluna consegue exportar todas as turmas
Onde        GET /exportar
Prova       conta de teste "ana" recebeu 200; esperado 403
Impacto     nomes e notas de 400 alunos
Conserto    exigir papel "prof" na rota; negar por padrão em rotas novas
Teste novo  acessos.py, linha "/exportar"
```

O penúltimo campo tem duas partes: tapar **este** buraco e evitar o **próximo**.

> [!nao] O servidor é de laboratório
>
> Criei uma aplicação mínima com o defeito de propósito, em `127.0.0.1`. O cabeçalho que diz quem é o usuário existe só para o teste: uma aplicação de verdade nunca acredita nisso.

> [!atencao] Comece pela parada 3
>
> Se só houver uma tarde, escreva a tabela de quem pode o quê. É a falha mais comum das listas da OWASP e a que menos aparece em ferramenta.

## Fontes

- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
